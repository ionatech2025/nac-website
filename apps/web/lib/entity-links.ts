export type EntityLink = {
  phrase: string;
  href: string;
};

export type EntityLinkPart = {
  text: string;
  href?: string;
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function uniqueEntityLinks(links: EntityLink[]): EntityLink[] {
  const seen = new Map<string, string | null>();
  for (const link of links) {
    const phrase = link.phrase.replace(/\s+/g, " ").trim();
    if (phrase.length < 3) continue;
    const key = phrase.toLowerCase();
    const existing = seen.get(key);
    if (existing === undefined) seen.set(key, link.href);
    else if (existing !== link.href) seen.set(key, null);
  }

  return [...seen.entries()]
    .filter((entry): entry is [string, string] => Boolean(entry[1]))
    .map(([phrase, href]) => ({ phrase, href }))
    .sort((a, b) => b.phrase.length - a.phrase.length);
}

export function splitEntityLinks(
  text: string,
  links: EntityLink[],
  excludeHref?: string,
): EntityLinkPart[] {
  const usable = uniqueEntityLinks(links).filter(
    (link) => link.href !== excludeHref,
  );
  if (!text || usable.length === 0) return [{ text }];

  const pattern = new RegExp(
    `(?<![A-Za-z0-9])(${usable.map((link) => escapeRegExp(link.phrase)).join("|")})(?![A-Za-z0-9])`,
    "gi",
  );
  const hrefByPhrase = new Map(
    usable.map((link) => [link.phrase.toLowerCase(), link.href]),
  );

  const parts: EntityLinkPart[] = [];
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > last) parts.push({ text: text.slice(last, index) });
    const phrase = match[1] ?? match[0];
    parts.push({
      text: phrase,
      href: hrefByPhrase.get(phrase.toLowerCase()),
    });
    last = index + phrase.length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts.length > 0 ? parts : [{ text }];
}

export function programmeLinkPhrases(title: string): string[] {
  const phrases = [title];
  const stripped = title.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim();
  if (stripped && stripped !== title) phrases.push(stripped);
  const acronym = title.match(/\(([A-Z]{2,8})\)/)?.[1];
  if (acronym) phrases.push(acronym);
  return phrases;
}
