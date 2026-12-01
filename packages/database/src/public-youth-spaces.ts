import { prisma } from "./client";
import { PUBLIC_IMAGE_SELECT } from "./media-urls";

const SPACE_ORDER = [{ sortOrder: "asc" as const }, { name: "asc" as const }];
const IMAGE_ORDER = [{ sortOrder: "asc" as const }, { id: "asc" as const }];

const SPACE_FIELDS = {
  id: true,
  name: true,
  slug: true,
  location: true,
  description: true,
  managingPartner: true,
  services: true,
  mapUrl: true,
} as const;

const REGION_FIELDS = {
  id: true,
  name: true,
  slug: true,
  summary: true,
  videoUrl: true,
} as const;

const SPACE_CARD_SELECT = {
  ...SPACE_FIELDS,
  images: {
    orderBy: IMAGE_ORDER,
    take: 1,
    select: { caption: true, media: { select: PUBLIC_IMAGE_SELECT } },
  },
} as const;

/**
 * Youth Hubs landing (FE-E6): hubs (regions) in admin order with PUBLISHED
 * spaces and each space's first photo. Empty hubs are dropped.
 */
export async function listPublishedYouthRegions() {
  const regions = await prisma.youthRegion.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      ...REGION_FIELDS,
      spaces: {
        where: { status: "PUBLISHED" },
        orderBy: SPACE_ORDER,
        select: SPACE_CARD_SELECT,
      },
    },
  });
  return regions.filter((region) => region.spaces.length > 0);
}

/** Hub detail by slug; null when missing or no published spaces. */
export async function getPublishedYouthHubBySlug(slug: string) {
  const hub = await prisma.youthRegion.findFirst({
    where: { slug },
    select: {
      ...REGION_FIELDS,
      spaces: {
        where: { status: "PUBLISHED" },
        orderBy: SPACE_ORDER,
        select: SPACE_CARD_SELECT,
      },
    },
  });
  if (!hub || hub.spaces.length === 0) return null;
  return hub;
}

/** Space detail (FE-E6-03): null unless PUBLISHED. */
export async function getPublishedYouthSpaceBySlug(slug: string) {
  return prisma.youthSpace.findFirst({
    where: { slug, status: "PUBLISHED" },
    select: {
      ...SPACE_FIELDS,
      updatedAt: true,
      region: { select: { id: true, name: true, slug: true } },
      images: {
        orderBy: IMAGE_ORDER,
        select: {
          id: true,
          caption: true,
          media: { select: PUBLIC_IMAGE_SELECT },
        },
      },
    },
  });
}
