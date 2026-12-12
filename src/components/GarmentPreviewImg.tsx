"use client";

import { useEffect, useState } from "react";
import {
  getBaseMockupPath,
  renderColoredMockupDataUrl,
} from "@/lib/garmentMockups";
import { PrintSide, ProductType } from "@/types/designer";

interface GarmentPreviewImgProps {
  productType: ProductType;
  side: PrintSide;
  fabricHex: string;
  alt: string;
  className?: string;
}

export function GarmentPreviewImg({
  productType,
  side,
  fabricHex,
  alt,
  className,
}: GarmentPreviewImgProps) {
  const [src, setSrc] = useState<string>(getBaseMockupPath(productType, side));

  useEffect(() => {
    let cancelled = false;
    renderColoredMockupDataUrl(productType, side, fabricHex)
      .then((url) => {
        if (!cancelled) setSrc(url);
      })
      .catch(() => {
        if (!cancelled) setSrc(getBaseMockupPath(productType, side));
      });
    return () => {
      cancelled = true;
    };
  }, [productType, side, fabricHex]);

  return (
    <div className="relative inline-flex items-center justify-center overflow-hidden rounded-xl">
      <img src={src} alt={alt} className={className} />
      <img
        src="/logos/teepresso-watermark.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-55"
      />
      <img
        src="/logos/teepresso-symbol.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute bottom-2 right-2 w-9 h-10 object-contain opacity-20"
      />
    </div>
  );
}
