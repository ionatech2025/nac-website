import Image from "next/image";
import Link from "next/link";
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
        <nav className={styles.crumbs} aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">›</span>
          <Link href="/programmes">Programmes</Link>
          <span aria-hidden="true">›</span>
          <span>{title}</span>
        </nav>
        <h1 className={styles.title}>{title}</h1>
      </div>
    </header>
  );
}
