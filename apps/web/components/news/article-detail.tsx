import Image from "next/image";
import Link from "next/link";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { ShareLinks } from "@/components/share-links";
import { authorInitials } from "@/lib/article-structure";
import type { ArticleTopic } from "@/lib/article-topics";
import {
  formatArticleDate,
  type ArticleDetail as ArticleDetailType,
  type ArticleListItem,
} from "@/lib/news-data";
import { ArticleBody } from "./article-body";
import { ArticleRelated } from "./article-related";
import styles from "./article-detail.module.css";

type Props = {
  article: ArticleDetailType;
  topic: ArticleTopic | null;
  related: ArticleListItem[];
};

export function ArticleDetailView({ article, topic, related }: Props) {
  const dateLabel = formatArticleDate(article.publishedAt);
  const cover = article.coverImage;

  return (
    <article className={styles.page}>
      <PageBreadcrumbs
        items={[
          { href: "/news", label: "Blogs & News" },
          ...(topic ? [{ href: topic.href, label: topic.label }] : []),
          { label: article.title },
        ]}
      />

      {topic ? (
        <Link className={styles.pill} href={topic.href}>
          {topic.label}
        </Link>
      ) : null}

      <h1 className={styles.title}>{article.title}</h1>

      <div className={styles.byline}>
        {article.author ? (
          <span className={styles.avatar} aria-hidden="true">
            {authorInitials(article.author)}
          </span>
        ) : null}
        <div>
          {article.author ? <p className={styles.author}>{article.author}</p> : null}
          <p className={styles.meta}>
            {dateLabel ? (
              <time dateTime={article.publishedAt ?? undefined}>{dateLabel}</time>
            ) : null}
            <span>{article.readMinutes} min read</span>
          </p>
        </div>
      </div>

      <ShareLinks path={`/news/${article.slug}`} title={article.title} sticky />

      {cover ? (
        <figure className={styles.hero}>
          <Image
            src={cover.url}
            alt={cover.altText}
            width={960}
            height={540}
            className={styles.heroImage}
            sizes="(max-width: 900px) 100vw, 900px"
            priority
          />
        </figure>
      ) : null}

      <ArticleBody text={article.body} />
      <ArticleRelated articles={related} />

      <aside className={styles.cta}>
        <h2>Get involved</h2>
        <p>Partner with NAC, support youth-led work, or explore current opportunities.</p>
        <div className={styles.ctaActions}>
          <Link href="/get-involved#partner">Partner with us</Link>
          <Link href="/get-involved">Get involved</Link>
        </div>
      </aside>
    </article>
  );
}
