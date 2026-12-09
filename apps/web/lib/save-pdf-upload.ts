import { randomUUID } from "node:crypto";
import { prisma } from "@repo/database";
import type { ClientObjectRef } from "./client-object-form";
import { MAX_PDF_UPLOAD_BYTES } from "./media-limits";
import { getObjectStorage, putObject } from "./storage";

export type PdfUploadError = "missing" | "type" | "size" | "storage";

export type PdfUploadResult =
  | { ok: true; mediaId: string; url: string; byteSize: number }
  | { ok: false; error: PdfUploadError };

export type PdfUploadSource = File | ClientObjectRef;

function isClientRef(value: PdfUploadSource): value is ClientObjectRef {
  return !(value instanceof File) && typeof value.url === "string";
}

function isPdfMagic(bytes: Buffer): boolean {
  return (
    bytes.length >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  );
}

async function loadPdf(
  source: PdfUploadSource,
): Promise<{
  bytes: Buffer;
  fileName: string;
  declaredOk: boolean;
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
    const declaredOk =
      source.contentType === "application/pdf" ||
      source.fileName.toLowerCase().endsWith(".pdf");
    return {
      bytes,
      fileName: source.fileName || "document.pdf",
      declaredOk,
      size: source.size || bytes.byteLength,
      originalUrl: source.url || storage.publicUrl(key),
      storageKey: key,
    };
  }
  const bytes = Buffer.from(await source.arrayBuffer());
  const declaredOk =
    source.type === "application/pdf" ||
    source.name.toLowerCase().endsWith(".pdf");
  return {
    bytes,
    fileName: source.name || "document.pdf",
    declaredOk,
    size: source.size,
  };
}

/** Validates and stores a PDF; accepts File or client object ref. */
export async function savePdfUpload(
  source: PdfUploadSource | null,
  folder = "documents",
): Promise<PdfUploadResult> {
  if (!source || (source instanceof File && source.size === 0)) {
    return { ok: false, error: "missing" };
  }

  const reportedSize = source instanceof File ? source.size : source.size || 0;
  if (reportedSize > MAX_PDF_UPLOAD_BYTES) {
    return { ok: false, error: "size" };
  }

  let loaded: Awaited<ReturnType<typeof loadPdf>>;
  try {
    loaded = await loadPdf(source);
  } catch (err) {
    console.error("[save-pdf-upload] load", err);
    return { ok: false, error: "storage" };
  }

  if (loaded.bytes.byteLength > MAX_PDF_UPLOAD_BYTES) {
    return { ok: false, error: "size" };
  }
  if (!isPdfMagic(loaded.bytes) || !loaded.declaredOk) {
    return { ok: false, error: "type" };
  }

  const id = randomUUID();
  const fileName = loaded.fileName || `document-${id}.pdf`;

  let url = loaded.originalUrl;
  let key = loaded.storageKey;
  if (!url || !key) {
    try {
      const stored = await putObject(
        `${folder}/${id}.pdf`,
        loaded.bytes,
        "application/pdf",
      );
      url = stored.url;
      key = stored.key;
    } catch (err) {
      console.error("[save-pdf-upload]", err);
      return { ok: false, error: "storage" };
    }
  }

  const media = await prisma.mediaAsset.create({
    data: {
      url,
      storageKey: key,
      fileName,
      mimeType: "application/pdf",
      byteSize: loaded.bytes.byteLength,
    },
  });

  return {
    ok: true,
    mediaId: media.id,
    url: media.url,
    byteSize: media.byteSize,
  };
}

export function pdfUploadErrorMessage(error: PdfUploadError): string {
  switch (error) {
    case "missing":
      return "A PDF file is required.";
    case "size":
      return `PDF must be ${MAX_PDF_UPLOAD_BYTES / (1024 * 1024)} MB or smaller.`;
    case "type":
      return "Only PDF files are allowed.";
    case "storage":
      return "File storage is not configured. Set STORAGE_PROVIDER=r2 with R2 credentials and STORAGE_PUBLIC_URL, then try again.";
    default:
      return "Could not upload the PDF.";
  }
}
