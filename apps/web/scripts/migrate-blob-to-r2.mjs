/**
 * One-off: copy MediaAsset objects from Vercel Blob URLs into R2 and rewrite
 * Neon url/key fields. Does NOT delete Blob objects.
 *
 * Usage (from repo root):
 *   dotenv -e .env -- node apps/web/scripts/migrate-blob-to-r2.mjs [--dry-run]
 *
 * Requires: DATABASE_URL, R2_*, STORAGE_PUBLIC_URL
 */
import { PrismaClient } from "@prisma/client";
import {
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

const dryRun = process.argv.includes("--dry-run");

function trimSlash(value) {
  return value.replace(/\/+$/, "");
}

function isBlobUrl(url) {
  return (
    typeof url === "string" &&
    (url.includes(".blob.vercel-storage.com") ||
      url.includes("blob.vercel-storage.com"))
  );
}

function loadR2() {
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  const bucket = process.env.R2_BUCKET_NAME?.trim();
  const accountId = process.env.R2_ACCOUNT_ID?.trim() ?? "";
  const publicUrl = process.env.STORAGE_PUBLIC_URL?.trim();
  let endpoint = process.env.R2_ENDPOINT?.trim() ?? "";
  if (!endpoint && accountId) {
    endpoint = `https://${accountId}.r2.cloudflarestorage.com`;
  }
  const region = process.env.R2_REGION?.trim() || "auto";
  if (!accessKeyId || !secretAccessKey || !bucket || !endpoint || !publicUrl) {
    throw new Error("Missing R2_* or STORAGE_PUBLIC_URL");
  }
  if (endpoint.includes(".r2.dev")) {
    throw new Error("R2_ENDPOINT must be the S3 API host, not *.r2.dev");
  }
  return {
    bucket,
    publicUrl: trimSlash(publicUrl),
    client: new S3Client({
      region,
      endpoint: trimSlash(endpoint),
      credentials: { accessKeyId, secretAccessKey },
      forcePathStyle: true,
    }),
  };
}

async function copyObject(r2, key, sourceUrl, contentType) {
  const res = await fetch(sourceUrl);
  if (!res.ok) throw new Error(`fetch ${sourceUrl} → ${res.status}`);
  const bytes = Buffer.from(await res.arrayBuffer());
  if (!dryRun) {
    await r2.client.send(
      new PutObjectCommand({
        Bucket: r2.bucket,
        Key: key,
        Body: bytes,
        ContentType: contentType || res.headers.get("content-type") || "application/octet-stream",
      }),
    );
  }
  return `${r2.publicUrl}/${key.replace(/^\/+/, "")}`;
}

async function main() {
  const r2 = loadR2();
  const prisma = new PrismaClient();
  const rows = await prisma.mediaAsset.findMany({
    select: {
      id: true,
      url: true,
      storageKey: true,
      mimeType: true,
      thumbUrl: true,
      thumbKey: true,
      mediumUrl: true,
      mediumKey: true,
    },
  });

  let copied = 0;
  let skipped = 0;
  let failed = 0;

  for (const row of rows) {
    const updates = {};
    try {
      if (isBlobUrl(row.url)) {
        const key = row.storageKey || `migrated/${row.id}`;
        updates.url = await copyObject(r2, key, row.url, row.mimeType);
        updates.storageKey = key;
        copied += 1;
      } else {
        skipped += 1;
      }

      if (row.thumbUrl && isBlobUrl(row.thumbUrl)) {
        const key = row.thumbKey || `migrated/${row.id}-thumb.webp`;
        updates.thumbUrl = await copyObject(r2, key, row.thumbUrl, "image/webp");
        updates.thumbKey = key;
        copied += 1;
      }
      if (row.mediumUrl && isBlobUrl(row.mediumUrl)) {
        const key = row.mediumKey || `migrated/${row.id}-medium.webp`;
        updates.mediumUrl = await copyObject(
          r2,
          key,
          row.mediumUrl,
          "image/webp",
        );
        updates.mediumKey = key;
        copied += 1;
      }

      if (Object.keys(updates).length > 0 && !dryRun) {
        await prisma.mediaAsset.update({ where: { id: row.id }, data: updates });
      } else if (Object.keys(updates).length > 0 && dryRun) {
        console.log(`[dry-run] ${row.id}`, updates);
      }
    } catch (err) {
      failed += 1;
      console.error(`[fail] ${row.id}`, err.message || err);
    }
  }

  console.log(
    JSON.stringify({ dryRun, assets: rows.length, copied, skipped, failed }),
  );
  await prisma.$disconnect();
  if (failed > 0) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
