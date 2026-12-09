import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import {
  ALLOWED_IMAGE_MIME,
  ALLOWED_PDF_MIME,
  maxUploadBytesFor,
} from "../../../../../lib/media-limits";
import { assertAdminSession } from "../../../../../lib/require-admin";
import {
  clientUploadsEnabled,
  getObjectStorage,
} from "../../../../../lib/storage";
import { isUploadFolder } from "../../../../../lib/upload-folders";

export const runtime = "nodejs";

type Body = {
  folder?: string;
  kind?: "image" | "pdf";
  contentType?: string;
  size?: number;
  fileName?: string;
};

function safeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]+/g, "-").slice(0, 80) || "upload";
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    await assertAdminSession();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!clientUploadsEnabled()) {
    return NextResponse.json(
      {
        error:
          "Presigned uploads need STORAGE_PROVIDER=r2 and R2 credentials + STORAGE_PUBLIC_URL.",
      },
      { status: 503 },
    );
  }

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const kind = body.kind === "pdf" ? "pdf" : "image";
  const folder = body.folder?.trim() ?? "";
  if (!isUploadFolder(folder)) {
    return NextResponse.json(
      { error: "Upload folder is not allowed." },
      { status: 400 },
    );
  }

  const contentType = body.contentType?.trim() || "";
  const allowed = kind === "pdf" ? ALLOWED_PDF_MIME : ALLOWED_IMAGE_MIME;
  if (!(allowed as readonly string[]).includes(contentType)) {
    return NextResponse.json(
      { error: "File type is not allowed." },
      { status: 400 },
    );
  }

  const size = typeof body.size === "number" ? body.size : 0;
  if (size <= 0 || size > maxUploadBytesFor(kind)) {
    return NextResponse.json(
      {
        error: `File must be ${maxUploadBytesFor(kind) / (1024 * 1024)} MB or smaller.`,
      },
      { status: 400 },
    );
  }

  const fileName = safeFileName(body.fileName || "upload");
  const key = `${folder}/${randomUUID()}-${fileName}`.slice(0, 180);

  try {
    const storage = getObjectStorage();
    const result = await storage.createUploadUrl({
      key,
      contentType,
      maxBytes: size,
      expiresInSeconds: 600,
    });
    return NextResponse.json(result);
  } catch (err) {
    console.error("[storage/upload-url]", err);
    return NextResponse.json(
      { error: (err as Error).message || "Could not create upload URL." },
      { status: 500 },
    );
  }
}
