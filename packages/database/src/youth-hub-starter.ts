import type { PrismaClient } from "@prisma/client";

/** Agreed starter hubs (AD-B11-09), in display order. */
export const STARTER_HUBS = [
  {
    name: "Urban Farming Hub",
    slug: "urban-farming-hub",
    context:
      "Urban farming spaces where young people grow food, skills and community enterprise.",
  },
  {
    name: "Youth CSO Hub",
    slug: "youth-cso-hub",
    context:
      "A hub for youth civil society organisations coordinating civic action and shared support.",
  },
  {
    name: "Women CSO Hub",
    slug: "women-cso-hub",
    context:
      "A hub for women-led civil society organisations working across NAC's network.",
  },
  {
    name: "Green Public Spaces",
    slug: "green-public-spaces",
    context:
      "Green public spaces that young people use for meeting, organising and climate action.",
  },
] as const;

/**
 * Loads the four starter hubs (AD-B11-09). Idempotent: match by name; existing
 * hubs are never updated, so admin edits survive a re-run. New hubs are drafts
 * with no images.
 */
export async function loadStarterYouthHubs(
  db: PrismaClient,
): Promise<{ hubs: number }> {
  let created = 0;

  for (const [index, hub] of STARTER_HUBS.entries()) {
    const existing = await db.youthHub.findFirst({
      where: { name: hub.name },
      select: { id: true },
    });
    if (existing) continue;

    await db.youthHub.create({
      data: {
        name: hub.name,
        slug: hub.slug,
        context: hub.context,
        sortOrder: index,
        status: "DRAFT",
      },
    });
    created += 1;
  }

  return { hubs: created };
}
