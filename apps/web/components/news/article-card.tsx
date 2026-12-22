import Image from "next/image";
import Link from "next/link";
import {
  formatArticleDate,
  type ArticleListItem,
} from "@/lib/news-data";
import styles from "./article-card.module.css";

type Props = {
  article: ArticleListItem;
  badge?: string | null;
};

export function ArticleCard({ article, badge }: Props) {
  const dateLabel = formatArticleDate(article.publishedAt);

  return (
    <li className={styles.item}>
      <Link href={`/news/${article.slug}`} className={styles.mediaLink}>
        {article.coverImage ? (
          <div className={styles.media}>
            <Image
              src={article.coverImage.url}
              alt={article.coverImage.altText}
              width={640}
              height={360}
              className={styles.image}
              sizes="(max-width: 800px) 100vw, 360px"
            />
          </div>
        ) : (
          <div className={styles.mediaFallback} aria-hidden="true" />
        )}
      </Link>
      <div className={styles.copy}>
        {badge ? <p className={styles.badge}>{badge}</p> : null}
        <h2 className={styles.title}>
          <Link href={`/news/${article.slug}`}>{article.title}</Link>
        </h2>
        {article.excerpt ? (
          <p className={styles.excerpt}>{article.excerpt}</p>
        ) : null}
        <p className={styles.meta}>
          {dateLabel ? <span>{dateLabel}</span> : null}
          <span>{article.readMinutes} min read</span>
        </p>
      </div>
    </li>
  );
}
