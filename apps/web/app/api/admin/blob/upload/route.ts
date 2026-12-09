import { NextResponse } from "next/server";

/**
 * Legacy Vercel Blob client-upload endpoint.
 * Admin uploads now use `/api/admin/storage/upload-url` (presigned R2 PUT).
 */
export async function POST(): Promise<NextResponse> {
  return NextResponse.json(
    {
      error:
        "Vercel Blob client uploads are retired. Use /api/admin/storage/upload-url.",
    },
    { status: 410 },
  );
}
