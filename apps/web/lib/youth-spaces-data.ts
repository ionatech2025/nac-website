/**
 * Youth Spaces (E06 hub model) — published hubs from `@repo/database`.
 */

import {
  getPublishedYouthHubBySlug,
  listPublishedYouthHubs,
  mediaVariantUrl,
} from "@repo/database";

export const YOUTH_SPACES_INTRO =
  "NAC youth hubs bring co-creation, enterprise incubation and civic action together across Uganda. Choose a hub to see its spaces, photos and videos.";

function contextExcerpt(context: string, max = 160): string {
  const plain = context.replace(/\s+/g, " ").trim();
  if (plain.length <= max) return plain;
  const slice = plain.slice(0, max);
  const cut = slice.lastIndexOf(" ");
  return `${(cut > 80 ? slice.slice(0, cut) : slice).trim()}…`;
}

export type YouthImage = {
  id: string;
  caption: string | null;
  url: string;
  altText: string;
};

export type YouthHubCard = {
  id: string;
  name: string;
  slug: string;
  excerpt: string;
  image: YouthImage | null;
};

export type YouthHubOrganisation = {
  id: string;
  name: string;
  websiteUrl: string | null;
};

export type YouthHubSpace = {
  id: string;
  name: string;
  slug: string;
  location: string | null;
  description: string;
  regionName: string | null;
  image: YouthImage | null;
  organisations: YouthHubOrganisation[];
};

export type YouthHubVideo = {
  id: string;
  title: string;
  description: string | null;
  provider: string;
  url: string;
  thumbnail: YouthImage | null;
};

export type YouthHubDetail = {
  id: string;
  name: string;
  slug: string;
  context: string;
  images: YouthImage[];
  spaces: YouthHubSpace[];
  videos: YouthHubVideo[];
};

function mediaAlt(
  media: { altText: string | null },
  caption: string | null,
  fallback: string,
): string {
  return media.altText?.trim() || caption?.trim() || fallback;
}

function toImage(
  row: {
    id: string;
    caption: string | null;
    media: {
      url: string;
      altText: string | null;
      thumbUrl?: string | null;
      mediumUrl?: string | null;
    };
  },
  fallback: string,
  variant: "thumb" | "medium" | "original",
): YouthImage {
  return {
    id: row.id,
    caption: row.caption,
    url: mediaVariantUrl(row.media, variant),
    altText: mediaAlt(row.media, row.caption, fallback),
  };
}

export async function listYouthHubs(): Promise<YouthHubCard[]> {
  const hubs = await listPublishedYouthHubs();
  return hubs.map((hub) => {
    const first = hub.images[0];
    return {
      id: hub.id,
      name: hub.name,
      slug: hub.slug,
      excerpt: contextExcerpt(hub.context),
      // Use original — list cards are large; thumb (≤480–640px) looks soft when stretched.
      image: first
        ? toImage(first, `${hub.name} photo`, "original")
        : null,
    };
  });
}

export async function getYouthHubBySlug(
  slug: string,
): Promise<YouthHubDetail | null> {
  const hub = await getPublishedYouthHubBySlug(slug);
  if (!hub) return null;

  return {
    id: hub.id,
    name: hub.name,
    slug: hub.slug,
    context: hub.context,
    images: hub.images.map((image) =>
      toImage(image, `${hub.name} photo`, "original"),
    ),
    spaces: hub.spaces.map((space) => ({
      id: space.id,
      name: space.name,
      slug: space.slug,
      location: space.location,
      description: space.description,
      regionName: space.region?.name ?? null,
      image: space.image
        ? {
            id: `${space.id}-image`,
            caption: null,
            url: mediaVariantUrl(space.image, "original"),
            altText: mediaAlt(space.image, null, `${space.name} photo`),
          }
        : null,
      organisations: space.organisations.map((org) => ({
        id: org.id,
        name: org.name,
        websiteUrl: org.websiteUrl,
      })),
    })),
    videos: hub.videos.map((video) => ({
      id: video.id,
      title: video.title,
      description: video.description,
      provider: video.provider,
      url: video.url,
      thumbnail: video.thumbnailMedia
        ? {
            id: `${video.id}-thumb`,
            caption: null,
            url: mediaVariantUrl(video.thumbnailMedia, "medium"),
            altText: mediaAlt(
              video.thumbnailMedia,
              null,
              `${video.title} thumbnail`,
            ),
          }
        : null,
    })),
  };
}
