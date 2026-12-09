import { LEGACY_REDIRECTS } from "./lib/legacy-redirects.js";
import { SECURITY_HEADERS } from "./security-headers.js";

/** Privacy headers for anonymous complaint pages and API (E13-04). */
const COMPLAINT_HEADERS = [
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
  { key: "Cache-Control", value: "no-store" },
];

/**
 * Exact Vercel Blob store host for next/image (legacy assets still in Neon).
 * Prefer BLOB_STORE_ID; else parse BLOB_READ_WRITE_TOKEN.
 */
function blobStoreHostname() {
  const fromEnv = process.env.BLOB_STORE_ID?.trim();
  const fromToken = process.env.BLOB_READ_WRITE_TOKEN?.match(
    /^vercel_blob_rw_([A-Za-z0-9]+)_/,
  )?.[1];
  const storeId = (fromEnv || fromToken || "").toLowerCase();
  return storeId ? `${storeId}.public.blob.vercel-storage.com` : null;
}

function storagePublicHostname() {
  const raw = process.env.STORAGE_PUBLIC_URL?.trim();
  if (!raw) return null;
  try {
    return new URL(raw).hostname;
  } catch {
    return null;
  }
}

/** Production Blob hostname kept so builds without env still allow legacy images. */
const KNOWN_BLOB_HOST = "zigpe2yytjh8hrnm.public.blob.vercel-storage.com";

const remoteHosts = new Set(
  [KNOWN_BLOB_HOST, blobStoreHostname(), storagePublicHostname()].filter(
    Boolean,
  ),
);

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@repo/database", "@repo/ui"],
  poweredByHeader: false,
  images: {
    // /_next/image currently 404s on this Vercel Services deploy (even for
    // /brand/nac-logo.png). Serve src URLs directly until the optimizer route works.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "nacuganda.org",
        pathname: "/sites/default/files/**",
      },
      ...[...remoteHosts].map((hostname) => ({
        protocol: "https",
        hostname,
        pathname: "/**",
      })),
    ],
  },
  experimental: {
    serverActions: {
      // Fallback for local multipart when presigned R2 upload is unavailable.
      bodySizeLimit: "3mb",
    },
  },
  async redirects() {
    return LEGACY_REDIRECTS;
  },
  async headers() {
    return [
      { source: "/:path*", headers: SECURITY_HEADERS },
      { source: "/:path(.*complaint.*)", headers: COMPLAINT_HEADERS },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/login", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
