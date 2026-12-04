import Image from "next/image";
import Link from "next/link";
import type { ProgrammeListItem } from "@/lib/programmes-data";
import styles from "./programme-card.module.css";

type Props = {
  programme: ProgrammeListItem;
};

export function ProgrammeCard({ programme }: Props) {
  return (
    <li className={styles.item}>
      {programme.cover ? (
        <Link
          href={`/programmes/${programme.slug}`}
          className={styles.media}
          tabIndex={-1}
          aria-hidden="true"
        >
          <Image
            src={programme.cover.url}
            alt=""
            width={640}
            height={400}
            className={styles.image}
            sizes="(max-width: 800px) 100vw, 320px"
          />
        </Link>
      ) : (
        <div className={styles.mediaFallback} aria-hidden="true" />
      )}
      <div className={styles.copy}>
        <h2 className={styles.title}>
          <Link href={`/programmes/${programme.slug}`}>{programme.title}</Link>
        </h2>
        {programme.summary ? (
          <p className={styles.summary}>{programme.summary}</p>
        ) : null}
        <Link className={styles.more} href={`/programmes/${programme.slug}`}>
          Learn more →
        </Link>
      </div>
    </li>
  );
}
