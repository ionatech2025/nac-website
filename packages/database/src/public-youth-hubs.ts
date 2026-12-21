import { prisma } from "./client";
import { PUBLIC_IMAGE_SELECT } from "./media-urls";
import { boundedTake } from "./pagination";

const HUB_ORDER = [{ sortOrder: "asc" as const }, { name: "asc" as const }];
const IMAGE_ORDER = [{ sortOrder: "asc" as const }, { id: "asc" as const }];
const SPACE_ORDER = [{ sortOrder: "asc" as const }, { name: "asc" as const }];
const VIDEO_ORDER = [{ sortOrder: "asc" as const }, { updatedAt: "desc" as const }];

const HUB_CARD_SELECT = {
  id: true,
  name: true,
  slug: true,
  context: true,
  sortOrder: true,
  images: {
    orderBy: IMAGE_ORDER,
    take: 1,
    select: {
      id: true,
      caption: true,
      media: { select: PUBLIC_IMAGE_SELECT },
    },
  },
} as const;

/**
 * Youth Spaces landing (FE-E6-05): published hubs in admin order with the
 * first photo for cards. Drafts and archived hubs are never returned.
 */
export async function listPublishedYouthHubs(limit = 50) {
  return prisma.youthHub.findMany({
    where: { status: "PUBLISHED" },
    orderBy: HUB_ORDER,
    take: boundedTake(limit),
    select: HUB_CARD_SELECT,
  });
}

/**
 * Hub page (FE-E6-06–08): published hub with gallery, published spaces and
 * published videos tagged to this hub. Returns null for drafts/unknown.
 */
export async function getPublishedYouthHubBySlug(slug: string) {
  return prisma.youthHub.findFirst({
    where: { slug, status: "PUBLISHED" },
    select: {
      id: true,
      name: true,
      slug: true,
      context: true,
      sortOrder: true,
      updatedAt: true,
      images: {
        orderBy: IMAGE_ORDER,
        select: {
          id: true,
          caption: true,
          media: { select: PUBLIC_IMAGE_SELECT },
        },
      },
      spaces: {
        where: { status: "PUBLISHED" },
        orderBy: SPACE_ORDER,
        select: {
          id: true,
          name: true,
          slug: true,
          location: true,
          description: true,
          sortOrder: true,
          region: { select: { id: true, name: true } },
          image: { select: PUBLIC_IMAGE_SELECT },
          organisations: {
            orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
            select: { id: true, name: true, websiteUrl: true, sortOrder: true },
          },
        },
      },
      videos: {
        where: { status: "PUBLISHED", isNewsic: false },
        orderBy: VIDEO_ORDER,
        select: {
          id: true,
          title: true,
          description: true,
          provider: true,
          url: true,
          sortOrder: true,
          thumbnailMedia: { select: PUBLIC_IMAGE_SELECT },
        },
      },
    },
  });
}
