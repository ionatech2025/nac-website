import {
  isLegacyBlobUrl,
  isLocalUploadUrl,
  joinPublicUrl,
  storagePublicUrl,
} from "./config";

/**
 * Public delivery URL for a stored object.
 * Legacy Vercel Blob and local /uploads keep their stored URL.
 * R2 (and future providers) rebuild from STORAGE_PUBLIC_URL + key when set.
 */
export function resolveStoredUrl(url: string, key: string | null | undefined): string {
  if (!key || isLegacyBlobUrl(url) || isLocalUploadUrl(url)) return url;
  const base = storagePublicUrl();
  if (!base) return url;
  return joinPublicUrl(base, key);
}

export type ResolvableMedia = {
  url: string;
  storageKey?: string | null;
  thumbUrl?: string | null;
  thumbKey?: string | null;
  mediumUrl?: string | null;
  mediumKey?: string | null;
};

export function resolveMediaVariantUrl(
  media: ResolvableMedia,
  size: "thumb" | "medium" | "original",
): string {
  if (size === "thumb") {
    if (media.thumbUrl) {
      return resolveStoredUrl(media.thumbUrl, media.thumbKey ?? null);
    }
    if (media.mediumUrl) {
      return resolveStoredUrl(media.mediumUrl, media.mediumKey ?? null);
    }
  } else if (size === "medium" && media.mediumUrl) {
    return resolveStoredUrl(media.mediumUrl, media.mediumKey ?? null);
  }
  return resolveStoredUrl(media.url, media.storageKey ?? null);
}
