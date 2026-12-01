/**
 * Youth Hubs (E06) — published hubs (regions) and spaces from `@repo/database`.
 */

import {
  getPublishedYouthHubBySlug,
  getPublishedYouthSpaceBySlug,
  listPublishedYouthRegions,
  mediaVariantUrl,
} from "@repo/database";

export const YOUTH_SPACES_INTRO =
  "NAC youth hubs host co-creation, enterprise incubation and refugee engagement spaces across Uganda. Grassroots organisations use them for administrative support, shared capacity and collective civic action.";

export type YouthSpaceImage = {
  id: string;
  caption: string | null;
  url: string;
  altText: string;
};

export type YouthSpaceListItem = {
  id: string;
  name: string;
  slug: string;
  location: string | null;
  description: string;
  managingPartner: string | null;
  services: string[];
  mapUrl: string | null;
  images: YouthSpaceImage[];
};

export type YouthHubGroup = {
  id: string;
  name: string;
  slug: string;
  summary: string | null;
  videoUrl: string | null;
  spaces: YouthSpaceListItem[];
};

export type YouthRegionGroup = YouthHubGroup;

export type YouthSpaceDetail = YouthSpaceListItem & {
  region: { name: string; slug: string };
};

function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function regionSectionId(name: string): string {
  return `hub-${slugify(name)}`;
}

function navHubLabel(name: string): string {
  if (name === "Western Uganda") return "Western";
  if (name === "Eastern Uganda") return "Eastern";
  return name;
}

function navSpaceLabel(name: string): string {
  return name
    .replace(/\s+Youth\s+(CSO\s+)?(Space|Centre|Center)$/i, "")
    .trim();
}

function excerpt(text: string, max = 140): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

function toListItem(space: {
  id: string;
  name: string;
  slug: string;
  location: string | null;
  description: string;
  managingPartner: string | null;
  services: string[];
  mapUrl: string | null;
  images: Array<{
    id?: string;
    caption: string | null;
    media: {
      url: string;
      altText: string | null;
      thumbUrl?: string | null;
      mediumUrl?: string | null;
    };
  }>;
}): YouthSpaceListItem {
  return {
    id: space.id,
    name: space.name,
    slug: space.slug,
    location: space.location,
    description: space.description,
    managingPartner: space.managingPartner,
    services: space.services,
    mapUrl: space.mapUrl,
    images: space.images.map((image, index) => ({
      id: image.id ?? `${space.id}-img-${index}`,
      caption: image.caption,
      url: mediaVariantUrl(image.media, "medium"),
      altText:
        image.media.altText?.trim() ||
        image.caption?.trim() ||
        `${space.name} photo`,
    })),
  };
}

export type YouthSpaceNavPreview = {
  imageUrl?: string;
  imageAlt?: string;
  description: string;
  location?: string;
};

export type YouthSpacesNavColumn = {
  heading: string;
  href: string;
  children: {
    label: string;
    href: string;
    preview?: YouthSpaceNavPreview;
  }[];
};

export async function youthSpacesNavColumns(): Promise<YouthSpacesNavColumn[]> {
  const hubs = await listYouthHubs();
  return hubs.map((hub) => ({
    heading: navHubLabel(hub.name),
    href: `/youth-hubs/${hub.slug}`,
    children: hub.spaces.map((space) => ({
      label: navSpaceLabel(space.name),
      href: `/youth-spaces/${space.slug}`,
      preview: {
        imageUrl: space.images[0]?.url,
        imageAlt: space.images[0]?.altText,
        description: excerpt(space.description),
        location: space.location ?? undefined,
      },
    })),
  }));
}

export async function youthSpacesNavLinks(): Promise<
  { label: string; href: string }[]
> {
  const hubs = await listYouthHubs();
  return [
    { label: "All hubs", href: "/youth-hubs" },
    ...hubs.map((hub) => ({
      label: navHubLabel(hub.name),
      href: `/youth-hubs/${hub.slug}`,
    })),
  ];
}

export async function listYouthHubs(): Promise<YouthHubGroup[]> {
  const regions = await listPublishedYouthRegions();
  return regions.map((region) => ({
    id: region.id,
    name: region.name,
    slug: region.slug,
    summary: region.summary,
    videoUrl: region.videoUrl,
    spaces: region.spaces.map(toListItem),
  }));
}

export async function listYouthRegions(): Promise<YouthHubGroup[]> {
  return listYouthHubs();
}

export async function getYouthHubBySlug(
  slug: string,
): Promise<YouthHubGroup | null> {
  const hub = await getPublishedYouthHubBySlug(slug);
  if (!hub) return null;
  return {
    id: hub.id,
    name: hub.name,
    slug: hub.slug,
    summary: hub.summary,
    videoUrl: hub.videoUrl,
    spaces: hub.spaces.map(toListItem),
  };
}

export async function getYouthSpaceBySlug(
  slug: string,
): Promise<YouthSpaceDetail | null> {
  const space = await getPublishedYouthSpaceBySlug(slug);
  if (!space) return null;
  return {
    ...toListItem(space),
    region: { name: space.region.name, slug: space.region.slug },
  };
}
