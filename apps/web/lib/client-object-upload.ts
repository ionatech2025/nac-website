"use client";

import type { ClientObjectRef } from "./client-object-form";
import type { UploadFolder } from "./upload-folders";
import { maxUploadBytesFor, resolveImageContentType } from "./media-limits";

const PRESIGN_URL = "/api/admin/storage/upload-url";

type PresignResponse = {
  key: string;
  uploadUrl: string;
  publicUrl: string;
  headers: Record<string, string>;
  error?: string;
};

/** Browser → object storage via server-issued presigned PUT. */
export async function uploadFileViaStorage(
  file: File,
  folder: UploadFolder,
  kind: "image" | "pdf",
): Promise<ClientObjectRef> {
  if (file.size > maxUploadBytesFor(kind)) {
    throw new Error(
      `${kind === "pdf" ? "PDF" : "Image"} must be ${maxUploadBytesFor(kind) / (1024 * 1024)} MB or smaller.`,
    );
  }

  const contentType =
    kind === "pdf"
      ? file.type || "application/pdf"
      : resolveImageContentType(file);

  const presignRes = await fetch(PRESIGN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      folder,
      kind,
      contentType,
      size: file.size,
      fileName: file.name,
    }),
  });

  const payload = (await presignRes.json()) as PresignResponse;
  if (!presignRes.ok) {
    throw new Error(payload.error || "Could not start upload.");
  }

  const putRes = await fetch(payload.uploadUrl, {
    method: "PUT",
    headers: payload.headers,
    body: file,
  });
  if (!putRes.ok) {
    throw new Error(`Upload failed (${putRes.status}).`);
  }

  return {
    url: payload.publicUrl,
    key: payload.key,
    contentType,
    size: file.size,
    fileName: file.name,
  };
}

/** @deprecated Use uploadFileViaStorage. */
export const uploadFileViaBlob = uploadFileViaStorage;
