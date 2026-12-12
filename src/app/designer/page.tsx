"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Download,
  Eye,
  Loader2,
  Redo2,
  ShoppingBag,
  Undo2,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import type { KonvaCanvasHandle } from "@/components/designer/KonvaCanvas";
import { LeftToolbar } from "@/components/designer/LeftToolbar";
import { OrderModal } from "@/components/designer/OrderModal";
import { PreviewBothModal } from "@/components/designer/PreviewBothModal";
import { sanitizeSvgMarkup, validateArtworkFile } from "@/lib/fileValidation";
import { useDesignerStore } from "@/store/useDesignerStore";
import { ImageDesignElement } from "@/types/designer";

const KonvaCanvas = dynamic(
  () =>
    import("@/components/designer/KonvaCanvas").then((mod) => mod.KonvaCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="w-full max-w-[540px] aspect-[6/7] bg-[#F6E8D7] rounded-2xl border border-[#D9CBB8] flex flex-col items-center justify-center gap-2 text-[#5A3421]">
        <Loader2 className="w-7 h-7 animate-spin" />
        <span className="text-xs font-semibold">Loading your designer...</span>
      </div>
    ),
  }
);

function DesignerStudioContent() {
  const searchParams = useSearchParams();
  const canvasRef = useRef<KonvaCanvasHandle>(null);
  const quickFileInputRef = useRef<HTMLInputElement>(null);

  const {
    productType,
    setProductType,
    products,
    colors,
    selectedColor,
    setSelectedColor,
    selectedSize,
    setSelectedSize,
    activeSide,
    setActiveSide,
    printOption,
    quantity,
    setQuantity,
    elements,
    addElement,
    setActiveTab,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useDesignerStore();

  const [previewBothOpen, setPreviewBothOpen] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);

  useEffect(() => {
    const param = searchParams.get("product");
    if (param === "polo" || param === "round-neck") {
      setProductType(param);
    }
  }, [searchParams, setProductType]);

  const activeProduct =
    products.find((p) => p.type === productType) ?? products[0];

  const handleDownloadPrintReady = async () => {
    const url = await canvasRef.current?.exportPrintReadyDataUrl();
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = `teepresso-${productType}-${activeSide}-print-ready.png`;
    a.click();
  };

  const handleQuickCanvasUpload = async (file: File) => {
    const validation = validateArtworkFile(file);
    if (!validation.valid) {
      setActiveTab("upload");
      return;
    }

    const printSpec = activeProduct.printArea[activeSide];
    const areaX = 600 * printSpec.xRatio;
    const areaY = 700 * printSpec.yRatio;
    const areaW = 600 * printSpec.widthRatio;
    const areaH = 700 * printSpec.heightRatio;

    let src = "";
    if (validation.isSvg) {
      const rawText = await file.text();
      src = `data:image/svg+xml;utf8,${encodeURIComponent(
        sanitizeSvgMarkup(rawText)
      )}`;
    } else {
      src = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Read error"));
        reader.readAsDataURL(file);
      });
    }

    const img = new Image();
    img.onload = () => {
      const natW = img.naturalWidth || 400;
      const natH = img.naturalHeight || 400;
      const scale = Math.min((areaW * 0.72) / natW, (areaH * 0.72) / natH, 1);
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
        lowResolution: !validation.isSvg && (natW < 500 || natH < 500),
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
      setActiveTab("upload");
    };
    img.src = src;
  };

  const hasFront = elements.front.length > 0;
  const hasBack = elements.back.length > 0;
  const printStatusText =
    hasFront && hasBack
      ? "This order prints on: front and back"
      : hasFront
      ? "This order prints on: front only"
      : hasBack
      ? "This order prints on: back only"
      : "Add a design to the front or the back";

  return (
    <div className="min-h-screen flex flex-col bg-[#EFE3CE]">
      <Navbar />

      {/* Top Studio Header Bar (matches video) */}
      <div className="bg-white border-b border-[#D9CBB8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-13 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D9CBB8] bg-[#F8F4EC] text-xs font-semibold text-[#5A3421] hover:border-[#5A3421]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Change product
            </Link>
            <div className="hidden sm:flex items-center gap-2">
              <span className="font-bold text-sm text-[#29231F]">
                {activeProduct.name}
              </span>
              <div className="flex gap-1 bg-[#F8F4EC] p-0.5 rounded-lg border border-[#D9CBB8]">
                <button
                  type="button"
                  onClick={() => setProductType("round-neck")}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                    productType === "round-neck"
                      ? "bg-[#5A3421] text-[#EFE3CE]"
                      : "text-[#29231F]/70"
                  }`}
                >
                  Round Neck
                </button>
                <button
                  type="button"
                  onClick={() => setProductType("polo")}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                    productType === "polo"
                      ? "bg-[#5A3421] text-[#EFE3CE]"
                      : "text-[#29231F]/70"
                  }`}
                >
                  Polo
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={undo}
              disabled={!canUndo()}
              title="Undo"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D9CBB8] bg-white text-xs font-semibold text-[#29231F] disabled:opacity-40 hover:border-[#5A3421]"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={!canRedo()}
              title="Redo"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D9CBB8] bg-white text-xs font-semibold text-[#29231F] disabled:opacity-40 hover:border-[#5A3421]"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleDownloadPrintReady}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D9CBB8] bg-[#F8F4EC] text-xs font-semibold text-[#5A3421] hover:border-[#5A3421]"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print File (PNG)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Hidden input for clicking directly on the T-shirt Upload icon */}
      <input
        ref={quickFileInputRef}
        type="file"
        accept=".png,.jpg,.jpeg,.svg,image/png,image/jpeg,image/svg+xml"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void handleQuickCanvasUpload(f);
          e.target.value = "";
        }}
      />

      {/* Main 2-Column Studio Workspace (matches video) */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-4 grid lg:grid-cols-[360px_1fr] gap-4 items-stretch">
        {/* Left Tool Panel */}
        <LeftToolbar />

        {/* Center Stage + Floating 30-Colour Swatch Strip */}
        <div className="bg-white border border-[#D9CBB8] rounded-2xl p-4 sm:p-5 flex flex-col items-center justify-between gap-4 shadow-xs">
          <div className="w-full flex flex-col md:flex-row items-center justify-center gap-5">
            {/* Floating 30-Colour Swatch Strip right beside the shirt (matches video!) */}
            <div className="bg-[#F8F4EC] border border-[#D9CBB8] rounded-2xl p-3 flex flex-col items-center gap-2 shrink-0">
              <div className="grid grid-cols-6 md:grid-cols-3 gap-1.5 max-h-[340px] overflow-y-auto p-0.5">
                {colors
                  .filter((c) => c.enabled !== false)
                  .map((color) => {
                    const active = selectedColor.id === color.id;
                    return (
                      <button
                        key={color.id}
                        type="button"
                        title={`${color.name} (${color.hex})`}
                        onClick={() => setSelectedColor(color)}
                        className={`w-6 h-6 rounded-full border transition-transform hover:scale-110 flex items-center justify-center ${
                          active
                            ? "ring-2 ring-[#5A3421] ring-offset-1 border-[#5A3421]"
                            : "border-[#D9CBB8]"
                        }`}
                        style={{ backgroundColor: color.hex }}
                      >
                        {active && (
                          <Check
                            className={`w-3 h-3 ${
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
              <div className="text-[11px] font-semibold text-[#5A3421] text-center max-w-[100px] truncate">
                {selectedColor.name}
              </div>
            </div>

            {/* Central Konva Canvas */}
            <div className="flex-1 flex justify-center w-full">
              <KonvaCanvas
                ref={canvasRef}
                onRequestUpload={() => quickFileInputRef.current?.click()}
              />
            </div>
          </div>

          {/* Front / Back / Preview Both Sides Pill Bar (below shirt, matches video) */}
          <div className="flex flex-col items-center gap-1.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveSide("front")}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold border transition-all ${
                  activeSide === "front"
                    ? "bg-[#EFE3CE] border-[#C87936] text-[#5A3421] shadow-xs"
                    : "bg-white border-[#D9CBB8] text-[#29231F]/80 hover:border-[#5A3421]"
                }`}
              >
                <span>Front</span>
                {hasFront && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveSide("back")}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold border transition-all ${
                  activeSide === "back"
                    ? "bg-[#EFE3CE] border-[#C87936] text-[#5A3421] shadow-xs"
                    : "bg-white border-[#D9CBB8] text-[#29231F]/80 hover:border-[#5A3421]"
                }`}
              >
                <span>Back</span>
                {hasBack && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setPreviewBothOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold bg-[#29231F] text-white hover:bg-[#5A3421] transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                Preview both sides
              </button>
            </div>
            <div className="text-[11px] text-[#29231F]/65">
              {printStatusText}
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Sticky Price & Order Bar (matches video) */}
      <footer className="sticky bottom-0 z-30 bg-white border-t border-[#D9CBB8] shadow-lg">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div>
              <div className="font-bold text-[#29231F]">
                {activeProduct.name}
              </div>
              <div className="text-[11px] text-[#29231F]/65">
                {selectedColor.name} •{" "}
                {printOption === "both"
                  ? "Front & Back Print"
                  : `${printOption.toUpperCase()} Print`}
              </div>
            </div>

            <div className="flex items-center gap-2 bg-[#F8F4EC] px-2.5 py-1 rounded-lg border border-[#D9CBB8]">
              <span className="font-semibold text-[#5A3421]">Size:</span>
              <select
                value={selectedSize}
                onChange={(e) =>
                  setSelectedSize(e.target.value as typeof selectedSize)
                }
                className="bg-transparent font-bold text-[#29231F] focus:outline-none"
              >
                {activeProduct.availableSizes.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5 bg-[#F8F4EC] px-2.5 py-1 rounded-lg border border-[#D9CBB8]">
              <span className="font-semibold text-[#5A3421]">Qty:</span>
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-5 h-5 rounded bg-white border border-[#D9CBB8] font-bold"
              >
                -
              </button>
              <span className="w-6 text-center font-bold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity(quantity + 1)}
                className="w-5 h-5 rounded bg-white border border-[#D9CBB8] font-bold"
              >
                +
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4 ml-auto">
            <button
              type="button"
              onClick={() => setOrderOpen(true)}
              className="brand-button px-6 py-3 text-sm inline-flex items-center gap-2 shadow-sm"
            >
              <ShoppingBag className="w-4 h-4" />
              Continue to Order →
            </button>
          </div>
        </div>
      </footer>

      <PreviewBothModal
        open={previewBothOpen}
        onClose={() => setPreviewBothOpen(false)}
        onProceedToOrder={() => setOrderOpen(true)}
      />

      <OrderModal open={orderOpen} onClose={() => setOrderOpen(false)} />
    </div>
  );
}

export default function DesignerPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#EFE3CE] flex items-center justify-center text-[#5A3421]">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      }
    >
      <DesignerStudioContent />
    </Suspense>
  );
}
