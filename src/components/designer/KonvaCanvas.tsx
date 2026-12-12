"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import Konva from "konva";
import {
  Image as KonvaImage,
  Layer,
  Rect,
  Stage,
  Text as KonvaText,
  Transformer,
} from "react-konva";
import { AlertTriangle, Trash2, Upload } from "lucide-react";
import {
  getBaseMockupPath,
  renderColoredMockupDataUrl,
} from "@/lib/garmentMockups";
import { useDesignerStore } from "@/store/useDesignerStore";
import {
  DesignElement,
  GraphicDesignElement,
  ImageDesignElement,
  PrintSide,
  TextDesignElement,
} from "@/types/designer";

export const STAGE_WIDTH = 600;
export const STAGE_HEIGHT = 700;

export interface KonvaCanvasHandle {
  exportMockupDataUrl: (side?: PrintSide) => Promise<string | undefined>;
  exportPrintReadyDataUrl: (side?: PrintSide) => Promise<string | undefined>;
}

function useLoadedImage(src: string | undefined) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!src) {
      return;
    }
    let cancelled = false;
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!cancelled) setImage(img);
    };
    img.onerror = () => {
      if (!cancelled) setImage(null);
    };
    img.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  return src ? image : null;
}

interface ElementNodeProps {
  element: DesignElement;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (patch: Partial<DesignElement>) => void;
}

