"use client";

import { useEffect, useState } from "react";
import { Download, Loader2, X } from "lucide-react";
import { renderSideSnapshot } from "@/lib/renderSideSnapshot";
import { useDesignerStore } from "@/store/useDesignerStore";

interface PreviewBothModalProps {
  open: boolean;
  onClose: () => void;
  onProceedToOrder: () => void;
}

export function PreviewBothModal({
  open,
  onClose,
  onProceedToOrder,
}: PreviewBothModalProps) {
  const { productType, products, selectedColor, selectedSize, elements } =
    useDesignerStore();

  const [loading, setLoading] = useState(false);
  const [frontPreview, setFrontPreview] = useState<string>("");
  const [backPreview, setBackPreview] = useState<string>("");
  const [frontPrint, setFrontPrint] = useState<string>("");
  const [backPrint, setBackPrint] = useState<string>("");

  const activeProduct =
    products.find((p) => p.type === productType) ?? products[0];

  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    Promise.resolve()
      .then(() => {
        if (!cancelled) setLoading(true);
        return Promise.all([
          renderSideSnapshot({
            productType,
            side: "front",
            fabricHex: selectedColor.hex,
            elements: elements.front,
            printSpec: activeProduct.printArea.front,
          }),
          renderSideSnapshot({
            productType,
            side: "back",
            fabricHex: selectedColor.hex,
            elements: elements.back,
            printSpec: activeProduct.printArea.back,
          }),
        ]);
      })
      .then(([frontRes, backRes]) => {
        if (cancelled) return;
        setFrontPreview(frontRes.mockupPreviewUrl);
        setFrontPrint(frontRes.printReadyUrl);
        setBackPreview(backRes.mockupPreviewUrl);
        setBackPrint(backRes.printReadyUrl);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, productType, selectedColor.hex, elements, activeProduct]);

  if (!open) return null;

  const downloadDataUrl = (url: string, filename: string) => {
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-[#D9CBB8] rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#D9CBB8] bg-[#F8F4EC]">
          <div>
            <h2 className="text-lg font-bold text-[#5A3421]">
              Front &amp; Back Design Preview
            </h2>
            <p className="text-xs text-[#29231F]/70">
              {activeProduct.name} • {selectedColor.name} • Size {selectedSize}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-[#EFE3CE] text-[#5A3421]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-[#5A3421]">
              <Loader2 className="w-8 h-8 animate-spin" />
              <span className="text-sm font-medium">
                Rendering Front &amp; Back previews...
              </span>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {/* Front */}
              <div className="bg-[#F8F4EC] border border-[#D9CBB8] rounded-xl p-4 flex flex-col items-center gap-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#5A3421]">
                  Front View ({elements.front.length} layer
                  {elements.front.length === 1 ? "" : "s"})
                </div>
                {frontPreview && (
                  <img
                    src={frontPreview}
                    alt="Front T-shirt preview"
                    className="w-full max-w-[240px] h-auto rounded-lg"
                  />
                )}
                <div className="flex flex-wrap gap-2 justify-center">
                  {frontPreview && (
                    <button
                      type="button"
                      onClick={() =>
                        downloadDataUrl(
                          frontPreview,
                          `teepresso-${productType}-front-mockup.png`
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D9CBB8] bg-white text-xs font-semibold text-[#29231F] hover:border-[#5A3421]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Mockup PNG
                    </button>
                  )}
                  {frontPrint && elements.front.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        downloadDataUrl(
                          frontPrint,
                          `teepresso-${productType}-front-PRINT-READY.png`
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5A3421] text-[#EFE3CE] text-xs font-semibold hover:opacity-90"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Print-Ready PNG
                    </button>
                  )}
                </div>
              </div>

              {/* Back */}
              <div className="bg-[#F8F4EC] border border-[#D9CBB8] rounded-xl p-4 flex flex-col items-center gap-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#5A3421]">
                  Back View ({elements.back.length} layer
                  {elements.back.length === 1 ? "" : "s"})
                </div>
                {backPreview && (
                  <img
                    src={backPreview}
                    alt="Back T-shirt preview"
                    className="w-full max-w-[240px] h-auto rounded-lg"
                  />
                )}
                <div className="flex flex-wrap gap-2 justify-center">
                  {backPreview && (
                    <button
                      type="button"
                      onClick={() =>
                        downloadDataUrl(
                          backPreview,
                          `teepresso-${productType}-back-mockup.png`
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D9CBB8] bg-white text-xs font-semibold text-[#29231F] hover:border-[#5A3421]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Mockup PNG
                    </button>
                  )}
                  {backPrint && elements.back.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        downloadDataUrl(
                          backPrint,
                          `teepresso-${productType}-back-PRINT-READY.png`
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5A3421] text-[#EFE3CE] text-xs font-semibold hover:opacity-90"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Print-Ready PNG
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-[#D9CBB8] bg-[#F8F4EC] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[#D9CBB8] bg-white text-sm font-semibold text-[#29231F]"
          >
            Back to Editor
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onProceedToOrder();
            }}
            className="brand-button text-sm"
          >
            Continue to Order →
          </button>
        </div>
      </div>
    </div>
  );
}
