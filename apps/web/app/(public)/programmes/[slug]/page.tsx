import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProgrammeDetailView } from "@/components/programmes/programme-detail";
import { publicPageMetadata } from "@/lib/page-metadata";
import { getProgrammeBySlug } from "@/lib/programmes-data";
import { getSiteSettings } from "@/lib/site-settings";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const programme = await getProgrammeBySlug(slug);
  if (!programme) return { title: "Programme" };
  return publicPageMetadata({
    title: programme.title,
    description: programme.summary,
    path: `/programmes/${programme.slug}`,
  });
}

export default async function ProgrammeDetailPage({ params }: Props) {
  const { slug } = await params;
  const [programme, settings] = await Promise.all([
    getProgrammeBySlug(slug),
    getSiteSettings(),
  ]);

  if (!programme) notFound();

  const externalLinks = programme.showDigitalTools
    ? settings.digitalTools.map((tool) => ({
        label: tool.name,
        href: tool.url,
      }))
    : [];

  return (
    <ProgrammeDetailView programme={programme} externalLinks={externalLinks} />
  );
}
