"use client";

import { useRef, useState } from "react";
import { HexColorPicker } from "react-colorful";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bold,
  Check,
  ImagePlus,
  Italic,
  Layers,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Type,
  Upload,
} from "lucide-react";
import { buildGraphicSvgDataUrl, graphicsLibrary } from "@/data/graphics";
import { sanitizeSvgMarkup, validateArtworkFile } from "@/lib/fileValidation";
import { ToolbarTab, useDesignerStore } from "@/store/useDesignerStore";
import {
  GraphicDesignElement,
  ImageDesignElement,
  PrintOption,
  TextDesignElement,
} from "@/types/designer";

const FONT_OPTIONS = [
  { label: "Poppins", value: "Poppins, sans-serif" },
  { label: "Montserrat", value: "Montserrat, sans-serif" },
  { label: "Arial", value: "Arial, sans-serif" },
  { label: "Impact", value: "Impact, Arial Black, sans-serif" },
  { label: "Playfair Display", value: "'Playfair Display', Georgia, serif" },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Courier New", value: "'Courier New', monospace" },
];

const QUICK_TEXT_COLORS = [
  "#111820",
  "#FFFFFF",
  "#5A3421",
  "#E71935",
  "#1557C0",
  "#F4C400",
  "#0D9B50",
  "#C87936",
];

const GRAPHIC_CATEGORIES = [
  "All",
  "Shapes",
  "Badges",
  "Sports",
  "Arrows & Lines",
  "Logos",
] as const;

