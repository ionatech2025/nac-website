import Image from "next/image";
import Link from "next/link";
import type { YouthHubCard } from "@/lib/youth-spaces-data";
import styles from "./hub-card.module.css";

type Props = {
  hub: YouthHubCard;
};

export function HubCard({ hub }: Props) {
  const href = `/youth-spaces/${hub.slug}`;

  return (
    <li className={styles.item}>
      <article className={styles.card}>
        <Link href={href} className={styles.mediaLink}>
          <div className={styles.media}>
            {hub.image ? (
              <Image
                src={hub.image.url}
                alt={hub.image.altText}
                width={640}
                height={400}
                className={styles.image}
                sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw"
              />
            ) : (
              <div className={styles.placeholder} aria-hidden="true" />
            )}
          </div>
        </Link>
        <div className={styles.copy}>
          <h2 className={styles.title}>
            <Link href={href}>{hub.name}</Link>
          </h2>
          {hub.excerpt ? <p className={styles.excerpt}>{hub.excerpt}</p> : null}
          <Link className={styles.more} href={href}>
            Explore hub
          </Link>
        </div>
      </article>
    </li>
  );
}
