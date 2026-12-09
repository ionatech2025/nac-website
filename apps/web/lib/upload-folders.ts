/** Allowed pathname prefixes for admin client uploads. */
export const UPLOAD_FOLDERS = [
  "about",
  "albums",
  "articles",
  "articles-og",
  "documents",
  "events",
  "featured",
  "member-organisations",
  "opportunity-attachments",
  "partners",
  "programmes",
  "slideshow",
  "team",
  "videos",
  "youth-hubs",
  "youth-spaces",
] as const;

export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

export function isUploadFolder(value: string): value is UploadFolder {
  return (UPLOAD_FOLDERS as readonly string[]).includes(value);
}

/** @deprecated Use UPLOAD_FOLDERS / UploadFolder / isUploadFolder. */
export const BLOB_UPLOAD_FOLDERS = UPLOAD_FOLDERS;
/** @deprecated Use UploadFolder. */
export type BlobUploadFolder = UploadFolder;
/** @deprecated Use isUploadFolder. */
export const isBlobUploadFolder = isUploadFolder;
