/** Empty, site-relative (`/…`), or http(s) absolute URL. */
export function parseOptionalHref(
  raw: string,
): { ok: true; value: string | null } | { ok: false } {
  const value = raw.trim();
  if (!value) return { ok: true, value: null };
  if (value.startsWith("/") && !value.startsWith("//")) {
    return { ok: true, value: value.slice(0, 500) };
  }
  try {
    const url = new URL(value);
    if (url.protocol === "http:" || url.protocol === "https:") {
      return { ok: true, value: url.toString().slice(0, 500) };
    }
  } catch {
    /* fall through */
  }
  return { ok: false };
}

/** Empty, http(s) URL, or a social handle such as @nacuganda. */
export function parseOptionalSocial(
  raw: string,
): { ok: true; value: string | null } | { ok: false } {
  const value = raw.trim();
  if (!value) return { ok: true, value: null };
  const href = parseOptionalHref(value);
  if (href.ok && href.value && !href.value.startsWith("/")) {
    return href;
  }
  if (/^@?[A-Za-z0-9._-]{2,80}$/.test(value)) {
    const handle = value.startsWith("@") ? value : `@${value}`;
    return { ok: true, value: handle };
  }
  return { ok: false };
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
