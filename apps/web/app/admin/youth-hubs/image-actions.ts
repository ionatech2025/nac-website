"use server";

import { revalidatePath } from "next/cache";
import { revalidateSite } from "../../../lib/revalidate-site";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@repo/database";
import { deleteMediaIfUnused } from "../../../lib/media-cleanup";
import { assertAdminSession } from "../../../lib/require-admin";
import { uploadSourcesFromForm } from "../../../lib/client-blob-form";
import { saveImageUpload } from "../../../lib/save-image-upload";
import { HUB_IMAGE_MAX } from "./limits";

const metaSchema = z.object({
  caption: z.string().trim().max(300).optional(),
  altText: z.string().trim().max(300).optional(),
});

async function done(hubId: string, query = "saved=1"): Promise<never> {
  const hub = await prisma.youthHub.findUnique({
    where: { id: hubId },
    select: { slug: true },
  });
  revalidatePath(`/admin/youth-hubs/${hubId}`);
  revalidateSite();
  revalidatePath("/admin/youth-hubs");
  revalidatePath("/youth-spaces");
  if (hub) revalidatePath(`/youth-spaces/${hub.slug}`);
  redirect(`/admin/youth-hubs/${hubId}?${query}`);
}

export async function addHubPhotos(hubId: string, formData: FormData) {
  await assertAdminSession();
  const sources = uploadSourcesFromForm(formData, "images");
  if (sources.length === 0) redirect(`/admin/youth-hubs/${hubId}?error=images-missing`);

  const existing = await prisma.youthHubImage.count({ where: { hubId } });
  if (existing + sources.length > HUB_IMAGE_MAX) {
    redirect(`/admin/youth-hubs/${hubId}?error=photos-max`);
  }

  let order = existing;
  for (const source of sources) {
    const upload = await saveImageUpload(source, "youth-hubs");
    if (!upload.ok) redirect(`/admin/youth-hubs/${hubId}?error=image-${upload.error}`);
    await prisma.youthHubImage.create({
      data: { hubId, mediaId: upload.mediaId, sortOrder: order },
    });
    order += 1;
  }
  await done(hubId);
}

export async function updateHubPhoto(imageId: string, hubId: string, formData: FormData) {
  await assertAdminSession();
  const parsed = metaSchema.safeParse({
    caption: String(formData.get("caption") ?? "") || undefined,
    altText: String(formData.get("altText") ?? "") || undefined,
  });
  if (!parsed.success) redirect(`/admin/youth-hubs/${hubId}?error=validation`);

  const image = await prisma.youthHubImage.update({
    where: { id: imageId },
    data: { caption: parsed.data.caption ?? null },
    select: { mediaId: true },
  });
  await prisma.mediaAsset.update({
    where: { id: image.mediaId },
    data: { altText: parsed.data.altText ?? null },
  });
  await done(hubId);
}

export async function moveHubPhoto(imageId: string, hubId: string, direction: "up" | "down") {
  await assertAdminSession();
  const images = await prisma.youthHubImage.findMany({
    where: { hubId },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    select: { id: true },
  });
  const index = images.findIndex((row) => row.id === imageId);
  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || swapWith < 0 || swapWith >= images.length) await done(hubId, "");

  const reordered = [...images];
  [reordered[index], reordered[swapWith]] = [reordered[swapWith]!, reordered[index]!];
  await prisma.$transaction(
    reordered.map((row, i) =>
      prisma.youthHubImage.update({ where: { id: row.id }, data: { sortOrder: i } }),
    ),
  );
  await done(hubId);
}

export async function removeHubPhoto(imageId: string, hubId: string) {
  await assertAdminSession();
  const removed = await prisma.youthHubImage.delete({
    where: { id: imageId },
    select: { mediaId: true },
  });
  await deleteMediaIfUnused([removed.mediaId]);
  await done(hubId);
}
