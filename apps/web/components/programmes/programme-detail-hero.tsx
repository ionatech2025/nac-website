import Image from "next/image";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import type { ProgrammeImage } from "@/lib/programmes-data";
import styles from "./programme-detail-hero.module.css";

type Props = {
  title: string;
  image: ProgrammeImage | null;
};

export function ProgrammeDetailHero({ title, image }: Props) {
  return (
    <header className={styles.hero} aria-label={title}>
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
        <PageBreadcrumbs
          tone="onDark"
          items={[
            { href: "/programmes", label: "Programmes" },
            { label: title },
          ]}
        />
        <h1 className={styles.title}>{title}</h1>
      </div>
    </header>
  );
}
