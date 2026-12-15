import { randomUUID } from "node:crypto";
import { prisma } from "@repo/database";
import { sniffImageMime } from "./image-sniff";
import {
  loadImageBytes,
  type ImageUploadSource,
} from "./image-upload-load";
import { heicToJpeg, processImage } from "./image-variants";
import {
  ALLOWED_IMAGE_MIME,
  isAllowedImageMime,
  isHeicMime,
  MAX_IMAGE_UPLOAD_BYTES,
} from "./media-limits";
import { deleteObjects, putObject } from "./storage";

export type ImageUploadError =
  | "missing"
  | "type"
  | "size"
  | "invalid"
  | "storage";

export type ImageUploadResult =
  | { ok: true; mediaId: string; url: string }
  | { ok: false; error: ImageUploadError };

export type { ImageUploadSource };

function extensionFor(mime: string): string {
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  return "jpg";
}

/** Stores an image + WebP variants. HEIC becomes JPEG for the public master. */
export async function saveImageUpload(
  source: ImageUploadSource | null,
  folder: string,
  _options?: { required?: boolean },
): Promise<ImageUploadResult> {
  if (!source || (source instanceof File && source.size === 0)) {
    return { ok: false, error: "missing" };
  }

  const size = source instanceof File ? source.size : source.size || 0;
  if (size > MAX_IMAGE_UPLOAD_BYTES) {
    return { ok: false, error: "size" };
  }

  let loaded: Awaited<ReturnType<typeof loadImageBytes>>;
  try {
    loaded = await loadImageBytes(source);
  } catch (err) {
    console.error("[save-image-upload] load", err);
    return { ok: false, error: "storage" };
  }

  if (loaded.bytes.byteLength > MAX_IMAGE_UPLOAD_BYTES) {
    return { ok: false, error: "size" };
  }

  const sniffed = sniffImageMime(loaded.bytes, loaded.declaredType);
  if (!sniffed || !isAllowedImageMime(sniffed)) {
    return { ok: false, error: "type" };
  }

  const processed = await processImage(loaded.bytes);
  if (!processed) return { ok: false, error: "invalid" };

  let storeBytes = loaded.bytes;
  let storeMime = sniffed;
  const heicKey = isHeicMime(sniffed) ? loaded.storageKey : null;
  const heicUrl = isHeicMime(sniffed) ? loaded.originalUrl : null;

  if (isHeicMime(sniffed)) {
    const jpeg = await heicToJpeg(loaded.bytes);
    if (!jpeg) return { ok: false, error: "invalid" };
    storeBytes = jpeg;
    storeMime = "image/jpeg";
  }

  const id = randomUUID();
  const ext = extensionFor(storeMime);
  const fileName = isHeicMime(sniffed)
    ? `${loaded.fileName.replace(/\.(heic|heif)$/i, "") || "upload"}.jpg`
    : loaded.fileName || `upload.${ext}`;

  let originalUrl = isHeicMime(sniffed) ? undefined : loaded.originalUrl;
  let originalKey = isHeicMime(sniffed) ? undefined : loaded.storageKey;
  let thumb: Awaited<ReturnType<typeof putObject>>;
  let medium: Awaited<ReturnType<typeof putObject>>;

  try {
    if (!originalUrl || !originalKey) {
      const original = await putObject(
        `${folder}/${id}.${ext}`,
        storeBytes,
        storeMime,
      );
      originalUrl = original.url;
      originalKey = original.key;
    }
    [thumb, medium] = await Promise.all([
      putObject(
        `${folder}/${id}-thumb.webp`,
        processed.variants.thumb,
        "image/webp",
      ),
      putObject(
        `${folder}/${id}-medium.webp`,
        processed.variants.medium,
        "image/webp",
      ),
    ]);
  } catch (err) {
    console.error("[save-image-upload]", err);
    return { ok: false, error: "storage" };
  }

  if (heicKey && heicKey !== originalKey) {
    void deleteObjects([{ url: heicUrl ?? "", key: heicKey }]).catch((err) =>
      console.warn("[save-image-upload] heic cleanup", err),
    );
  }

  const media = await prisma.mediaAsset.create({
    data: {
      url: originalUrl,
      storageKey: originalKey,
      fileName,
      mimeType: storeMime,
      byteSize: storeBytes.byteLength,
      width: processed.width,
      height: processed.height,
      thumbUrl: thumb.url,
      thumbKey: thumb.key,
      mediumUrl: medium.url,
      mediumKey: medium.key,
      altText: null,
    },
  });

  return { ok: true, mediaId: media.id, url: media.url };
}

export function imageUploadErrorMessage(error: ImageUploadError): string {
  switch (error) {
    case "missing":
      return "A profile image is required.";
    case "size":
      return `Image must be ${MAX_IMAGE_UPLOAD_BYTES / (1024 * 1024)} MB or smaller.`;
    case "type":
      return `Use JPEG, PNG, WebP, or HEIC (${ALLOWED_IMAGE_MIME.join(", ")}).`;
    case "invalid":
      return "That image file looks damaged and could not be read.";
    case "storage":
      return "File storage is not configured. Set STORAGE_PROVIDER=r2 with R2 credentials and STORAGE_PUBLIC_URL, then try again.";
    default:
      return "Could not upload the image.";
  }
}
