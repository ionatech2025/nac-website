"use server";

import { revalidatePath } from "next/cache";
import { revalidateSite } from "../../../lib/revalidate-site";
import { redirect } from "next/navigation";
import { loadStarterYouthSpaces, prisma } from "@repo/database";
import { deleteMediaIfUnused } from "../../../lib/media-cleanup";
import { assertAdminSession } from "../../../lib/require-admin";
import { saveImageUpload } from "../../../lib/save-image-upload";
import {
  imageField,
  parseOrganisations,
  parseSpace,
  type OrgRow,
} from "./space-parse";

function isUniqueViolation(err: unknown): boolean {
  return (err as { code?: string }).code === "P2002";
}

async function revalidateSpace(id: string, hubSlug?: string | null) {
  revalidatePath("/admin/youth-spaces");
  revalidateSite();
  revalidatePath(`/admin/youth-spaces/${id}`);
  revalidatePath("/youth-spaces");
  if (hubSlug) revalidatePath(`/youth-spaces/${hubSlug}`);
}

async function hubSlug(hubId: string): Promise<string | null> {
  const hub = await prisma.youthHub.findUnique({
    where: { id: hubId },
    select: { slug: true },
  });
  return hub?.slug ?? null;
}

/** Same organisation name must not appear twice under one hub. */
async function hasDuplicateOrgName(
  hubId: string,
  orgs: OrgRow[],
  spaceId?: string,
): Promise<boolean> {
  const names = orgs.map((o) => o.name.toLowerCase());
  if (new Set(names).size !== names.length) return true;
  const others = await prisma.youthSpaceOrganisation.findMany({
    where: {
      space: { hubId, ...(spaceId ? { id: { not: spaceId } } : {}) },
    },
    select: { name: true },
  });
  const taken = new Set(others.map((o) => o.name.toLowerCase()));
  return names.some((n) => taken.has(n));
}

export async function createYouthSpace(formData: FormData) {
  await assertAdminSession();
  const data = parseSpace(formData);
  const orgs = parseOrganisations(formData);
  if (!data || !orgs) redirect("/admin/youth-spaces/new?error=validation");
  if (await hasDuplicateOrgName(data.hubId, orgs)) {
    redirect("/admin/youth-spaces/new?error=org-duplicate");
  }

  const source = imageField(formData);
  let imageId: string | undefined;
  if (source) {
    const upload = await saveImageUpload(source, "youth-spaces");
    if (!upload.ok) redirect(`/admin/youth-spaces/new?error=image-${upload.error}`);
    imageId = upload.mediaId;
    if (data.imageAlt) {
      await prisma.mediaAsset.update({
        where: { id: imageId },
        data: { altText: data.imageAlt },
      });
    }
  }

  let id: string;
  try {
    const space = await prisma.youthSpace.create({
      data: {
        name: data.name,
        slug: data.slug,
        hubId: data.hubId,
        regionId: data.regionId,
        location: data.location,
        description: data.description,
        sortOrder: data.sortOrder,
        imageId: imageId ?? null,
        status: "DRAFT",
        organisations: { create: orgs },
      },
    });
    id = space.id;
  } catch (err) {
    if (isUniqueViolation(err)) redirect("/admin/youth-spaces/new?error=slug");
    throw err;
  }

  await revalidateSpace(id, await hubSlug(data.hubId));
  redirect(`/admin/youth-spaces/${id}?saved=1`);
}

export async function updateYouthSpace(id: string, formData: FormData) {
  await assertAdminSession();
  const data = parseSpace(formData);
  const orgs = parseOrganisations(formData);
  if (!data || !orgs) redirect(`/admin/youth-spaces/${id}?error=validation`);
  if (await hasDuplicateOrgName(data.hubId, orgs, id)) {
    redirect(`/admin/youth-spaces/${id}?error=org-duplicate`);
  }

  const before = await prisma.youthSpace.findUnique({
    where: { id },
    select: { imageId: true, hubId: true, hub: { select: { slug: true } } },
  });
  if (!before) redirect("/admin/youth-spaces");

  let imageId: string | undefined;
  const source = imageField(formData);
  if (source) {
    const upload = await saveImageUpload(source, "youth-spaces");
    if (!upload.ok) redirect(`/admin/youth-spaces/${id}?error=image-${upload.error}`);
    imageId = upload.mediaId;
  }

  const coverId = imageId ?? before.imageId;
  if (coverId && data.imageAlt !== null) {
    await prisma.mediaAsset.update({
      where: { id: coverId },
      data: { altText: data.imageAlt },
    });
  }

  try {
    await prisma.$transaction([
      prisma.youthSpaceOrganisation.deleteMany({ where: { spaceId: id } }),
      prisma.youthSpace.update({
        where: { id },
        data: {
          name: data.name,
          slug: data.slug,
          hubId: data.hubId,
          regionId: data.regionId,
          location: data.location,
          description: data.description,
          sortOrder: data.sortOrder,
          ...(imageId ? { imageId } : {}),
          organisations: { create: orgs },
        },
      }),
    ]);
  } catch (err) {
    if (isUniqueViolation(err)) redirect(`/admin/youth-spaces/${id}?error=slug`);
    throw err;
  }

  if (imageId && before.imageId && imageId !== before.imageId) {
    await deleteMediaIfUnused([before.imageId]);
  }

  await revalidateSpace(id, await hubSlug(data.hubId));
  if (before.hub?.slug && before.hubId !== data.hubId) {
    revalidatePath(`/youth-spaces/${before.hub.slug}`);
  }
  redirect(`/admin/youth-spaces/${id}?saved=1`);
}

export async function loadStarterSpaces() {
  await assertAdminSession();
  const result = await loadStarterYouthSpaces(prisma);
  revalidatePath("/admin/youth-spaces");
  revalidateSite();
  redirect(`/admin/youth-spaces?done=starter-${result.spaces}`);
}
