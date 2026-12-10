"use server";

import { revalidatePath } from "next/cache";
import { revalidateSite } from "../../../lib/revalidate-site";
import { redirect } from "next/navigation";
import { prisma } from "@repo/database";
import type { ContentStatusValue } from "../../../lib/content-status";
import { assertAdminSession } from "../../../lib/require-admin";

async function revalidateSpace(id: string, hubSlug?: string | null) {
  revalidatePath("/admin/youth-spaces");
  revalidateSite();
  revalidatePath(`/admin/youth-spaces/${id}`);
  revalidatePath("/youth-spaces");
  if (hubSlug) revalidatePath(`/youth-spaces/${hubSlug}`);
}

async function setStatus(id: string, status: ContentStatusValue) {
  await assertAdminSession();
  if (status === "PUBLISHED") {
    const space = await prisma.youthSpace.findUnique({
      where: { id },
      select: {
        hubId: true,
        regionId: true,
        name: true,
        description: true,
        imageId: true,
        _count: { select: { organisations: true } },
      },
    });
    if (
      !space?.hubId ||
      !space.regionId ||
      !space.name ||
      !space.description ||
      !space.imageId ||
      space._count.organisations < 1
    ) {
      redirect(`/admin/youth-spaces/${id}?error=publish`);
    }
  }
  const space = await prisma.youthSpace.update({
    where: { id },
    data: { status },
    select: { hub: { select: { slug: true } } },
  });
  await revalidateSpace(id, space.hub?.slug);
}

export async function publishYouthSpace(id: string) {
  await setStatus(id, "PUBLISHED");
  redirect(`/admin/youth-spaces/${id}?saved=1`);
}

export async function unpublishYouthSpace(id: string) {
  await setStatus(id, "DRAFT");
  redirect(`/admin/youth-spaces/${id}?saved=1`);
}

export async function archiveYouthSpace(id: string) {
  await setStatus(id, "ARCHIVED");
  redirect("/admin/youth-spaces");
}
