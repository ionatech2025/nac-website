"use server";

import { revalidatePath } from "next/cache";
import { revalidateSite } from "../../../lib/revalidate-site";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@repo/database";
import type { ContentStatusValue } from "../../../lib/content-status";
import { optionalRichText } from "../../../lib/rich-text";
import { assertAdminSession } from "../../../lib/require-admin";
import { uploadSourceFromForm } from "../../../lib/client-blob-form";
import { saveImageUpload } from "../../../lib/save-image-upload";
import { parseVideoUrl } from "../../../lib/video-provider";

const fields = z.object({
  title: z.string().trim().min(1).max(200),
  description: optionalRichText(5000),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  hubId: z.uuid().optional(),
  isNewsic: z.boolean(),
});

function s(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "");
}

async function hubSlug(hubId: string | null | undefined): Promise<string | null> {
  if (!hubId) return null;
  const hub = await prisma.youthHub.findUnique({
    where: { id: hubId },
    select: { slug: true },
  });
  return hub?.slug ?? null;
}

async function revalidateVideo(
  id?: string,
  hubSlugNow?: string | null,
  previousHubSlug?: string | null,
) {
  revalidatePath("/admin/videos");
  if (id) revalidatePath(`/admin/videos/${id}`);
  revalidatePath("/galleries/videos");
  revalidatePath("/galleries/newsic");
  revalidateSite();
  if (hubSlugNow) revalidatePath(`/youth-spaces/${hubSlugNow}`);
  if (previousHubSlug && previousHubSlug !== hubSlugNow) {
    revalidatePath(`/youth-spaces/${previousHubSlug}`);
  }
}

function parseFields(formData: FormData, errorPath: string) {
  const hubRaw = s(formData, "hubId");
  const parsed = fields.safeParse({
    title: s(formData, "title"),
    description: s(formData, "description") || undefined,
    sortOrder: s(formData, "sortOrder") || "0",
    hubId: hubRaw || undefined,
    isNewsic: s(formData, "isNewsic") === "on",
  });
  const video = parseVideoUrl(s(formData, "url"));
  if (!parsed.success) redirect(`${errorPath}?error=validation`);
  if (!video.ok) redirect(`${errorPath}?error=url-${video.error}`);
  if (parsed.data.isNewsic && video.provider !== "YOUTUBE") {
    redirect(`${errorPath}?error=newsic`);
  }
  return {
    ...parsed.data,
    hubId: parsed.data.hubId ?? null,
    provider: video.provider,
    url: video.url,
  };
}

export async function createVideo(formData: FormData) {
  await assertAdminSession();
  const data = parseFields(formData, "/admin/videos/new");

  if (data.hubId) {
    const hub = await prisma.youthHub.findUnique({
      where: { id: data.hubId },
      select: { id: true },
    });
    if (!hub) redirect("/admin/videos/new?error=hub");
  }

  let thumbnailMediaId: string | null = null;
  const source = uploadSourceFromForm(formData, "thumbnail");
  if (source) {
    const upload = await saveImageUpload(source, "videos");
    if (!upload.ok) redirect(`/admin/videos/new?error=image-${upload.error}`);
    thumbnailMediaId = upload.mediaId;
  }

  const row = await prisma.videoLink.create({
    data: {
      title: data.title,
      description: data.description || null,
      provider: data.provider,
      url: data.url,
      sortOrder: data.sortOrder,
      hubId: data.hubId,
      isNewsic: data.isNewsic,
      thumbnailMediaId,
      status: "DRAFT",
    },
  });

  await revalidateVideo(undefined, await hubSlug(data.hubId));
  redirect(`/admin/videos/${row.id}`);
}

export async function updateVideo(id: string, formData: FormData) {
  await assertAdminSession();
  const data = parseFields(formData, `/admin/videos/${id}`);

  const before = await prisma.videoLink.findUnique({
    where: { id },
    select: { hubId: true, hub: { select: { slug: true } } },
  });
  if (!before) redirect("/admin/videos");

  if (data.hubId) {
    const hub = await prisma.youthHub.findUnique({
      where: { id: data.hubId },
      select: { id: true },
    });
    if (!hub) redirect(`/admin/videos/${id}?error=hub`);
  }

  const update: {
    title: string;
    description: string | null;
    provider: "YOUTUBE" | "VIMEO";
    url: string;
    sortOrder: number;
    hubId: string | null;
    isNewsic: boolean;
    thumbnailMediaId?: string;
  } = {
    title: data.title,
    description: data.description || null,
    provider: data.provider,
    url: data.url,
    sortOrder: data.sortOrder,
    hubId: data.hubId,
    isNewsic: data.isNewsic,
  };

  const source = uploadSourceFromForm(formData, "thumbnail");
  if (source) {
    const upload = await saveImageUpload(source, "videos");
    if (!upload.ok) redirect(`/admin/videos/${id}?error=image-${upload.error}`);
    update.thumbnailMediaId = upload.mediaId;
  }

  await prisma.videoLink.update({ where: { id }, data: update });
  await revalidateVideo(id, await hubSlug(data.hubId), before.hub?.slug);
  redirect(`/admin/videos/${id}?saved=1`);
}

async function setStatus(id: string, status: ContentStatusValue) {
  await assertAdminSession();
  const row = await prisma.videoLink.update({
    where: { id },
    data: { status },
    select: { hub: { select: { slug: true } } },
  });
  await revalidateVideo(id, row.hub?.slug);
}

export async function publishVideo(id: string) {
  await setStatus(id, "PUBLISHED");
  redirect(`/admin/videos/${id}?saved=1`);
}

export async function unpublishVideo(id: string) {
  await setStatus(id, "DRAFT");
  redirect(`/admin/videos/${id}?saved=1`);
}

export async function archiveVideo(id: string) {
  await setStatus(id, "ARCHIVED");
  redirect("/admin/videos");
}
