import { prisma } from "./client";
import { boundedTake } from "./pagination";

const TOOL_SELECT = {
  id: true,
  name: true,
  url: true,
  description: true,
  sortOrder: true,
} as const;

/** Published Digital Tools for footer, home, programmes, /digital-tools (ISSUE-011). */
export async function listPublishedDigitalTools(limit = 50) {
  return prisma.digitalTool.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    take: boundedTake(limit),
    select: TOOL_SELECT,
  });
}

/** Admin list — all tools including unpublished. */
export async function listDigitalToolsAdmin() {
  return prisma.digitalTool.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      ...TOOL_SELECT,
      isPublished: true,
      updatedAt: true,
    },
  });
}
