import {
  getYouthHubBySlug,
  listYouthHubs,
} from "./youth-spaces-data";

export type YouthSpacesNavColumn = {
  heading: string;
  href: string;
  children: { label: string; href: string }[];
};

export async function youthSpacesNavColumns(): Promise<YouthSpacesNavColumn[]> {
  const hubs = await listYouthHubs();
  const details = await Promise.all(
    hubs.map((hub) => getYouthHubBySlug(hub.slug)),
  );

  return hubs.map((hub, index) => {
    const detail = details[index];
    return {
      heading: hub.name,
      href: `/youth-spaces/${hub.slug}`,
      children: (detail?.spaces ?? []).map((space) => ({
        label: space.name,
        href: `/youth-spaces/${hub.slug}#space-${space.slug}`,
      })),
    };
  });
}

export async function youthSpacesNavLinks(): Promise<
  { label: string; href: string }[]
> {
  const hubs = await listYouthHubs();
  return [
    { label: "All hubs", href: "/youth-spaces" },
    ...hubs.map((hub) => ({
      label: hub.name,
      href: `/youth-spaces/${hub.slug}`,
    })),
  ];
}
