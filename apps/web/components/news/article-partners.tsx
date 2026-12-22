import Image from "next/image";
import Link from "next/link";
import { ExternalLink } from "@/components/external-link";
import type { ArticlePartner } from "@/lib/article-page-data";
import type { ArticleTopic } from "@/lib/article-topics";
import styles from "./article-partners.module.css";

type Props = {
  partners: ArticlePartner[];
  topic: ArticleTopic | null;
};

export function ArticlePartners({ partners, topic }: Props) {
  if (partners.length === 0 && !topic) return null;

  return (
    <aside className={styles.card} aria-labelledby="partners-heading">
      <h2 id="partners-heading">Project & partners</h2>
      {topic ? (
        <p className={styles.programme}>
          Related programme: <Link href={topic.href}>{topic.label}</Link>
        </p>
      ) : null}
      {partners.length > 0 ? (
        <ul className={styles.list}>
          {partners.map((partner) => (
            <li key={partner.name} className={styles.item}>
              {partner.logoUrl ? (
                <Image
                  src={partner.logoUrl}
                  alt=""
                  width={72}
                  height={40}
                  className={styles.logo}
                />
              ) : null}
              {partner.href ? (
                <ExternalLink href={partner.href}>{partner.name}</ExternalLink>
              ) : (
                <span>{partner.name}</span>
              )}
            </li>
          ))}
        </ul>
      ) : null}
    </aside>
  );
}
