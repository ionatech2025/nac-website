/** Shared upload caps — client Blob uploads bypass the 4.5 MB function body limit. */

export const MAX_IMAGE_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_PDF_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

/** @deprecated Prefer MAX_IMAGE_UPLOAD_BYTES / MAX_PDF_UPLOAD_BYTES. */
export const MAX_UPLOAD_BYTES = MAX_IMAGE_UPLOAD_BYTES;

export const ALLOWED_IMAGE_MIME = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const ALLOWED_PDF_MIME = ["application/pdf"] as const;

export type AllowedImageMime = (typeof ALLOWED_IMAGE_MIME)[number];

export function isAllowedImageMime(value: string): value is AllowedImageMime {
  return (ALLOWED_IMAGE_MIME as readonly string[]).includes(value);
}

export function maxUploadBytesFor(kind: "image" | "pdf"): number {
  return kind === "pdf" ? MAX_PDF_UPLOAD_BYTES : MAX_IMAGE_UPLOAD_BYTES;
}

export function maxUploadMbLabel(kind: "image" | "pdf"): string {
  return String(maxUploadBytesFor(kind) / (1024 * 1024));
}
