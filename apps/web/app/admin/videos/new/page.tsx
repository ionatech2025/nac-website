import { prisma } from "@repo/database";
import { requireAdmin } from "../../../../lib/require-admin";
import { VideoForm } from "../video-form";

type Props = { searchParams: Promise<{ error?: string }> };

export default async function NewVideoPage({ searchParams }: Props) {
  await requireAdmin();
  const params = await searchParams;
  const hubs = await prisma.youthHub.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, status: true },
  });
  return <VideoForm hubs={hubs} error={params.error} />;
}
