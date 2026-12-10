"use server";

import { revalidatePath } from "next/cache";
import { revalidateSite } from "../../../lib/revalidate-site";
import { redirect } from "next/navigation";
import { z } from "zod";
import { loadStarterYouthHubs, prisma } from "@repo/database";
import type { ContentStatusValue } from "../../../lib/content-status";
import { richText } from "../../../lib/rich-text";
import { assertAdminSession } from "../../../lib/require-admin";
import { slugify } from "../../../lib/slugify";
import { HUB_IMAGE_MAX, HUB_IMAGE_MIN } from "./limits";

const fields = z.object({
  name: z.string().trim().min(1).max(200),
  slug: z.string().trim().min(1).max(80),
  context: richText(5000),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
});

function s(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "");
}

function isUniqueViolation(err: unknown): boolean {
  return (err as { code?: string }).code === "P2002";
}

function revalidate(id?: string, slug?: string | null, previousSlug?: string | null) {
  revalidatePath("/admin/youth-hubs");
  revalidateSite();
  if (id) revalidatePath(`/admin/youth-hubs/${id}`);
  revalidatePath("/youth-spaces");
  if (slug) revalidatePath(`/youth-spaces/${slug}`);
  if (previousSlug && previousSlug !== slug) {
    revalidatePath(`/youth-spaces/${previousSlug}`);
  }
}

function parseHub(formData: FormData) {
  const name = s(formData, "name");
  const slugRaw = s(formData, "slug") || slugify(name);
  return fields.safeParse({
    name,
    slug: slugify(slugRaw) || slugify(name),
    context: s(formData, "context"),
    sortOrder: s(formData, "sortOrder") || "0",
  });
}

export async function createHub(formData: FormData) {
  await assertAdminSession();
  const parsed = parseHub(formData);
  if (!parsed.success) redirect("/admin/youth-hubs/new?error=validation");

  try {
    const hub = await prisma.youthHub.create({
      data: { ...parsed.data, status: "DRAFT" },
    });
    revalidate(hub.id, hub.slug);
    redirect(`/admin/youth-hubs/${hub.id}`);
  } catch (err) {
    if (isUniqueViolation(err)) redirect("/admin/youth-hubs/new?error=slug");
    throw err;
  }
}

export async function updateHub(id: string, formData: FormData) {
  await assertAdminSession();
  const parsed = parseHub(formData);
  if (!parsed.success) redirect(`/admin/youth-hubs/${id}?error=validation`);

  const before = await prisma.youthHub.findUnique({
    where: { id },
    select: { slug: true },
  });
  try {
    await prisma.youthHub.update({ where: { id }, data: parsed.data });
  } catch (err) {
    if (isUniqueViolation(err)) redirect(`/admin/youth-hubs/${id}?error=slug`);
    throw err;
  }
  revalidate(id, parsed.data.slug, before?.slug);
  redirect(`/admin/youth-hubs/${id}?saved=1`);
}

export async function publishHub(id: string) {
  await assertAdminSession();
  const images = await prisma.youthHubImage.count({ where: { hubId: id } });
  if (images < HUB_IMAGE_MIN || images > HUB_IMAGE_MAX) {
    redirect(`/admin/youth-hubs/${id}?error=images`);
  }
  const hub = await prisma.youthHub.update({
    where: { id },
    data: { status: "PUBLISHED", publishedAt: new Date() },
    select: { slug: true },
  });
  revalidate(id, hub.slug);
  redirect(`/admin/youth-hubs/${id}?saved=1`);
}

export async function unpublishHub(id: string) {
  await setStatus(id, "DRAFT");
  redirect(`/admin/youth-hubs/${id}?saved=1`);
}

export async function archiveHub(id: string) {
  await setStatus(id, "ARCHIVED");
  redirect("/admin/youth-hubs");
}

async function setStatus(id: string, status: ContentStatusValue) {
  await assertAdminSession();
  const hub = await prisma.youthHub.update({
    where: { id },
    data: { status, publishedAt: status === "PUBLISHED" ? new Date() : null },
    select: { slug: true },
  });
  revalidate(id, hub.slug);
}

/** Blocked while any space or video still points at this hub. */
export async function deleteHub(id: string) {
  await assertAdminSession();
  const hub = await prisma.youthHub.findUnique({
    where: { id },
    select: { slug: true, _count: { select: { spaces: true, videos: true } } },
  });
  if (!hub) redirect("/admin/youth-hubs");
  const { spaces, videos } = hub._count;
  if (spaces > 0 || videos > 0) {
    redirect(`/admin/youth-hubs/${id}?error=not-empty`);
  }
  await prisma.youthHub.delete({ where: { id } });
  revalidate(undefined, hub.slug);
  redirect("/admin/youth-hubs?done=deleted");
}

export async function loadStarterHubs() {
  await assertAdminSession();
  const result = await loadStarterYouthHubs(prisma);
  revalidate();
  redirect(`/admin/youth-hubs?done=starter-${result.hubs}`);
}
