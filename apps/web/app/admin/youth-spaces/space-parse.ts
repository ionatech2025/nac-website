import { z } from "zod";
import { uploadSourceFromForm } from "../../../lib/client-blob-form";
import { parseOptionalHref } from "../../../lib/cms-link";
import { richText } from "../../../lib/rich-text";
import { slugify } from "../../../lib/slugify";
import type { ImageUploadSource } from "../../../lib/save-image-upload";

export const spaceFields = z.object({
  name: z.string().trim().min(1).max(160),
  slug: z.string().trim().min(1).max(80),
  hubId: z.uuid(),
  regionId: z.uuid(),
  location: z.string().trim().max(200).optional(),
  description: richText(5000),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  imageAlt: z.string().trim().max(300).optional(),
});

export type OrgRow = { name: string; websiteUrl: string; sortOrder: number };

export function text(formData: FormData, key: string): string | undefined {
  const value = String(formData.get(key) ?? "").trim();
  return value || undefined;
}

export function parseOrganisations(formData: FormData): OrgRow[] | null {
  const names = formData.getAll("orgName").map(String);
  const urls = formData.getAll("orgUrl").map(String);
  const rows: OrgRow[] = [];
  for (let i = 0; i < names.length; i += 1) {
    const name = names[i]?.trim() ?? "";
    if (!name) continue;
    const link = parseOptionalHref(urls[i] ?? "");
    if (!link.ok || !link.value || link.value.startsWith("/")) return null;
    rows.push({ name: name.slice(0, 200), websiteUrl: link.value, sortOrder: rows.length });
  }
  return rows;
}

export function parseSpace(formData: FormData) {
  const name = text(formData, "name") ?? "";
  const parsed = spaceFields.safeParse({
    name,
    slug: slugify(text(formData, "slug") ?? name),
    hubId: text(formData, "hubId"),
    regionId: text(formData, "regionId"),
    location: text(formData, "location"),
    description: text(formData, "description"),
    sortOrder: text(formData, "sortOrder") ?? "0",
    imageAlt: text(formData, "imageAlt"),
  });
  if (!parsed.success) return null;
  return {
    ...parsed.data,
    location: parsed.data.location ?? null,
    imageAlt: parsed.data.imageAlt ?? null,
  };
}

export function imageField(formData: FormData): ImageUploadSource | null {
  return uploadSourceFromForm(formData, "image");
}
