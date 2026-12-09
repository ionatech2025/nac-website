/**
 * Site-wide security headers (AD-B9-03 / B9-06). Imported by next.config.js.
 *
 * The CSP allows 'unsafe-inline' scripts because Next.js injects inline
 * hydration scripts; moving to nonces would force every page to render
 * dynamically. Everything else is locked to our own origin plus the few
 * hosts we actually use (object storage, legacy Vercel Blob, YouTube/Vimeo,
 * Google Maps).
 */
const isDev = process.env.NODE_ENV !== "production";

const BLOB = "https://*.public.blob.vercel-storage.com";

function originOf(raw) {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  try {
    return new URL(trimmed).origin;
  } catch {
    return null;
  }
}

function r2UploadOrigin() {
  const endpoint = process.env.R2_ENDPOINT?.trim();
  if (endpoint && !endpoint.includes(".r2.dev")) {
    return originOf(endpoint);
  }
  const accountId = process.env.R2_ACCOUNT_ID?.trim();
  return accountId ? `https://${accountId}.r2.cloudflarestorage.com` : null;
}

const storagePublicOrigin = originOf(process.env.STORAGE_PUBLIC_URL);
const uploadOrigin = r2UploadOrigin();

const mediaHosts = [BLOB, storagePublicOrigin].filter(Boolean).join(" ");
const connectHosts = ["'self'", uploadOrigin, isDev ? "ws: wss:" : null]
  .filter(Boolean)
  .join(" ");

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${mediaHosts} https://i.ytimg.com https://img.youtube.com https://i.vimeocdn.com`,
  "font-src 'self' data:",
  `media-src 'self' ${mediaHosts}`,
  `connect-src ${connectHosts}`,
  "frame-src https://www.youtube-nocookie.com https://www.youtube.com https://player.vimeo.com https://www.google.com https://maps.google.com",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

export const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  // HSTS only in production: on localhost it would pin the browser to https.
  ...(isDev
    ? []
    : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]),
];
