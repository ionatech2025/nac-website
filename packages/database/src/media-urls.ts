/**
 * Public URL helpers (AD-B7-03). Storage URLs change when a file is replaced;
 * these give the site stable links and sized images.
 *
 * R2 assets rebuild from STORAGE_PUBLIC_URL + key so the delivery domain can
 * change without rewriting Neon rows. Legacy Vercel Blob and /uploads keep
 * their stored absolute/relative URLs.
 */

/** Media fields public pages need to render an image at the right size. */
export const PUBLIC_IMAGE_SELECT = {
  url: true,
  altText: true,
  thumbUrl: true,
  mediumUrl: true,
  width: true,
  height: true,
  storageKey: true,
  thumbKey: true,
  mediumKey: true,
} as const;

export type ImageSize = "thumb" | "medium" | "original";

export type SizedMedia = {
  url: string;
  thumbUrl?: string | null;
  mediumUrl?: string | null;
  storageKey?: string | null;
  thumbKey?: string | null;
  mediumKey?: string | null;
};

function trimSlash(value: string): string {
  return value.replace(/\/+$/, "");
}

function isLegacyUrl(url: string): boolean {
  return (
    url.startsWith("/uploads/") ||
    url.includes(".blob.vercel-storage.com") ||
    url.includes("blob.vercel-storage.com")
  );
}

function resolveUrl(url: string, key: string | null | undefined): string {
  if (!key || isLegacyUrl(url)) return url;
  const base = process.env.STORAGE_PUBLIC_URL?.trim();
  if (!base) return url;
  return `${trimSlash(base)}/${key.replace(/^\/+/, "")}`;
}

/** Best URL for a size; falls back to the original for assets without variants. */
export function mediaVariantUrl(media: SizedMedia, size: ImageSize): string {
  if (size === "thumb") {
    if (media.thumbUrl) return resolveUrl(media.thumbUrl, media.thumbKey);
    if (media.mediumUrl) return resolveUrl(media.mediumUrl, media.mediumKey);
  } else if (size === "medium" && media.mediumUrl) {
    return resolveUrl(media.mediumUrl, media.mediumKey);
  }
  return resolveUrl(media.url, media.storageKey);
}

/** Permanent public link for a document; survives the PDF being replaced. */
export function documentDownloadPath(documentId: string): string {
  return `/downloads/${documentId}`;
}

/** Resolve a stored media URL for redirects/downloads. */
export function resolveMediaUrl(
  url: string,
  storageKey?: string | null,
): string {
  return resolveUrl(url, storageKey);
}
