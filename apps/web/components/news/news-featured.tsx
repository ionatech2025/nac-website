import Image from "next/image";
import Link from "next/link";
import {
  formatArticleDate,
  type ArticleListItem,
} from "@/lib/news-data";
import styles from "./news-featured.module.css";

type Props = {
  article: ArticleListItem;
  badge?: string | null;
};

export function NewsFeatured({ article, badge }: Props) {
  const dateLabel = formatArticleDate(article.publishedAt);

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        {article.coverImage ? (
          <Image
            src={article.coverImage.url}
            alt={article.coverImage.altText}
            width={960}
            height={540}
            className={styles.image}
            sizes="(max-width: 900px) 100vw, 50vw"
            priority
          />
        ) : (
          <div className={styles.fallback} aria-hidden="true" />
        )}
      </div>
      <div className={styles.copy}>
        {badge ? <p className={styles.badge}>{badge}</p> : null}
        <h2 className={styles.title}>
          <Link href={`/news/${article.slug}`}>{article.title}</Link>
        </h2>
        {article.excerpt ? <p className={styles.excerpt}>{article.excerpt}</p> : null}
        <p className={styles.meta}>
          {dateLabel ? <span>{dateLabel}</span> : null}
          <span>{article.readMinutes} min read</span>
        </p>
        <Link className={styles.cta} href={`/news/${article.slug}`}>
          Read story
        </Link>
      </div>
    </article>
  );
}