function ImageOrGraphicNode({
  element,
  isSelected,
  onSelect,
  onChange,
}: ElementNodeProps & {
  element: ImageDesignElement | GraphicDesignElement;
}) {
  const shapeRef = useRef<Konva.Image>(null);
  const trRef = useRef<Konva.Transformer>(null);
  const src = element.type === "image" ? element.src : element.svgMarkup;
  const img = useLoadedImage(src);

  useEffect(() => {
    if (isSelected && trRef.current && shapeRef.current) {
      trRef.current.nodes([shapeRef.current]);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected, img]);

  return (
    <>
      <KonvaImage
        ref={shapeRef}
        image={img ?? undefined}
        x={element.x}
        y={element.y}
        width={element.width}
        height={element.height}
        rotation={element.rotation}
        scaleX={element.scaleX}
        scaleY={element.scaleY}
        opacity={element.opacity}
        draggable
        onClick={onSelect}
        onTap={onSelect}
        onDragEnd={(e) => {
          onChange({
            x: e.target.x(),
            y: e.target.y(),
          });
        }}
        onTransformEnd={() => {
          const node = shapeRef.current;
          if (!node) return;
          const scaleX = node.scaleX();
          const scaleY = node.scaleY();
          node.scaleX(1);
          node.scaleY(1);
          onChange({
            x: node.x(),
            y: node.y(),
            rotation: node.rotation(),
            width: Math.max(20, node.width() * scaleX),
            height: Math.max(20, node.height() * scaleY),
            scaleX: 1,
            scaleY: 1,
          });
        }}
      />
      {isSelected && (
        <Transformer
          ref={trRef}
          rotateEnabled
          keepRatio={element.type === "image"}
          borderStroke="#5A3421"
          anchorStroke="#5A3421"
          anchorFill="#EFE3CE"
          anchorSize={9}
          boundBoxFunc={(oldBox, newBox) => {
            if (newBox.width < 20 || newBox.height < 20) return oldBox;
            return newBox;
          }}
        />
      )}
    </>
  );
}

function TextNode({
  element,
  isSelected,
  onSelect,
  onChange,
}: ElementNodeProps & { element: TextDesignElement }) {
  const shapeRef = useRef<Konva.Text>(null);
  const trRef = useRef<Konva.Transformer>(null);

  useEffect(() => {
    if (isSelected && trRef.current && shapeRef.current) {
      trRef.current.nodes([shapeRef.current]);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected, element.text, element.fontSize, element.fontFamily]);

  return (
    <>
      <KonvaText
        ref={shapeRef}
        text={element.text}
        x={element.x}
        y={element.y}
        width={element.width}
        fontFamily={element.fontFamily}
        fontSize={element.fontSize}
        fill={element.fill}
        fontStyle={element.fontStyle}
        align={element.align}
        letterSpacing={element.letterSpacing}
        rotation={element.rotation}
        opacity={element.opacity}
        draggable
        onClick={onSelect}
        onTap={onSelect}
        onDragEnd={(e) => {
          onChange({
            x: e.target.x(),
            y: e.target.y(),
          });
        }}
        onTransformEnd={() => {
          const node = shapeRef.current;
          if (!node) return;
          const scaleX = node.scaleX();
          const scaleY = node.scaleY();
          node.scaleX(1);
          node.scaleY(1);
          onChange({
            x: node.x(),
            y: node.y(),
            rotation: node.rotation(),
            width: Math.max(40, node.width() * scaleX),
            fontSize: Math.max(10, Math.round(element.fontSize * scaleY)),
            scaleX: 1,
            scaleY: 1,
          });
        }}
      />
      {isSelected && (
        <Transformer
          ref={trRef}
          rotateEnabled
          enabledAnchors={[
            "top-left",
            "top-right",
            "bottom-left",
            "bottom-right",
            "middle-left",
            "middle-right",
          ]}
          borderStroke="#5A3421"
          anchorStroke="#5A3421"
          anchorFill="#EFE3CE"
          anchorSize={9}
        />
      )}
    </>
  );
}

export interface KonvaCanvasProps {
  onRequestUpload?: () => void;
}

export const KonvaCanvas = forwardRef<KonvaCanvasHandle, KonvaCanvasProps>(
  ({ onRequestUpload }, ref) => {
  const {
    productType,
    products,
    selectedColor,
    activeSide,
    elements,
    selectedElementId,
    setSelectedElementId,
    updateElement,
    deleteElement,
  } = useDesignerStore();

  const containerRef = useRef<HTMLDivElement>(null);
  const [stageWidth, setStageWidth] = useState<number>(STAGE_WIDTH);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      const w = el.clientWidth;
      if (w > 0) {
        setStageWidth(Math.min(STAGE_WIDTH, w));
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const stageScale = stageWidth / STAGE_WIDTH;
  const stageHeight = Math.round(STAGE_HEIGHT * stageScale);

  const stageRef = useRef<Konva.Stage>(null);
  const mockupLayerRef = useRef<Konva.Layer>(null);
  const guideLayerRef = useRef<Konva.Layer>(null);

  const activeProduct =
    products.find((p) => p.type === productType) ?? products[0];
  const printSpec = activeProduct.printArea[activeSide];

  const printBox = useMemo(
    () => ({
      x: STAGE_WIDTH * printSpec.xRatio,
      y: STAGE_HEIGHT * printSpec.yRatio,
      width: STAGE_WIDTH * printSpec.widthRatio,
      height: STAGE_HEIGHT * printSpec.heightRatio,
    }),
    [printSpec]
  );

  const [mockupUrl, setMockupUrl] = useState<string>(() =>
    getBaseMockupPath(productType, activeSide)
  );

  useEffect(() => {
    let cancelled = false;
    renderColoredMockupDataUrl(productType, activeSide, selectedColor.hex)
      .then((url) => {
        if (!cancelled) setMockupUrl(url);
      })
      .catch(() => {
        if (!cancelled) setMockupUrl(getBaseMockupPath(productType, activeSide));
      });
    return () => {
      cancelled = true;
    };
  }, [productType, activeSide, selectedColor.hex]);

  const mockupImg = useLoadedImage(mockupUrl);
  const watermarkImg = useLoadedImage("/logos/teepresso-symbol.png");
  const diagonalWatermarkImg = useLoadedImage("/logos/teepresso-watermark.png");

  const activeElements = elements[activeSide];

  // Check if any element extends outside the printable area
  const hasOutOfBounds = useMemo(() => {
    return activeElements.some((el) => {
      const elRight = el.x + el.width * el.scaleX;
      const elBottom = el.y + el.height * el.scaleY;
      return (
        el.x < printBox.x - 4 ||
        el.y < printBox.y - 4 ||
        elRight > printBox.x + printBox.width + 4 ||
        elBottom > printBox.y + printBox.height + 4
      );
    });
  }, [activeElements, printBox]);

  const hasLowRes = useMemo(
    () =>
      activeElements.some(
        (el) => el.type === "image" && el.lowResolution === true
      ),
    [activeElements]
  );

  // Keyboard Delete / Backspace shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!selectedElementId) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        deleteElement(selectedElementId);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedElementId, deleteElement]);

  useImperativeHandle(ref, () => ({
    exportMockupDataUrl: async () => {
      const stage = stageRef.current;
      if (!stage) return undefined;
      const prevSelected = selectedElementId;
      setSelectedElementId(null);
      guideLayerRef.current?.visible(false);
      stage.batchDraw();
      const dataUrl = stage.toDataURL({ pixelRatio: 2 });
      guideLayerRef.current?.visible(true);
      stage.batchDraw();
      if (prevSelected) setSelectedElementId(prevSelected);
      return dataUrl;
    },
    exportPrintReadyDataUrl: async () => {
      const stage = stageRef.current;
      if (!stage) return undefined;
      const prevSelected = selectedElementId;
      setSelectedElementId(null);
      mockupLayerRef.current?.visible(false);
      guideLayerRef.current?.visible(false);
      stage.batchDraw();

      const dataUrl = stage.toDataURL({
        x: printBox.x * stageScale,
        y: printBox.y * stageScale,
        width: printBox.width * stageScale,
        height: printBox.height * stageScale,
        pixelRatio: 4 / stageScale,
      });

      mockupLayerRef.current?.visible(true);
      guideLayerRef.current?.visible(true);
      stage.batchDraw();
      if (prevSelected) setSelectedElementId(prevSelected);
      return dataUrl;
    },
  }));

  return (
    <div className="flex flex-col items-center w-full">
      {/* Warnings Bar */}
      {(hasOutOfBounds || hasLowRes) && (
        <div className="w-full max-w-[600px] mb-2 space-y-1.5">
          {hasOutOfBounds && (
            <div className="px-3 py-2 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
              <span>
                Artwork extends outside the dashed print boundary. Move or
                resize it inside the {printSpec.widthInches}&quot; ×{" "}
                {printSpec.heightInches}&quot; area.
              </span>
            </div>
          )}
          {hasLowRes && (
            <div className="px-3 py-2 rounded-lg bg-orange-50 border border-orange-200 text-orange-900 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-orange-600" />
              <span>
                One or more uploaded images have low resolution (&lt;500px).
                Use high-res PNG/SVG for best print clarity.
              </span>
            </div>
          )}
        </div>
      )}

      {/* Responsive Canvas Container */}
      <div
        ref={containerRef}
        className="relative w-full max-w-[540px] aspect-[6/7] bg-[#F6E8D7] rounded-2xl border border-[#D9CBB8] overflow-hidden shadow-inner flex items-center justify-center"
      >
        <Stage
          ref={stageRef}
          width={stageWidth}
          height={stageHeight}
          scaleX={stageScale}
          scaleY={stageScale}
          onMouseDown={(e) => {
            if (e.target === e.target.getStage() || e.target.name() === "mockup-bg") {
              setSelectedElementId(null);
            }
          }}
          onTouchStart={(e) => {
            if (e.target === e.target.getStage() || e.target.name() === "mockup-bg") {
              setSelectedElementId(null);
            }
          }}
        >
            {/* Base Garment Mockup Layer + TEEPRESSO Symbol Watermark */}
            <Layer ref={mockupLayerRef}>
              <KonvaImage
                name="mockup-bg"
                image={mockupImg ?? undefined}
                x={0}
                y={0}
                width={STAGE_WIDTH}
                height={STAGE_HEIGHT}
              />
              <KonvaImage
                name="mockup-bg"
                image={watermarkImg ?? undefined}
                x={STAGE_WIDTH - 86}
                y={STAGE_HEIGHT - 104}
                width={62}
                height={72}
                opacity={0.18}
              />
              <KonvaImage
                name="mockup-bg"
                image={diagonalWatermarkImg ?? undefined}
                x={0}
                y={0}
                width={STAGE_WIDTH}
                height={STAGE_HEIGHT}
                opacity={0.65}
              />
            </Layer>

            {/* Print Area Dashed Boundary Guide Layer */}
            <Layer ref={guideLayerRef} listening={false}>
              <Rect
                x={printBox.x}
                y={printBox.y}
                width={printBox.width}
                height={printBox.height}
                stroke={hasOutOfBounds ? "#DC2626" : "#5A3421"}
                strokeWidth={1.5}
                dash={[7, 5]}
                opacity={0.7}
                cornerRadius={4}
              />
            </Layer>

            {/* Customer Artwork & Text Layer */}
            <Layer>
              {activeElements.map((el) => {
                const isSelected = el.id === selectedElementId;
                if (el.type === "text") {
                  return (
                    <TextNode
                      key={el.id}
                      element={el}
                      isSelected={isSelected}
                      onSelect={() => setSelectedElementId(el.id)}
                      onChange={(patch) => updateElement(el.id, patch)}
                    />
                  );
                }
                return (
                  <ImageOrGraphicNode
                    key={el.id}
                    element={el}
                    isSelected={isSelected}
                    onSelect={() => setSelectedElementId(el.id)}
                    onChange={(patch) => updateElement(el.id, patch)}
                  />
                );
              })}
            </Layer>
          </Stage>

        {/* Empty Print Area Upload Placeholder (matches reference video) */}
        {activeElements.length === 0 && onRequestUpload && (
          <button
            type="button"
            onClick={onRequestUpload}
            style={{
              left: `${printSpec.xRatio * 100}%`,
              top: `${printSpec.yRatio * 100}%`,
              width: `${printSpec.widthRatio * 100}%`,
              height: `${printSpec.heightRatio * 100}%`,
            }}
            className="absolute flex flex-col items-center justify-center gap-2 rounded-lg hover:bg-white/25 transition-colors cursor-pointer group"
            title="Click to upload artwork"
          >
            <div className="w-16 h-16 rounded-2xl bg-white/85 border-2 border-[#C87936] text-[#C87936] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <Upload className="w-8 h-8" />
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-white/90 text-[11px] font-semibold text-[#5A3421] shadow-xs">
              Click to upload design
            </span>
          </button>
        )}

        {/* Floating Replace / Delete Pill above Selected Element (matches reference video) */}
        {selectedElementId && (() => {
          const sel = activeElements.find((e) => e.id === selectedElementId);
          if (!sel) return null;
          const leftPct = Math.min(
            82,
            Math.max(8, ((sel.x + (sel.width * sel.scaleX) / 2) / STAGE_WIDTH) * 100)
          );
          const topPct = Math.max(4, (sel.y / STAGE_HEIGHT) * 100 - 7);
          return (
            <div
              style={{ left: `${leftPct}%`, top: `${topPct}%` }}
              className="absolute -translate-x-1/2 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-[#D9CBB8] shadow-md text-xs font-semibold text-[#29231F]"
            >
              <button
                type="button"
                onClick={() => deleteElement(sel.id)}
                className="p-0.5 text-[#5A3421] hover:text-red-600"
                title="Remove"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              {onRequestUpload && sel.type === "image" && (
                <button
                  type="button"
                  onClick={onRequestUpload}
                  className="hover:text-[#5A3421]"
                >
                  Replace
                </button>
              )}
            </div>
          );
        })()}

        {/* Dashed Print Area Label Pill (matches reference video) */}
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/95 border border-[#D9CBB8] text-[11px] font-medium text-[#29231F] shadow-sm whitespace-nowrap">
          Dashed line = print area ({printSpec.widthInches} ×{" "}
          {printSpec.heightInches} in)
        </div>
      </div>
    </div>
  );
});

KonvaCanvas.displayName = "KonvaCanvas";
