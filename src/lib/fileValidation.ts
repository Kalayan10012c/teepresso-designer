export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB

const ALLOWED_EXTENSIONS = new Set(["png", "jpg", "jpeg", "svg"]);
const ALLOWED_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/svg+xml",
]);

export interface UploadValidationResult {
  valid: boolean;
  error?: string;
  isSvg?: boolean;
}

export function validateArtworkFile(file: File): UploadValidationResult {
  if (file.size > MAX_UPLOAD_BYTES) {
    return {
      valid: false,
      error: `File "${file.name}" exceeds the 25 MB limit (${(file.size / (1024 * 1024)).toFixed(1)} MB).`,
    };
  }

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!ALLOWED_EXTENSIONS.has(ext) && !ALLOWED_MIME_TYPES.has(file.type)) {
    return {
      valid: false,
      error: `Unsupported file type "${file.name}". Please upload PNG, JPG, JPEG, or SVG.`,
    };
  }

  const isSvg = ext === "svg" || file.type === "image/svg+xml";
  return { valid: true, isSvg };
}

/**
 * Strips scripts, event handlers, foreignObject, and external javascript: URIs from uploaded SVGs.
 */
export function sanitizeSvgMarkup(rawSvg: string): string {
  const withoutScripts = rawSvg
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");

  if (!/<svg[\s>]/i.test(withoutScripts)) {
    throw new Error("Invalid SVG file: missing <svg> root element.");
  }

  return withoutScripts;
}
