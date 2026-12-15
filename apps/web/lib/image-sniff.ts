import { isAllowedImageMime, isHeicMime } from "./media-limits";

const HEIC_BRANDS = new Set([
  "heic",
  "heif",
  "mif1",
  "msf1",
  "heix",
  "hevc",
  "hevx",
]);

/** Detect JPEG/PNG/WebP/HEIC from magic bytes; fall back to a declared allowed MIME. */
export function sniffImageMime(
  bytes: Uint8Array,
  declared: string,
): string | null {
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "image/png";
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  // ISO BMFF: ....ftypXXXX — HEIC/HEIF brands (iPhone Photos).
  if (
    bytes.length >= 12 &&
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  ) {
    const brand = String.fromCharCode(
      bytes[8]!,
      bytes[9]!,
      bytes[10]!,
      bytes[11]!,
    );
    if (HEIC_BRANDS.has(brand)) {
      return isHeicMime(declared) ? declared : "image/heic";
    }
  }
  return isAllowedImageMime(declared) ? declared : null;
}
