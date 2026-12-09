import {
  isLegacyBlobUrl,
  isLocalUploadUrl,
  loadR2Config,
  resolveStorageProvider,
  r2CredentialsPresent,
} from "./config";
import { createLocalStorage } from "./providers/local";
import { createR2Storage } from "./providers/r2";
import { deleteLegacyBlobUrls } from "./providers/vercel-blob";
import type { ObjectStorage, StoredObject } from "./types";

export type { StoredObject, ObjectStorage } from "./types";
export {
  resolveStoredUrl,
  resolveMediaVariantUrl,
  type ResolvableMedia,
} from "./resolve-url";
export {
  resolveStorageProvider,
  storagePublicUrl,
  r2CredentialsPresent,
  isLegacyBlobUrl,
} from "./config";

let cached: ObjectStorage | null = null;

/** Active object storage provider (R2 or local). */
export function getObjectStorage(): ObjectStorage {
  if (cached) return cached;
  const provider = resolveStorageProvider();
  if (provider === "r2") {
    cached = createR2Storage(loadR2Config());
  } else {
    if (process.env.VERCEL && !r2CredentialsPresent()) {
      throw new Error(
        "Object storage is not configured. Set STORAGE_PROVIDER=r2 and R2_* + STORAGE_PUBLIC_URL on Vercel.",
      );
    }
    cached = createLocalStorage();
  }
  return cached;
}

/** True when browser→storage presigned uploads are available. */
export function clientUploadsEnabled(): boolean {
  return resolveStorageProvider() === "r2" && r2CredentialsPresent();
}

/** @deprecated Prefer clientUploadsEnabled(). */
export function clientBlobUploadsEnabled(): boolean {
  return clientUploadsEnabled();
}

export function storageDriver(): "r2" | "local" {
  return resolveStorageProvider();
}

/** Keys must be unique per upload (uuid-based) — objects are immutable once written. */
export async function putObject(
  key: string,
  bytes: Buffer,
  contentType: string,
): Promise<StoredObject> {
  return getObjectStorage().put({ key, body: bytes, contentType });
}

/**
 * Best-effort delete. Routes R2/local keys to the active provider;
 * legacy Vercel Blob URLs are deleted separately when Blob env is still set.
 */
export async function deleteObjects(objects: StoredObject[]): Promise<void> {
  if (objects.length === 0) return;

  const legacyUrls = objects
    .map((o) => o.url)
    .filter((u) => u.startsWith("http") && isLegacyBlobUrl(u));
  if (legacyUrls.length > 0) {
    await deleteLegacyBlobUrls(legacyUrls);
  }

  const storage = getObjectStorage();
  const keys = objects
    .filter((o) => !isLegacyBlobUrl(o.url))
    .map((o) => o.key)
    .filter(Boolean);

  // Local-only leftover URLs when provider is r2: still try local unlink via local adapter.
  if (storage.provider === "r2") {
    const localKeys = objects
      .filter((o) => isLocalUploadUrl(o.url))
      .map((o) => o.key);
    if (localKeys.length > 0) {
      await createLocalStorage().delete(localKeys);
    }
  }

  await storage.delete(keys);
}
