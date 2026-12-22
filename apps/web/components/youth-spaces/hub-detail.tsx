import Image from "next/image";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { RichText } from "@/lib/rich-text-view";
import type { YouthHubDetail } from "@/lib/youth-spaces-data";
import { HubSpaces } from "./hub-spaces";
import { HubVideos } from "./hub-videos";
import styles from "./hub-detail.module.css";

type Props = {
  hub: YouthHubDetail;
};

export function HubDetailView({ hub }: Props) {
  const heroImage = hub.images[0] ?? null;
  const spacesImage = hub.images[1] ?? hub.images[0] ?? null;
  const contextImage =
    hub.images[2] ?? hub.images[1] ?? hub.images[0] ?? null;

  return (
    <article className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroCopy}>
          <PageBreadcrumbs
            items={[
              { href: "/youth-spaces", label: "Youth Hubs" },
              { label: hub.name },
            ]}
          />
          <h1 className={styles.title}>{hub.name}</h1>
        </div>
        {heroImage ? (
          <div className={styles.heroMedia}>
            <Image
              src={heroImage.url}
              alt={heroImage.altText}
              width={960}
              height={1200}
              className={styles.heroImage}
              sizes="(max-width: 900px) 100vw, 42vw"
              priority
            />
          </div>
        ) : null}
      </header>

      <section className={styles.context} aria-labelledby="hub-context-heading">
        {contextImage ? (
          <div className={styles.contextMedia}>
            <Image
              src={contextImage.url}
              alt={contextImage.altText}
              width={960}
              height={1200}
              className={styles.contextImage}
              sizes="(max-width: 900px) 100vw, 42vw"
            />
            {contextImage.caption ? (
              <p className={styles.caption}>{contextImage.caption}</p>
            ) : null}
          </div>
        ) : null}
        <div className={styles.contextCopy}>
          <h2 id="hub-context-heading" className={styles.sectionTitle}>
            Context
          </h2>
          <RichText text={hub.context} className={styles.contextBody} />
        </div>
      </section>

      <section className={styles.section} aria-labelledby="hub-spaces-heading">
        <HubSpaces
          headingId="hub-spaces-heading"
          heading="Spaces in this hub"
          hubName={hub.name}
          spaces={hub.spaces}
          sideImage={spacesImage}
        />
      </section>

      <HubVideos hubName={hub.name} videos={hub.videos} />
    </article>
  );
}
