"use server";

import { revalidatePath } from "next/cache";
import { revalidateSite } from "../../../lib/revalidate-site";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@repo/database";
import { parseOptionalHref, parseOptionalSocial } from "../../../lib/cms-link";
import type { ContentStatusValue } from "../../../lib/content-status";
import { deleteMediaIfUnused } from "../../../lib/media-cleanup";
import { assertAdminSession } from "../../../lib/require-admin";
import { slugify } from "../../../lib/slugify";
import { uploadSourceFromForm } from "../../../lib/client-blob-form";
import { saveImageUpload } from "../../../lib/save-image-upload";

const fields = z.object({
  name: z.string().trim().min(1).max(200),
  slug: z.string().trim().min(1).max(80),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
});

function s(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "");
}

function isUniqueViolation(err: unknown): boolean {
  return (err as { code?: string }).code === "P2002";
}

function revalidate(id?: string, slug?: string) {
  revalidatePath("/admin/member-organisations");
  revalidateSite();
  if (id) revalidatePath(`/admin/member-organisations/${id}`);
  revalidatePath("/member-organisations");
  if (slug) revalidatePath(`/member-organisations/${slug}`);
}

async function setStatus(id: string, status: ContentStatusValue) {
  await assertAdminSession();
  const row = await prisma.memberOrganisation.update({
    where: { id },
    data: {
      status,
      publishedAt: status === "PUBLISHED" ? new Date() : undefined,
    },
    select: { slug: true },
  });
  revalidate(id, row.slug);
}

export async function createMemberOrganisation(formData: FormData) {
  await assertAdminSession();
  const name = s(formData, "name");
  const slugRaw = s(formData, "slug") || slugify(name);
  const parsed = fields.safeParse({
    name,
    slug: slugify(slugRaw) || slugify(name),
    sortOrder: s(formData, "sortOrder") || "0",
  });
  const website = parseOptionalHref(s(formData, "websiteUrl"));
  const social = parseOptionalSocial(s(formData, "socialUrl"));
  if (!parsed.success || !website.ok || !social.ok) {
    redirect("/admin/member-organisations/new?error=validation");
  }

  const upload = await saveImageUpload(
    uploadSourceFromForm(formData, "logo"),
    "member-organisations",
    { required: true },
  );
  if (!upload.ok) {
    redirect(`/admin/member-organisations/new?error=logo-${upload.error}`);
  }

  let id: string;
  let slug: string;
  try {
    const org = await prisma.memberOrganisation.create({
      data: {
        name: parsed.data.name,
        slug: parsed.data.slug,
        websiteUrl: website.value,
        socialUrl: social.value,
        logoId: upload.mediaId,
        sortOrder: parsed.data.sortOrder,
        status: "DRAFT",
      },
    });
    id = org.id;
    slug = org.slug;
  } catch (err) {
    if (isUniqueViolation(err)) redirect("/admin/member-organisations/new?error=slug");
    throw err;
  }

  revalidate(id, slug);
  redirect(`/admin/member-organisations/${id}`);
}

export async function updateMemberOrganisation(id: string, formData: FormData) {
  await assertAdminSession();
  const name = s(formData, "name");
  const slugRaw = s(formData, "slug") || slugify(name);
  const parsed = fields.safeParse({
    name,
    slug: slugify(slugRaw) || slugify(name),
    sortOrder: s(formData, "sortOrder") || "0",
  });
  const website = parseOptionalHref(s(formData, "websiteUrl"));
  const social = parseOptionalSocial(s(formData, "socialUrl"));
  if (!parsed.success || !website.ok || !social.ok) {
    redirect(`/admin/member-organisations/${id}?error=validation`);
  }

  const data: {
    name: string;
    slug: string;
    websiteUrl: string | null;
    socialUrl: string | null;
    sortOrder: number;
    logoId?: string;
  } = {
    name: parsed.data.name,
    slug: parsed.data.slug,
    websiteUrl: website.value,
    socialUrl: social.value,
    sortOrder: parsed.data.sortOrder,
  };

  const previous = await prisma.memberOrganisation.findUnique({
    where: { id },
    select: { logoId: true },
  });

  const source = uploadSourceFromForm(formData, "logo");
  if (source) {
    const upload = await saveImageUpload(source, "member-organisations");
    if (!upload.ok) {
      redirect(`/admin/member-organisations/${id}?error=logo-${upload.error}`);
    }
    data.logoId = upload.mediaId;
  }

  let slug: string;
  try {
    const org = await prisma.memberOrganisation.update({
      where: { id },
      data,
      select: { slug: true },
    });
    slug = org.slug;
  } catch (err) {
    if (isUniqueViolation(err)) {
      redirect(`/admin/member-organisations/${id}?error=slug`);
    }
    throw err;
  }

  if (data.logoId && previous?.logoId && previous.logoId !== data.logoId) {
    await deleteMediaIfUnused([previous.logoId]);
  }

  revalidate(id, slug);
  redirect(`/admin/member-organisations/${id}?saved=1`);
}

export async function publishMemberOrganisation(id: string) {
  await setStatus(id, "PUBLISHED");
  redirect(`/admin/member-organisations/${id}?saved=1`);
}

export async function unpublishMemberOrganisation(id: string) {
  await assertAdminSession();
  const org = await prisma.memberOrganisation.update({
    where: { id },
    data: { status: "DRAFT" },
    select: { slug: true },
  });
  revalidate(id, org.slug);
  redirect(`/admin/member-organisations/${id}?saved=1`);
}

export async function archiveMemberOrganisation(id: string) {
  await setStatus(id, "ARCHIVED");
  redirect("/admin/member-organisations");
}
