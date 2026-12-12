"use client";

import Konva from "konva";
import { renderColoredMockupDataUrl } from "@/lib/garmentMockups";
import {
  DesignElement,
  PrintAreaSpec,
  PrintSide,
  ProductType,
} from "@/types/designer";

const STAGE_WIDTH = 600;
const STAGE_HEIGHT = 700;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

export interface SideSnapshotResult {
  mockupPreviewUrl: string;
  printReadyUrl: string;
}

/**
 * Renders both the garment mockup preview and the transparent print-ready artwork PNG
 * for a given side using an offscreen Konva stage.
 */
export async function renderSideSnapshot(params: {
  productType: ProductType;
  side: PrintSide;
  fabricHex: string;
  elements: DesignElement[];
  printSpec: PrintAreaSpec;
}): Promise<SideSnapshotResult> {
  const { productType, side, fabricHex, elements, printSpec } = params;

  const container = document.createElement("div");
  container.style.position = "fixed";
  container.style.left = "-9999px";
  container.style.top = "-9999px";
  document.body.appendChild(container);

  const stage = new Konva.Stage({
    container,
    width: STAGE_WIDTH,
    height: STAGE_HEIGHT,
  });

  try {
    const mockupLayer = new Konva.Layer();
    const artworkLayer = new Konva.Layer();
    stage.add(mockupLayer);
    stage.add(artworkLayer);

    // 1. Load photorealistic tinted garment mockup
    const mockupUrl = await renderColoredMockupDataUrl(
      productType,
      side,
      fabricHex
    );
    const mockupImg = await loadImage(mockupUrl);
    mockupLayer.add(
      new Konva.Image({
        image: mockupImg,
        x: 0,
        y: 0,
        width: STAGE_WIDTH,
        height: STAGE_HEIGHT,
      })
    );

    try {
      const watermarkImg = await loadImage("/logos/teepresso-symbol.png");
      mockupLayer.add(
        new Konva.Image({
          image: watermarkImg,
          x: STAGE_WIDTH - 86,
          y: STAGE_HEIGHT - 104,
          width: 62,
          height: 72,
          opacity: 0.18,
        })
      );
      const diagonalWatermark = await loadImage(
        "/logos/teepresso-watermark.png"
      );
      mockupLayer.add(
        new Konva.Image({
          image: diagonalWatermark,
          x: 0,
          y: 0,
          width: STAGE_WIDTH,
          height: STAGE_HEIGHT,
          opacity: 0.65,
        })
      );
    } catch {
      // Ignore if watermark asset unavailable
    }

    // 2. Load artwork & text elements
    for (const el of elements) {
      if (el.type === "text") {
        artworkLayer.add(
          new Konva.Text({
            text: el.text,
            x: el.x,
            y: el.y,
            width: el.width,
            fontFamily: el.fontFamily,
            fontSize: el.fontSize,
            fill: el.fill,
            fontStyle: el.fontStyle,
            align: el.align,
            letterSpacing: el.letterSpacing,
            rotation: el.rotation,
            opacity: el.opacity,
          })
        );
      } else {
        const src = el.type === "image" ? el.src : el.svgMarkup;
        try {
          const img = await loadImage(src);
          artworkLayer.add(
            new Konva.Image({
              image: img,
              x: el.x,
              y: el.y,
              width: el.width,
              height: el.height,
              rotation: el.rotation,
              scaleX: el.scaleX,
              scaleY: el.scaleY,
              opacity: el.opacity,
            })
          );
        } catch {
          // Skip broken image gracefully
        }
      }
    }

    stage.batchDraw();

    const mockupPreviewUrl = stage.toDataURL({ pixelRatio: 1.5 });

    // Export print-ready transparent PNG (without garment mockup)
    mockupLayer.visible(false);
    stage.batchDraw();
    const printReadyUrl = stage.toDataURL({
      x: STAGE_WIDTH * printSpec.xRatio,
      y: STAGE_HEIGHT * printSpec.yRatio,
      width: STAGE_WIDTH * printSpec.widthRatio,
      height: STAGE_HEIGHT * printSpec.heightRatio,
      pixelRatio: 3,
    });

    return { mockupPreviewUrl, printReadyUrl };
  } finally {
    stage.destroy();
    container.remove();
  }
}
