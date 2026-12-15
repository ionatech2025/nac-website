import type { ClientObjectRef } from "./client-object-form";
import { getObjectStorage } from "./storage";

export type ImageUploadSource = File | ClientObjectRef;

export type LoadedImageBytes = {
  bytes: Buffer;
  fileName: string;
  declaredType: string;
  size: number;
  originalUrl?: string;
  storageKey?: string;
};

function isClientRef(value: ImageUploadSource): value is ClientObjectRef {
  return !(value instanceof File) && typeof value.url === "string";
}

export async function loadImageBytes(
  source: ImageUploadSource,
): Promise<LoadedImageBytes> {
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
