"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma, youthSpaceSlug } from "@repo/database";
import { assertAdminSession } from "../../../lib/require-admin";
import { parseVideoUrl } from "../../../lib/video-provider";

const BASE = "/admin/youth-spaces/regions";

const regionFields = z.object({
  name: z.string().trim().min(1).max(80),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  summary: z.string().trim().max(2000).optional().or(z.literal("")),
  videoUrl: z.string().trim().max(500).optional().or(z.literal("")),
});

function parse(formData: FormData) {
  return regionFields.safeParse({
    name: String(formData.get("name") ?? ""),
    sortOrder: String(formData.get("sortOrder") ?? "") || "0",
    summary: String(formData.get("summary") ?? ""),
    videoUrl: String(formData.get("videoUrl") ?? ""),
  });
}

function refresh(slug?: string) {
  revalidatePath(BASE);
  revalidatePath("/admin/youth-spaces");
  revalidatePath("/youth-spaces");
  revalidatePath("/youth-hubs");
  if (slug) revalidatePath(`/youth-hubs/${slug}`);
}

function isUniqueViolation(err: unknown): boolean {
  return (err as { code?: string }).code === "P2002";
}

type VideoResult =
  | { ok: true; url: string | null }
  | { ok: false };

function normalizeVideo(raw: string | undefined): VideoResult {
  const value = raw?.trim() ?? "";
  if (!value) return { ok: true, url: null };
  const parsed = parseVideoUrl(value);
  if (!parsed.ok) return { ok: false };
  return { ok: true, url: parsed.url };
}

export async function createRegion(formData: FormData) {
  await assertAdminSession();
  const parsed = parse(formData);
  if (!parsed.success) redirect(`${BASE}?error=validation`);
  const video = normalizeVideo(parsed.data.videoUrl);
  if (!video.ok) redirect(`${BASE}?error=video`);
  const slug = youthSpaceSlug(parsed.data.name);
  try {
    await prisma.youthRegion.create({
      data: {
        name: parsed.data.name,
        slug,
        sortOrder: parsed.data.sortOrder,
        summary: parsed.data.summary?.trim() || null,
        videoUrl: video.url,
      },
    });
  } catch (err) {
    if (isUniqueViolation(err)) redirect(`${BASE}?error=duplicate`);
    throw err;
  }
  refresh(slug);
  redirect(`${BASE}?done=created`);
}

export async function updateRegion(id: string, formData: FormData) {
  await assertAdminSession();
  const parsed = parse(formData);
  if (!parsed.success) redirect(`${BASE}?error=validation`);
  const video = normalizeVideo(parsed.data.videoUrl);
  if (!video.ok) redirect(`${BASE}?error=video`);
  const slug = youthSpaceSlug(parsed.data.name);
  try {
    await prisma.youthRegion.update({
      where: { id },
      data: {
        name: parsed.data.name,
        slug,
        sortOrder: parsed.data.sortOrder,
        summary: parsed.data.summary?.trim() || null,
        videoUrl: video.url,
      },
    });
  } catch (err) {
    if (isUniqueViolation(err)) redirect(`${BASE}?error=duplicate`);
    throw err;
  }
  refresh(slug);
  redirect(`${BASE}?done=saved`);
}

/** Only empty regions can go — spaces must be moved to another region first. */
export async function deleteRegion(id: string) {
  await assertAdminSession();
  const spaces = await prisma.youthSpace.count({ where: { regionId: id } });
  if (spaces > 0) redirect(`${BASE}?error=not-empty`);
  await prisma.youthRegion.delete({ where: { id } });
  refresh();
  redirect(`${BASE}?done=deleted`);
}
