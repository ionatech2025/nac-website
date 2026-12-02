import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HubDetailView } from "@/components/youth-spaces/hub-detail";
import { publicPageMetadata } from "@/lib/page-metadata";
import { getYouthHubBySlug } from "@/lib/youth-spaces-data";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const hub = await getYouthHubBySlug(slug);
  if (!hub) return { title: "Youth hub" };
  return publicPageMetadata({
    title: hub.name,
    description: hub.context,
    path: `/youth-spaces/${hub.slug}`,
    image: hub.images[0]
      ? { url: hub.images[0].url, alt: hub.images[0].altText }
      : null,
  });
}

export default async function YouthHubPage({ params }: Props) {
  const { slug } = await params;
  const hub = await getYouthHubBySlug(slug);
  if (!hub) notFound();

  return <HubDetailView hub={hub} />;
}
