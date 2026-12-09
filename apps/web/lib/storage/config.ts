/** Server-only storage env. Never import from client components. */

export type StorageProviderId = "r2" | "local";

export type R2Config = {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  endpoint: string;
  region: string;
  publicUrl: string;
};

function trimSlash(value: string): string {
  return value.replace(/\/+$/, "");
}

export function storagePublicUrl(): string | undefined {
  const raw = process.env.STORAGE_PUBLIC_URL?.trim();
  return raw ? trimSlash(raw) : undefined;
}

export function r2CredentialsPresent(): boolean {
  return Boolean(
    process.env.R2_ACCESS_KEY_ID?.trim() &&
      process.env.R2_SECRET_ACCESS_KEY?.trim() &&
      process.env.R2_BUCKET_NAME?.trim() &&
      (process.env.R2_ENDPOINT?.trim() || process.env.R2_ACCOUNT_ID?.trim()) &&
      storagePublicUrl(),
  );
}

/** Explicit STORAGE_PROVIDER, else r2 when creds exist, else local. */
export function resolveStorageProvider(): StorageProviderId {
  const raw = process.env.STORAGE_PROVIDER?.trim().toLowerCase();
  if (raw === "r2" || raw === "local") return raw;
  if (r2CredentialsPresent()) return "r2";
  return "local";
}

export function loadR2Config(): R2Config {
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim() ?? "";
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim() ?? "";
  const bucketName = process.env.R2_BUCKET_NAME?.trim() ?? "";
  const accountId = process.env.R2_ACCOUNT_ID?.trim() ?? "";
  const publicUrl = storagePublicUrl() ?? "";
  const region = process.env.R2_REGION?.trim() || "auto";

  let endpoint = process.env.R2_ENDPOINT?.trim() ?? "";
  // Public *.r2.dev is delivery-only; S3 API host is *.r2.cloudflarestorage.com.
  if (!endpoint || endpoint.includes(".r2.dev")) {
    if (!accountId) {
      throw new Error(
        "R2_ENDPOINT must be https://<ACCOUNT_ID>.r2.cloudflarestorage.com (or set R2_ACCOUNT_ID).",
      );
    }
    endpoint = `https://${accountId}.r2.cloudflarestorage.com`;
  }
  endpoint = trimSlash(endpoint);

  if (
    !accessKeyId ||
    !secretAccessKey ||
    !bucketName ||
    !endpoint ||
    !publicUrl
  ) {
    throw new Error(
      "R2 storage is not configured. Set R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, R2_ENDPOINT (or R2_ACCOUNT_ID), and STORAGE_PUBLIC_URL.",
    );
  }

  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    bucketName,
    endpoint,
    region,
    publicUrl,
  };
}

export function joinPublicUrl(base: string, key: string): string {
  const cleanKey = key.replace(/^\/+/, "");
  return `${trimSlash(base)}/${cleanKey}`;
}

export function isLegacyBlobUrl(url: string): boolean {
  return (
    url.includes(".blob.vercel-storage.com") ||
    url.includes("blob.vercel-storage.com")
  );
}

export function isLocalUploadUrl(url: string): boolean {
  return url.startsWith("/uploads/");
}
