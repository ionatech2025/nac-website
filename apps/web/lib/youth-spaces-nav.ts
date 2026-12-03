import { listYouthHubs } from "./youth-spaces-data";

export type YouthSpacesNavColumn = {
  heading: string;
  href: string;
  children: { label: string; href: string }[];
};

/** Mega columns unused — Youth Hubs dropdown lists hubs only (no spaces). */
export async function youthSpacesNavColumns(): Promise<YouthSpacesNavColumn[]> {
  return [];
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
