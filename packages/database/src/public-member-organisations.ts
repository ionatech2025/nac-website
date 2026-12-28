import { prisma } from "./client";
import { PUBLIC_IMAGE_SELECT } from "./media-urls";
import { boundedTake } from "./pagination";

const PUBLIC_ORG_SELECT = {
  id: true,
  name: true,
  slug: true,
  websiteUrl: true,
  socialUrl: true,
  logo: { select: PUBLIC_IMAGE_SELECT },
} as const;

/** Member organisations listing (E16) — PUBLISHED only. */
export async function listPublishedMemberOrganisations(limit = 100) {
  return prisma.memberOrganisation.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    take: boundedTake(limit),
    select: PUBLIC_ORG_SELECT,
  });
}

/** Member organisation detail — null unless PUBLISHED. */
export async function getPublishedMemberOrganisationBySlug(slug: string) {
  return prisma.memberOrganisation.findFirst({
    where: { slug, status: "PUBLISHED" },
    select: {
      ...PUBLIC_ORG_SELECT,
      updatedAt: true,
    },
  });
}
