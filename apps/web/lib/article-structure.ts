import { sanitizeRichText } from "./rich-text";

export type ArticleBlock =
  | { type: "heading"; text: string }
  | { type: "kicker"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "caption"; text: string }
  | { type: "list"; items: string[] };

export type StructuredArticle = {
  blocks: ArticleBlock[];
  caption: string | null;
  partners: string[];
  impact: string[];
};

const KICKER = /^[A-Z0-9][A-Z0-9 &/'’/-]{3,}$/;
const BULLET = /^\s*[-*•]\s+/;
const HEADING_MD = /^(#{2,3})\s+(.+)$/;

function decodeEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"');
}

function cleanLine(line: string): string {
  return decodeEntities(line).replace(/\s+/g, " ").trim();
}

function isKicker(line: string): boolean {
  return KICKER.test(line) && /[A-Z]{3,}/.test(line);
}

function isCaption(line: string): boolean {
  if (line.length < 28 || line.length > 160) return false;
  if ((line.match(/[.!?]/g) ?? []).length !== 1) return false;
  if (/^(The|A|An|After|Under|For|It|This|Pupils|HADE)\b/.test(line)) return false;
  return /\bat\b/i.test(line) || /^caption:\s*/i.test(line);
}

function splitLeadHeading(line: string): { heading: string; rest: string } | null {
  const match = line.match(/^([A-Z][^.!?]{8,52}\.)\s+([A-Z].+)$/);
  if (!match) return null;
  const heading = match[1]!.replace(/\.$/, "");
  if (heading.split(" ").length > 8) return null;
  return { heading, rest: match[2]! };
}

function isShortHeading(line: string): boolean {
  if (line.length > 56 || /[.!?]$/.test(line)) return false;
  const words = line.split(" ");
  return words.length >= 2 && words.length <= 8;
}

function sentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function impactFrom(blocks: ArticleBlock[]): string[] {
  const found: string[] = [];
  for (const block of blocks) {
    if (block.type !== "paragraph") continue;
    for (const sentence of sentences(block.text)) {
      if (found.length >= 3) return found;
      if (/\b\d+\b/.test(sentence) || /\b(installed|established|reached)\b/i.test(sentence)) {
        found.push(sentence);
      }
    }
  }
  return found.length >= 2 ? found : [];
}

/** Turns CMS article text into scannable blocks, captions, partners and impact. */
export function structureArticleBody(body: string): StructuredArticle {
  const lines = sanitizeRichText(body)
    .split("\n")
    .map(cleanLine)
    .filter(Boolean);

  const blocks: ArticleBlock[] = [];
  const partners: string[] = [];
  let caption: string | null = null;
  let readingPartners = false;

  for (const line of lines) {
    if (readingPartners) {
      partners.push(
        ...line
          .split(/\s*[•|]\s*/)
          .map((name) => name.trim())
          .filter(Boolean),
      );
      readingPartners = false;
      continue;
    }

    const md = line.match(HEADING_MD);
    if (md) {
      blocks.push({ type: "heading", text: md[2]! });
      continue;
    }
    if (BULLET.test(line)) {
      const item = line.replace(BULLET, "");
      const prev = blocks.at(-1);
      if (prev?.type === "list") prev.items.push(item);
      else blocks.push({ type: "list", items: [item] });
      continue;
    }
    if (isKicker(line)) {
      if (/^PROJECT PARTNERS$/i.test(line)) readingPartners = true;
      else blocks.push({ type: "kicker", text: line });
      continue;
    }

    const lead = splitLeadHeading(line);
    if (lead) {
      blocks.push({ type: "heading", text: lead.heading });
      blocks.push({ type: "paragraph", text: lead.rest });
      continue;
    }
    if (isShortHeading(line)) {
      blocks.push({ type: "heading", text: line });
      continue;
    }
    if (!caption && isCaption(line)) {
      caption = line.replace(/^caption:\s*/i, "");
      blocks.push({ type: "caption", text: caption });
      continue;
    }
    blocks.push({ type: "paragraph", text: line });
  }

  return { blocks, caption, partners, impact: impactFrom(blocks) };
}

export function articleReadMinutes(body: string): number {
  const words = sanitizeRichText(body).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function authorInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}
