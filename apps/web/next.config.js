import { LEGACY_REDIRECTS } from "./lib/legacy-redirects.js";
import { SECURITY_HEADERS } from "./security-headers.js";

/** Privacy headers for anonymous complaint pages and API (E13-04). */
const COMPLAINT_HEADERS = [
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
  { key: "Cache-Control", value: "no-store" },
];

/**
 * Exact Vercel Blob store host for next/image.
 * Prefer BLOB_STORE_ID (injected when Blob is connected on Vercel).
 * Else parse BLOB_READ_WRITE_TOKEN (`vercel_blob_rw_<STORE>_…`).
 * Do not use `*.public.blob…` — pin the store hostname.
 */
function blobStoreHostname() {
  const fromEnv = process.env.BLOB_STORE_ID?.trim();
  const fromToken = process.env.BLOB_READ_WRITE_TOKEN?.match(
    /^vercel_blob_rw_([A-Za-z0-9]+)_/,
  )?.[1];
  const storeId = (fromEnv || fromToken || "").toLowerCase();
  return storeId ? `${storeId}.public.blob.vercel-storage.com` : null;
}

/** Production store hostname (public; not a secret). Kept so builds without env still optimize. */
const KNOWN_BLOB_HOST = "zigpe2yytjh8hrnm.public.blob.vercel-storage.com";

const blobHosts = new Set(
  [KNOWN_BLOB_HOST, blobStoreHostname()].filter(Boolean),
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
      ...[...blobHosts].map((hostname) => ({
        protocol: "https",
        hostname,
        pathname: "/**",
      })),
    ],
  },
  // bodySizeLimit stays under experimental even though Server Actions are stable (Next 16).
  experimental: {
    serverActions: {
      bodySizeLimit: "3mb", // ≥ MAX_UPLOAD_BYTES (2.5 MB) + multipart overhead (ISSUE-003)
    },
  },
  async redirects() {
    return LEGACY_REDIRECTS;
  },
  async headers() {
    // Later rules win for the same header, so the stricter complaint
    // Referrer-Policy overrides the site-wide one.
    return [
      { source: "/:path*", headers: SECURITY_HEADERS },
      { source: "/:path(.*complaint.*)", headers: COMPLAINT_HEADERS },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/login", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
