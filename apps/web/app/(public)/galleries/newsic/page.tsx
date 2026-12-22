import type { Metadata } from "next";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { MediaTabs } from "@/components/galleries/media-tabs";
import { VideoGallery } from "@/components/galleries/video-gallery";
import { listVideos } from "@/lib/galleries-data";
import { publicPageMetadata } from "@/lib/page-metadata";
import styles from "../galleries.module.css";

export const metadata: Metadata = publicPageMetadata({
  title: "Newsic TV",
  description: "Watch Newsic TV videos from Network for Active Citizens.",
  path: "/galleries/newsic",
});

export default async function NewsicGalleryPage() {
  const videos = await listVideos(true);

  return (
    <section className={styles.page} aria-labelledby="newsic-heading">
      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <PageBreadcrumbs
            tone="onDark"
            items={[
              { href: "/galleries", label: "Media Center" },
              { label: "Newsic TV" },
            ]}
          />
          <p className={styles.eyebrow}>Media Center</p>
          <h1 id="newsic-heading" className={styles.title}>
            Newsic TV
          </h1>
          <p className={styles.lead}>
            Newsic TV programmes from NAC, played from YouTube.
          </p>
        </div>
      </header>

      <div className={styles.body}>
        <MediaTabs active="newsic" />
        <VideoGallery
          videos={videos}
          emptyTitle="No Newsic TV videos published yet"
          emptyMessage="Published Newsic TV programmes will embed here when available."
        />
      </div>
    </section>
  );
}
