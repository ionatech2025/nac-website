# B7 — Media and file uploads

## AD-B7-01 PDF upload with 5 MB cap

| | |
| --- | --- |
| **Priority** | P1 |
| **Requirements** | B7-01, E11-04 |

**As the** Site Admin,  
**I want** PDF uploads rejected above 5 MB on client and server with a clear message,  
**so that** documents stay usable without hitting Vercel’s request body limit.

### Acceptance criteria

- [x] Client and server both enforce max **5 MB** for PDFs. *(`MAX_PDF_UPLOAD_BYTES` + `savePdfUpload`)*
- [x] Clear error when limit exceeded. *(redirect `?error=pdf-size`)*
- [x] Prefer direct-to-storage upload if body size risk remains. *(browser → presigned PUT via `/api/admin/storage/upload-url` + `FileDrop`; multipart Server Action fallback for `STORAGE_PROVIDER=local`)*

---

## AD-B7-02 Image uploads and validation

| | |
| --- | --- |
| **Priority** | P1 |
| **Requirements** | B7-02, B7-03 |
| **Note** | Images **10 MB**, PDFs **5 MB**. Presigned client uploads bypass the 4.5 MB function body limit.

**As the** Site Admin,  
**I want** to upload JPEG/PNG/WebP/HEIC images with type validation, a 10 MB cap, and card/gallery variants,  
**so that** galleries stay sharp without crushing the original.

### Acceptance criteria

- [x] Allowed image types only; validate by content, not extension alone. *(`image-sniff.ts` + `save-image-upload.ts`; HEIC/HEIF from iPhone Photos)*
- [x] Large images get thumb/medium WebP variants; JPEG/PNG/WebP originals are kept as the master; **HEIC is re-encoded to JPEG** so browsers can display it.
- [x] Enforce max **10 MB** for images. *(`MAX_IMAGE_UPLOAD_BYTES`)*
- [x] Public pages use **medium** (≈1920px WebP) for grids/cards so phones are not overloaded; hero slideshow may still use original.

---

## AD-B7-03 Object storage and stable URLs

| | |
| --- | --- |
| **Priority** | P1 / P2 |
| **Requirements** | B7-04, B7-05, B7-06 |

**As the** Site Admin,  
**I want** files stored in object storage with metadata in the database, stable public URLs when replacing documents, and thumbnails for cards/galleries,  
**so that** media is durable and pages stay fast.

### Acceptance criteria

- [x] Provider-agnostic storage facade in `apps/web/lib/storage/` (`ObjectStorage` + `STORAGE_PROVIDER=r2|local`).
- [x] Cloudflare R2 via S3 API; public delivery from `STORAGE_PUBLIC_URL` (dev `*.r2.dev`, later `media.nacuganda.org`).
- [x] Admin uploads use **presigned PUT** when R2 is configured; Server Action creates `MediaAsset` (+ image variants).
- [x] Replacing a document keeps the public URL working. *(`/downloads/<documentId>` redirects via `resolveMediaUrl`)*
- [x] Thumbnails/variants for gallery and cards. *(`mediaVariantUrl` rebuilds R2 URLs from keys + `STORAGE_PUBLIC_URL`)*
- [x] Legacy Vercel Blob URLs in Neon keep working until copied; optional script `apps/web/scripts/migrate-blob-to-r2.mjs`.

### Implementation notes

- Unused media cleanup: immediate on replace/remove + daily cron (`/api/cron/media-cleanup`).
- Deletion re-checks every `MediaAsset` relation first.
- Hobby/R2: originals + two variants per image when variants are server-written.
- Migrate existing Blob objects: `dotenv -e .env -- node apps/web/scripts/migrate-blob-to-r2.mjs [--dry-run]` then, after verification, disconnect/delete the Vercel Blob store manually.
