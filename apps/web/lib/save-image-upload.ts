import { randomUUID } from "node:crypto";
import { prisma } from "@repo/database";
import type { ClientObjectRef } from "./client-object-form";
import { sniffImageMime } from "./image-sniff";
import { processImage } from "./image-variants";
import {
  ALLOWED_IMAGE_MIME,
  isAllowedImageMime,
  MAX_IMAGE_UPLOAD_BYTES,
} from "./media-limits";
import { getObjectStorage, putObject } from "./storage";

export type ImageUploadError =
  | "missing"
  | "type"
  | "size"
  | "invalid"
  | "storage";

export type ImageUploadResult =
  | { ok: true; mediaId: string; url: string }
  | { ok: false; error: ImageUploadError };

export type ImageUploadSource = File | ClientObjectRef;

function extensionFor(mime: string): string {
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  return "jpg";
}

function isClientRef(value: ImageUploadSource): value is ClientObjectRef {
  return !(value instanceof File) && typeof value.url === "string";
}

async function loadBytes(
  source: ImageUploadSource,
): Promise<{
  bytes: Buffer;
  fileName: string;
  declaredType: string;
  size: number;
  originalUrl?: string;
  storageKey?: string;
}> {
  if (isClientRef(source)) {
    const key = source.key.replace(/^\//, "");
    const storage = getObjectStorage();
    let bytes: Buffer;
    if (storage.getObject) {
      bytes = await storage.getObject(key);
    } else {
      const res = await fetch(source.url);
      if (!res.ok) throw new Error(`object fetch ${res.status}`);
      bytes = Buffer.from(await res.arrayBuffer());
    }
    return {
      bytes,
      fileName: source.fileName,
      declaredType: source.contentType,
      size: source.size || bytes.byteLength,
      originalUrl: source.url || storage.publicUrl(key),
      storageKey: key,
    };
  }
  const bytes = Buffer.from(await source.arrayBuffer());
  return {
    bytes,
    fileName: source.name || "upload.jpg",
    declaredType: source.type,
    size: source.size,
  };
}

/**
 * Validates and stores an image plus thumb/medium WebP variants.
 * Accepts a multipart File (local) or a ClientObjectRef (presigned upload).
 */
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

  let loaded: Awaited<ReturnType<typeof loadBytes>>;
  try {
    loaded = await loadBytes(source);
  } catch (err) {
    console.error("[save-image-upload] load", err);
    return { ok: false, error: "storage" };
  }

  if (loaded.bytes.byteLength > MAX_IMAGE_UPLOAD_BYTES) {
    return { ok: false, error: "size" };
  }

  const mime = sniffImageMime(loaded.bytes, loaded.declaredType);
  if (!mime || !isAllowedImageMime(mime)) {
    return { ok: false, error: "type" };
  }

  const processed = await processImage(loaded.bytes);
  if (!processed) {
    return { ok: false, error: "invalid" };
  }

  const id = randomUUID();
  const ext = extensionFor(mime);
  const fileName = loaded.fileName || `upload.${ext}`;

  let originalUrl = loaded.originalUrl;
  let originalKey = loaded.storageKey;
  let thumb: Awaited<ReturnType<typeof putObject>>;
  let medium: Awaited<ReturnType<typeof putObject>>;

  try {
    if (!originalUrl || !originalKey) {
      const original = await putObject(
        `${folder}/${id}.${ext}`,
        loaded.bytes,
        mime,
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

  const media = await prisma.mediaAsset.create({
    data: {
      url: originalUrl,
      storageKey: originalKey,
      fileName,
      mimeType: mime,
      byteSize: loaded.bytes.byteLength,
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
      return `Use JPEG, PNG, or WebP only (${ALLOWED_IMAGE_MIME.join(", ")}).`;
    case "invalid":
      return "That image file looks damaged and could not be read.";
    case "storage":
      return "File storage is not configured. Set STORAGE_PROVIDER=r2 with R2 credentials and STORAGE_PUBLIC_URL, then try again.";
    default:
      return "Could not upload the image.";
  }
}
