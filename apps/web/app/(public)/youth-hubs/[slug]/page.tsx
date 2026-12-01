import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HubVideo } from "@/components/youth-spaces/hub-video";
import { SpaceCard } from "@/components/youth-spaces/space-card";
import { getYouthHubBySlug } from "@/lib/youth-spaces-data";
import { publicPageMetadata } from "@/lib/page-metadata";
import styles from "./hub.module.css";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const hub = await getYouthHubBySlug(slug);
  if (!hub) return { title: "Youth hub" };
  return publicPageMetadata({
    title: `${hub.name} Youth Hub`,
    description:
      hub.summary?.trim() ||
      `Youth spaces in the ${hub.name} hub across the NAC network.`,
    path: `/youth-hubs/${hub.slug}`,
  });
}

export default async function YouthHubPage({ params }: Props) {
  const { slug } = await params;
  const hub = await getYouthHubBySlug(slug);
  if (!hub) notFound();

  return (
    <article className={styles.page}>
      <p className={styles.eyebrow}>
        <Link href="/youth-hubs">Youth Hubs</Link>
      </p>
      <h1 className={styles.title}>{hub.name}</h1>
      {hub.summary?.trim() ? (
        <p className={styles.lead}>{hub.summary.trim()}</p>
      ) : (
        <p className={styles.lead}>
          Youth spaces hosted in the {hub.name} hub.
        </p>
      )}

      <HubVideo hubName={hub.name} videoUrl={hub.videoUrl} />

      <section
        className={styles.spaces}
        aria-labelledby="hub-spaces-heading"
      >
        <h2 id="hub-spaces-heading" className={styles.spacesTitle}>
          Youth spaces in this hub
        </h2>
        <ul className={styles.list}>
          {hub.spaces.map((space) => (
            <SpaceCard key={space.id} space={space} />
          ))}
        </ul>
      </section>
    </article>
  );
}
