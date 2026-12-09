import { del } from "@vercel/blob";
import { isLegacyBlobUrl } from "../config";

/** Best-effort delete for legacy Vercel Blob URLs still referenced in Neon. */
export async function deleteLegacyBlobUrls(urls: string[]): Promise<void> {
  const blobUrls = urls.filter(
    (u) => u.startsWith("http") && isLegacyBlobUrl(u),
  );
  if (blobUrls.length === 0) return;

  const token = process.env.BLOB_READ_WRITE_TOKEN || undefined;
  // Skip silently when Blob is no longer configured.
  if (!token && !process.env.BLOB_STORE_ID) return;

  await del(blobUrls, token ? { token } : {}).catch((err) => {
    console.error("[storage:vercel-blob] legacy delete failed", err);
  });
}
