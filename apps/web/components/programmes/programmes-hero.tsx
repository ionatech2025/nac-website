import Image from "next/image";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import type { ProgrammeImage } from "@/lib/programmes-data";
import styles from "./programmes-hero.module.css";

type Props = {
  image: ProgrammeImage | null;
};

export function ProgrammesHero({ image }: Props) {
  return (
    <header className={styles.hero} aria-labelledby="programmes-heading">
      <div className={styles.frame}>
        {image ? (
          <Image
            src={image.url}
            alt={image.altText}
            fill
            priority
            sizes="100vw"
            className={styles.image}
          />
        ) : (
          <div className={styles.plain} aria-hidden="true" />
        )}
        <div className={styles.wash} aria-hidden="true" />
      </div>
      <div className={styles.content}>
        <PageBreadcrumbs tone="onDark" items={[{ label: "Programmes" }]} />
        <h1 id="programmes-heading" className={styles.title}>
          All Programmes
        </h1>
        <p className={styles.lead}>
          Creating spaces. Building skills. Driving change.
        </p>
      </div>
    </header>
  );
}