export function LeftToolbar() {
  const {
    activeTab,
    setActiveTab,
    activeSide,
    productType,
    setProductType,
    products,
    colors,
    selectedColor,
    setSelectedColor,
    selectedSize,
    setSelectedSize,
    printOption,
    setPrintOption,
    elements,
    selectedElementId,
    addElement,
    updateElement,
    deleteElement,
  } = useDesignerStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadWarning, setUploadWarning] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [newText, setNewText] = useState("TEEPRESSO");
  const [textColor, setTextColor] = useState("#111820");
  const [showTextPicker, setShowTextPicker] = useState(false);

  const [graphicCategory, setGraphicCategory] = useState<string>("All");
  const [graphicColor, setGraphicColor] = useState("#5A3421");
  const [showGraphicPicker, setShowGraphicPicker] = useState(false);

  const activeProduct =
    products.find((p) => p.type === productType) ?? products[0];
  const printSpec = activeProduct.printArea[activeSide];
  const sideElements = elements[activeSide];
  const selectedElement =
    sideElements.find((el) => el.id === selectedElementId) ??
    sideElements[sideElements.length - 1] ??
    null;

  const areaX = 600 * printSpec.xRatio;
  const areaY = 700 * printSpec.yRatio;
  const areaW = 600 * printSpec.widthRatio;
  const areaH = 700 * printSpec.heightRatio;

  const handleFileProcess = async (file: File) => {
    setUploadError(null);
    setUploadWarning(null);

    const validation = validateArtworkFile(file);
    if (!validation.valid) {
      setUploadError(validation.error ?? "Invalid file");
      return;
    }

    try {
      let src = "";
      if (validation.isSvg) {
        const rawText = await file.text();
        const safeSvg = sanitizeSvgMarkup(rawText);
        src = `data:image/svg+xml;utf8,${encodeURIComponent(safeSvg)}`;
      } else {
        src = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error("Could not read image"));
          reader.readAsDataURL(file);
        });
      }

      const img = new Image();
      img.onload = () => {
        const natW = img.naturalWidth || 400;
        const natH = img.naturalHeight || 400;
        const lowRes = !validation.isSvg && (natW < 500 || natH < 500);
        if (lowRes) {
          setUploadWarning(
            `Low resolution (${natW}×${natH}px). 1000px+ recommended for sharp prints.`
          );
        }

        const maxInitW = areaW * 0.72;
        const maxInitH = areaH * 0.72;
        const scale = Math.min(maxInitW / natW, maxInitH / natH, 1);
        const w = Math.max(48, Math.round(natW * scale));
        const h = Math.max(48, Math.round(natH * scale));

        const el: ImageDesignElement = {
          id: `img-${Date.now()}`,
          type: "image",
          side: activeSide,
          name: file.name,
          fileName: file.name,
          src,
          originalWidth: natW,
          originalHeight: natH,
          isSvg: validation.isSvg,
          lowResolution: lowRes,
          x: areaX + (areaW - w) / 2,
          y: areaY + 28,
          width: w,
          height: h,
          rotation: 0,
          scaleX: 1,
          scaleY: 1,
          opacity: 1,
        };
        addElement(el);
      };
      img.onerror = () => {
        setUploadError("Could not decode image file.");
      };
      img.src = src;
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Failed to load artwork."
      );
    }
  };

  const handleAddText = () => {
    const content = newText.trim() || "TEEPRESSO";
    const el: TextDesignElement = {
      id: `txt-${Date.now()}`,
      type: "text",
      side: activeSide,
      name: content.slice(0, 18),
      text: content,
      fontFamily: "Poppins, sans-serif",
      fontSize: 32,
      fill: textColor,
      fontStyle: "bold",
      align: "center",
      letterSpacing: 0,
      x: areaX + areaW / 2 - 90,
      y: areaY + 45,
      width: 180,
      height: 50,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
      opacity: 1,
    };
    addElement(el);
  };

  const handleAddGraphic = (graphicId: string) => {
    const item = graphicsLibrary.find((g) => g.id === graphicId);
    if (!item) return;
    const svgMarkup = buildGraphicSvgDataUrl(item, graphicColor);
    const el: GraphicDesignElement = {
      id: `gfx-${crypto.randomUUID().slice(0, 8)}`,
      type: "graphic",
      side: activeSide,
      name: item.name,
      graphicId: item.id,
      svgMarkup,
      fill: graphicColor,
      x: areaX + areaW / 2 - 55,
      y: areaY + 50,
      width: 110,
      height: 110,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
      opacity: 1,
    };
    addElement(el);
  };

  const snapElementToGrid = (row: number, col: number) => {
    if (!selectedElement) return;
    const elW = selectedElement.width * selectedElement.scaleX;
    const elH = selectedElement.height * selectedElement.scaleY;
    const pad = 12;

    const x =
      col === 0
        ? areaX + pad
        : col === 1
        ? areaX + (areaW - elW) / 2
        : areaX + areaW - elW - pad;
    const y =
      row === 0
        ? areaY + pad
        : row === 1
        ? areaY + (areaH - elH) / 2
        : areaY + areaH - elH - pad;

    updateElement(selectedElement.id, { x, y });
  };

  const nudgeElement = (dx: number, dy: number) => {
    if (!selectedElement) return;
    updateElement(selectedElement.id, {
      x: selectedElement.x + dx,
      y: selectedElement.y + dy,
    });
  };

  const resizeSelectedPercent = (percentOfPrintWidth: number) => {
    if (!selectedElement) return;
    const targetW = Math.max(32, (areaW * percentOfPrintWidth) / 100);
    const ratio = selectedElement.height / Math.max(1, selectedElement.width);
    const targetH = Math.max(24, targetW * ratio);
    const centerX = selectedElement.x + selectedElement.width / 2;
    updateElement(selectedElement.id, {
      width: targetW,
      height: targetH,
      x: centerX - targetW / 2,
    });
  };

  const currentPrintWidthInches = selectedElement
    ? ((selectedElement.width * selectedElement.scaleX) / areaW) *
      printSpec.widthInches
    : 0;
  const currentPrintHeightInches = selectedElement
    ? ((selectedElement.height * selectedElement.scaleY) / areaH) *
      printSpec.heightInches
    : 0;
  const currentWidthPercent = selectedElement
    ? Math.min(
        100,
        Math.max(
          15,
          Math.round(((selectedElement.width * selectedElement.scaleX) / areaW) * 100)
        )
      )
    : 70;

  const tabs: { id: ToolbarTab; label: string; icon: React.ReactNode }[] = [
    { id: "upload", label: "Upload", icon: <Upload className="w-4 h-4" /> },
    { id: "text", label: "Text", icon: <Type className="w-4 h-4" /> },
    { id: "graphics", label: "Graphics", icon: <Sparkles className="w-4 h-4" /> },
    {
      id: "options",
      label: "Options",
      icon: <SlidersHorizontal className="w-4 h-4" />,
    },
  ];

  const filteredGraphics =
    graphicCategory === "All"
      ? graphicsLibrary
      : graphicsLibrary.filter((g) => g.category === graphicCategory);

  const selectedText =
    selectedElement?.type === "text" ? selectedElement : null;

  return (
    <aside className="bg-white border border-[#D9CBB8] rounded-2xl flex flex-col lg:flex-row overflow-hidden shadow-xs h-full">
      {/* Vertical Icon Rail */}
      <div className="flex lg:flex-col bg-[#F8F4EC] border-b lg:border-b-0 lg:border-r border-[#D9CBB8] p-1.5 gap-1 shrink-0">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 lg:flex-none flex flex-col items-center justify-center gap-1 px-2.5 py-2.5 rounded-xl text-[11px] font-semibold transition-all ${
                active
                  ? "bg-[#5A3421] text-[#EFE3CE] shadow-xs"
                  : "text-[#29231F]/75 hover:bg-[#EFE3CE]/70 hover:text-[#5A3421]"
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content Panel */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {/* UPLOAD TAB */}
        {activeTab === "upload" && (
          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-base text-[#5A3421]">
                Upload your design
              </h3>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#29231F]/60 mt-1">
                Your Artwork
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="brand-button flex-1 text-xs py-2.5 px-3 flex items-center justify-center gap-1.5"
              >
                <ImagePlus className="w-4 h-4" />
                {selectedElement?.type === "image"
                  ? "Change artwork"
                  : "Upload artwork"}
              </button>
              {selectedElement && (
                <button
                  type="button"
                  onClick={() => deleteElement(selectedElement.id)}
                  className="px-3 py-2 rounded-xl border border-[#D9CBB8] text-xs font-semibold text-[#29231F] hover:border-red-400 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Drag & Drop Zone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file) void handleFileProcess(file);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-3 text-center cursor-pointer transition-colors ${
                isDragging
                  ? "border-[#5A3421] bg-[#EFE3CE]/60"
                  : "border-[#D9CBB8] bg-[#F8F4EC]/70 hover:border-[#5A3421]"
              }`}
            >
              <div className="text-[11px] text-[#29231F]/75">
                PNG, JPG, JPEG, or SVG up to 25 MB. Transparent PNGs supported.
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".png,.jpg,.jpeg,.svg,image/png,image/jpeg,image/svg+xml"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleFileProcess(file);
                  e.target.value = "";
                }}
              />
            </div>

            {uploadError && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{uploadError}</span>
              </div>
            )}

            {uploadWarning && (
              <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{uploadWarning}</span>
              </div>
            )}

            {/* MOVE THE ARTWORK (3x3 Grid + Nudge Arrows like Reference Video) */}
            {selectedElement && (
              <div className="space-y-3 pt-1 border-t border-[#D9CBB8]">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#29231F]/70">
                  Move the Artwork
                </div>

                {/* 3x3 Snap Grid */}
                <div className="grid grid-cols-3 gap-1.5 w-36">
                  {[0, 1, 2].map((row) =>
                    [0, 1, 2].map((col) => (
                      <button
                        key={`${row}-${col}`}
                        type="button"
                        title={`Snap to row ${row + 1}, col ${col + 1}`}
                        onClick={() => snapElementToGrid(row, col)}
                        className="h-9 rounded-lg border border-[#D9CBB8] bg-white hover:border-[#5A3421] hover:bg-[#EFE3CE]/60 flex items-center justify-center transition-colors"
                      >
                        <span className="w-2 h-2 rounded-full bg-[#5A3421]/70" />
                      </button>
                    ))
                  )}
                </div>

                {/* Nudge Arrows + Reset */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => nudgeElement(-8, 0)}
                    className="p-2 rounded-lg border border-[#D9CBB8] bg-white hover:border-[#5A3421]"
                    title="Nudge Left"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeElement(8, 0)}
                    className="p-2 rounded-lg border border-[#D9CBB8] bg-white hover:border-[#5A3421]"
                    title="Nudge Right"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeElement(0, -8)}
                    className="p-2 rounded-lg border border-[#D9CBB8] bg-white hover:border-[#5A3421]"
                    title="Nudge Up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeElement(0, 8)}
                    className="p-2 rounded-lg border border-[#D9CBB8] bg-white hover:border-[#5A3421]"
                    title="Nudge Down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => snapElementToGrid(0, 1)}
                    className="ml-auto px-2.5 py-1.5 rounded-lg border border-[#D9CBB8] bg-white text-[11px] font-semibold hover:border-[#5A3421] inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset
                  </button>
                </div>

                {/* Print Size Slider */}
                <div className="space-y-1.5 pt-2 border-t border-[#D9CBB8]">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#29231F]/70">
                    Print Size
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={100}
                    value={currentWidthPercent}
                    onChange={(e) =>
                      resizeSelectedPercent(Number(e.target.value))
                    }
                    className="w-full accent-[#C87936]"
                  />
                  <div className="flex justify-between text-[11px] text-[#29231F]/75">
                    <span>Print size</span>
                    <span className="font-semibold">
                      {currentPrintWidthInches.toFixed(1)} ×{" "}
                      {currentPrintHeightInches.toFixed(1)} in
                    </span>
                  </div>
                  {selectedElement.type === "image" && (
                    <div className="flex justify-between text-[11px] text-[#29231F]/75">
                      <span>Image pixels</span>
                      <span className="font-semibold">
                        {selectedElement.originalWidth} ×{" "}
                        {selectedElement.originalHeight}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TEXT TAB */}
        {activeTab === "text" && (
          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-base text-[#5A3421]">
                Add Custom Text
              </h3>
              <p className="text-xs text-[#29231F]/70 mt-0.5">
                Names, numbers, quotes, or company titles.
              </p>
            </div>

            <div className="space-y-2">
              <textarea
                rows={2}
                value={selectedText ? selectedText.text : newText}
                onChange={(e) => {
                  if (selectedText) {
                    updateElement(selectedText.id, {
                      text: e.target.value,
                      name: e.target.value.slice(0, 18) || "Text",
                    });
                  } else {
                    setNewText(e.target.value);
                  }
                }}
                placeholder="Enter your custom text..."
                className="w-full rounded-xl border border-[#D9CBB8] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#5A3421]"
              />
              <button
                type="button"
                onClick={handleAddText}
                className="brand-button w-full text-xs py-2.5"
              >
                + Add Text to {activeSide.toUpperCase()}
              </button>
            </div>

            {/* Typography Controls */}
            <div className="p-3.5 rounded-xl bg-[#F8F4EC] border border-[#D9CBB8] space-y-3">
              <div className="text-xs font-bold text-[#5A3421]">
                {selectedText
                  ? `Editing: "${selectedText.name}"`
                  : "Default Text Style"}
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#29231F]/75 mb-1">
                  Font Family
                </label>
                <select
                  value={selectedText?.fontFamily ?? "Poppins, sans-serif"}
                  onChange={(e) => {
                    if (selectedText) {
                      updateElement(selectedText.id, {
                        fontFamily: e.target.value,
                      });
                    }
                  }}
                  className="w-full rounded-lg border border-[#D9CBB8] bg-white px-2.5 py-1.5 text-xs"
                >
                  {FONT_OPTIONS.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-semibold text-[#29231F]/75 mb-1">
                  <span>Font Size</span>
                  <span>{selectedText?.fontSize ?? 32}px</span>
                </div>
                <input
                  type="range"
                  min={12}
                  max={96}
                  value={selectedText?.fontSize ?? 32}
                  onChange={(e) => {
                    if (selectedText) {
                      updateElement(selectedText.id, {
                        fontSize: Number(e.target.value),
                      });
                    }
                  }}
                  className="w-full accent-[#5A3421]"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex gap-1">
                  <button
                    type="button"
                    title="Bold"
                    onClick={() => {
                      if (!selectedText) return;
                      const isBold = selectedText.fontStyle.includes("bold");
                      const isItalic = selectedText.fontStyle.includes("italic");
                      const next =
                        !isBold && isItalic
                          ? "bold italic"
                          : !isBold
                          ? "bold"
                          : isItalic
                          ? "italic"
                          : "normal";
                      updateElement(selectedText.id, { fontStyle: next });
                    }}
                    className={`p-1.5 rounded-lg border text-xs ${
                      selectedText?.fontStyle.includes("bold")
                        ? "bg-[#5A3421] text-white border-[#5A3421]"
                        : "bg-white border-[#D9CBB8]"
                    }`}
                  >
                    <Bold className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Italic"
                    onClick={() => {
                      if (!selectedText) return;
                      const isBold = selectedText.fontStyle.includes("bold");
                      const isItalic = selectedText.fontStyle.includes("italic");
                      const next =
                        isBold && !isItalic
                          ? "bold italic"
                          : !isItalic
                          ? "italic"
                          : isBold
                          ? "bold"
                          : "normal";
                      updateElement(selectedText.id, { fontStyle: next });
                    }}
                    className={`p-1.5 rounded-lg border text-xs ${
                      selectedText?.fontStyle.includes("italic")
                        ? "bg-[#5A3421] text-white border-[#5A3421]"
                        : "bg-white border-[#D9CBB8]"
                    }`}
                  >
                    <Italic className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex gap-1">
                  {(["left", "center", "right"] as const).map((align) => (
                    <button
                      key={align}
                      type="button"
                      onClick={() =>
                        selectedText && updateElement(selectedText.id, { align })
                      }
                      className={`p-1.5 rounded-lg border text-xs ${
                        selectedText?.align === align
                          ? "bg-[#5A3421] text-white border-[#5A3421]"
                          : "bg-white border-[#D9CBB8]"
                      }`}
                    >
                      {align === "left" && <AlignLeft className="w-3.5 h-3.5" />}
                      {align === "center" && (
                        <AlignCenter className="w-3.5 h-3.5" />
                      )}
                      {align === "right" && (
                        <AlignRight className="w-3.5 h-3.5" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-semibold text-[#29231F]/75">
                    Text Colour
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowTextPicker((v) => !v)}
                    className="text-[11px] font-semibold text-[#5A3421] underline"
                  >
                    {showTextPicker ? "Hide Picker" : "Custom Hex"}
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_TEXT_COLORS.map((hex) => {
                    const activeHex = selectedText?.fill ?? textColor;
                    return (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => {
                          setTextColor(hex);
                          if (selectedText) {
                            updateElement(selectedText.id, { fill: hex });
                          }
                        }}
                        className={`w-6 h-6 rounded-full border ${
                          activeHex === hex
                            ? "ring-2 ring-[#5A3421] ring-offset-1 border-[#5A3421]"
                            : "border-[#D9CBB8]"
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    );
                  })}
                </div>
                {showTextPicker && (
                  <div className="mt-3">
                    <HexColorPicker
                      color={selectedText?.fill ?? textColor}
                      onChange={(hex) => {
                        setTextColor(hex);
                        if (selectedText) {
                          updateElement(selectedText.id, { fill: hex }, false);
                        }
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* GRAPHICS TAB */}
        {activeTab === "graphics" && (
          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-base text-[#5A3421]">
                Graphics &amp; Clipart
              </h3>
              <p className="text-xs text-[#29231F]/70 mt-0.5">
                Pick a colour and click any vector graphic to place it.
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 bg-[#F8F4EC] p-2.5 rounded-xl border border-[#D9CBB8]">
              <div className="flex items-center gap-2">
                <span
                  className="w-6 h-6 rounded-full border border-[#D9CBB8]"
                  style={{ backgroundColor: graphicColor }}
                />
                <span className="text-xs font-semibold">{graphicColor}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowGraphicPicker((v) => !v)}
                className="text-xs font-semibold text-[#5A3421] underline"
              >
                {showGraphicPicker ? "Done" : "Change Colour"}
              </button>
            </div>

            {showGraphicPicker && (
              <HexColorPicker color={graphicColor} onChange={setGraphicColor} />
            )}

            <div className="flex flex-wrap gap-1.5">
              {GRAPHIC_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setGraphicCategory(cat)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                    graphicCategory === cat
                      ? "bg-[#5A3421] text-[#EFE3CE]"
                      : "bg-[#F8F4EC] text-[#29231F]/80 hover:bg-[#EFE3CE]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2">
              {filteredGraphics.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => handleAddGraphic(g.id)}
                  className="p-2 rounded-xl border border-[#D9CBB8] bg-white hover:border-[#5A3421] hover:bg-[#F8F4EC] flex flex-col items-center gap-1 transition-all"
                >
                  <img
                    src={buildGraphicSvgDataUrl(g, graphicColor)}
                    alt={g.name}
                    className="w-9 h-9 object-contain"
                  />
                  <span className="text-[10px] font-medium text-center leading-tight line-clamp-1">
                    {g.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* OPTIONS TAB */}
        {activeTab === "options" && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5A3421] mb-2">
                Select Product
              </label>
              <div className="grid grid-cols-2 gap-2">
                {products.map((prod) => (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => setProductType(prod.type)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      productType === prod.type
                        ? "border-2 border-[#5A3421] bg-[#EFE3CE]/60"
                        : "border-[#D9CBB8] bg-white hover:border-[#5A3421]/60"
                    }`}
                  >
                    <div className="text-xs font-bold text-[#5A3421]">
                      {prod.type === "round-neck" ? "Round Neck" : "Polo"}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 30 Fabric Colours */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#5A3421] flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5" />
                  30 Fabric Colours
                </label>
                <span className="text-xs font-semibold text-[#29231F]">
                  {selectedColor.name}
                </span>
              </div>
              <div className="grid grid-cols-6 gap-2 bg-[#F8F4EC] p-2.5 rounded-xl border border-[#D9CBB8]">
                {colors
                  .filter((c) => c.enabled !== false)
                  .map((color) => {
                    const active = selectedColor.id === color.id;
                    return (
                      <button
                        key={color.id}
                        type="button"
                        title={`${color.id}. ${color.name} (${color.hex})`}
                        onClick={() => setSelectedColor(color)}
                        className={`relative w-7 h-7 rounded-full border transition-transform hover:scale-110 flex items-center justify-center ${
                          active
                            ? "ring-2 ring-[#5A3421] ring-offset-2 border-[#5A3421]"
                            : "border-[#D9CBB8]"
                        }`}
                        style={{ backgroundColor: color.hex }}
                      >
                        {active && (
                          <Check
                            className={`w-3.5 h-3.5 ${
                              color.name === "White" ||
                              color.name === "Cream" ||
                              color.name === "L. Yellow" ||
                              color.name === "G. Yellow" ||
                              color.name === "Ice Blue"
                                ? "text-[#29231F]"
                                : "text-white"
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* Choose Size */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5A3421] mb-2">
                Choose Size
              </label>
              <div className="grid grid-cols-6 gap-1.5">
                {activeProduct.availableSizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`py-2 rounded-lg text-xs font-bold border transition-all ${
                      selectedSize === sz
                        ? "bg-[#5A3421] text-[#EFE3CE] border-[#5A3421]"
                        : "bg-white text-[#29231F] border-[#D9CBB8] hover:border-[#5A3421]"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Print Sides */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5A3421] mb-2 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                Print Sides
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "front", label: "Front" },
                    { id: "back", label: "Back" },
                    { id: "both", label: "Both Sides" },
                  ] as { id: PrintOption; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPrintOption(opt.id)}
                    className={`py-2 px-2 rounded-lg text-[11px] font-semibold border transition-all ${
                      printOption === opt.id
                        ? "bg-[#5A3421] text-[#EFE3CE] border-[#5A3421]"
                        : "bg-white text-[#29231F] border-[#D9CBB8] hover:border-[#5A3421]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
