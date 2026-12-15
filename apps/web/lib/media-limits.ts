/** Shared upload caps — client Blob uploads bypass the 4.5 MB function body limit. */

export const MAX_IMAGE_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_PDF_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

/** @deprecated Prefer MAX_IMAGE_UPLOAD_BYTES / MAX_PDF_UPLOAD_BYTES. */
export const MAX_UPLOAD_BYTES = MAX_IMAGE_UPLOAD_BYTES;

export const ALLOWED_IMAGE_MIME = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
] as const;

export const ALLOWED_PDF_MIME = ["application/pdf"] as const;

/** `<input accept>` for admin image FileDrop fields. */
export const IMAGE_ACCEPT =
  "image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif";

export type AllowedImageMime = (typeof ALLOWED_IMAGE_MIME)[number];

export function isAllowedImageMime(value: string): value is AllowedImageMime {
  return (ALLOWED_IMAGE_MIME as readonly string[]).includes(value);
}

export function isHeicMime(value: string): boolean {
  return value === "image/heic" || value === "image/heif";
}

/** iOS often sends an empty MIME; map by extension before the presign request. */
export function resolveImageContentType(file: {
  type: string;
  name: string;
}): string {
  if (isAllowedImageMime(file.type)) return file.type;
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".heic")) return "image/heic";
  if (lower.endsWith(".heif")) return "image/heif";
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  return file.type || "application/octet-stream";
}

export function maxUploadBytesFor(kind: "image" | "pdf"): number {
  return kind === "pdf" ? MAX_PDF_UPLOAD_BYTES : MAX_IMAGE_UPLOAD_BYTES;
}

export function maxUploadMbLabel(kind: "image" | "pdf"): string {
  return String(maxUploadBytesFor(kind) / (1024 * 1024));
}
