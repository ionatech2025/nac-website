import { notFound } from "next/navigation";
import { prisma } from "@repo/database";
import { requireAdmin } from "../../../../lib/require-admin";
import { HubForm } from "../hub-form";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditYouthHubPage({ params, searchParams }: Props) {
  await requireAdmin();
  const { id } = await params;
  const query = await searchParams;
  if (!UUID.test(id)) notFound();

  const hub = await prisma.youthHub.findUnique({
    where: { id },
    include: {
      images: {
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        select: {
          id: true,
          caption: true,
          media: { select: { id: true, url: true, thumbUrl: true, altText: true } },
        },
      },
      _count: { select: { spaces: true, videos: true } },
    },
  });
  if (!hub) notFound();

  return (
    <HubForm
      hub={hub}
      images={hub.images}
      spaceCount={hub._count.spaces}
      videoCount={hub._count.videos}
      error={query.error}
      saved={query.saved === "1"}
    />
  );
}
