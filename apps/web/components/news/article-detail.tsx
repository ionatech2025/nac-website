import Image from "next/image";
import Link from "next/link";
import { ShareLinks } from "@/components/share-links";
import {
  authorInitials,
  structureArticleBody,
} from "@/lib/article-structure";
import type { ArticlePartner } from "@/lib/article-page-data";
import type { ArticleTopic } from "@/lib/article-topics";
import {
  formatArticleDate,
  type ArticleDetail as ArticleDetailType,
  type ArticleListItem,
} from "@/lib/news-data";
import { ArticleBody } from "./article-body";
import { ArticlePartners } from "./article-partners";
import { ArticleRelated } from "./article-related";
import styles from "./article-detail.module.css";

type Props = {
  article: ArticleDetailType;
  topic: ArticleTopic | null;
  partners: ArticlePartner[];
  related: ArticleListItem[];
};

export function ArticleDetailView({ article, topic, partners, related }: Props) {
  const dateLabel = formatArticleDate(article.publishedAt);
  const cover = article.coverImage;
  const structured = structureArticleBody(article.body);
  const storyBlocks = cover
    ? structured.blocks.filter((block) => block.type !== "caption")
    : structured.blocks;

  return (
    <article className={styles.page}>
      <nav className={styles.crumbs} aria-label="Breadcrumb">
        <Link href="/news">Blogs & News</Link>
        {topic ? (
          <>
            <span aria-hidden="true">/</span>
            <Link href={topic.href}>{topic.label}</Link>
          </>
        ) : (
          <>
            <span aria-hidden="true">/</span>
            <span>{article.title}</span>
          </>
        )}
      </nav>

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
          {structured.caption ? (
            <figcaption className={styles.figcaption}>{structured.caption}</figcaption>
          ) : null}
        </figure>
      ) : null}

      {structured.impact.length > 0 ? (
        <aside className={styles.impact} aria-labelledby="impact-heading">
          <h2 id="impact-heading">Key impact</h2>
          <ul>
            {structured.impact.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </aside>
      ) : null}

      <ArticleBody blocks={storyBlocks} />
      <ArticlePartners partners={partners} topic={topic} />
      <ShareLinks path={`/news/${article.slug}`} title={article.title} />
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
