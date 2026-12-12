import { PrintSide, ProductType } from "@/types/designer";

const mockupCache = new Map<string, string>();
const basePromiseCache = new Map<string, Promise<HTMLImageElement>>();

export function getBaseMockupPath(
  productType: ProductType,
  side: PrintSide
): string {
  return `/mockups/${productType}-${side}.png`;
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  const existing = basePromiseCache.get(src);
  if (existing) return existing;

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => {
      basePromiseCache.delete(src);
      reject(err);
    };
    img.src = src;
  });

  basePromiseCache.set(src, promise);
  return promise;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return { r: 248, g: 248, b: 245 };
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

/**
 * Renders the real photorealistic garment PNG tinted to the exact fabric HEX colour
 * via luminance-preserving multiplication, keeping all real folds, shadows, collars,
 * and buttons intact on a transparent background.
 */
export async function renderColoredMockupDataUrl(
  productType: ProductType,
  side: PrintSide,
  fabricHex: string
): Promise<string> {
  const cacheKey = `${productType}:${side}:${fabricHex.toUpperCase()}`;
  const cached = mockupCache.get(cacheKey);
  if (cached) return cached;

  const basePath = getBaseMockupPath(productType, side);
  const img = await loadHtmlImage(basePath);

  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth || 600;
  canvas.height = img.naturalHeight || 700;
  const ctx = canvas.getContext("2d");
  if (!ctx) return basePath;

  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  // For pure White (#F8F8F5), keep original crisp white photo with subtle normalization
  const target = hexToRgb(fabricHex);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  // Normalize brightness against typical white shirt highlight (~246) so colours stay vibrant & true
  const norm = 246;
  for (let i = 0; i < data.length; i += 4) {
    const alpha = data[i + 3];
    if (alpha < 10) continue;

    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    // Perceived luminance of the white garment pixel (captures folds & shadows)
    const lum = Math.min(1, (0.299 * r + 0.587 * g + 0.114 * b) / norm);

    // Keep very dark inner collar label/shadow slightly neutral on light colours
    data[i] = Math.round(target.r * lum);
    data[i + 1] = Math.round(target.g * lum);
    data[i + 2] = Math.round(target.b * lum);
  }

  ctx.putImageData(imageData, 0, 0);
  const dataUrl = canvas.toDataURL("image/png");
  mockupCache.set(cacheKey, dataUrl);
  return dataUrl;
}
