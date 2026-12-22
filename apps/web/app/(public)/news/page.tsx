import type { Metadata } from "next";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { MediaTabs } from "@/components/galleries/media-tabs";
import { ArticleList } from "@/components/news/article-list";
import { NewsFeatured } from "@/components/news/news-featured";
import { NewsFilters } from "@/components/news/news-filters";
import { NewsMediaStrip } from "@/components/news/news-media-strip";
import { listArticleTopics, topicById, topicForArticle } from "@/lib/article-page-data";
import { listArticlesIndex } from "@/lib/news-data";
import { publicPageMetadata } from "@/lib/page-metadata";
import styles from "./news.module.css";

export const metadata: Metadata = publicPageMetadata({
  title: "Blogs & News",
  description:
    "News and stories from the Network for Active Citizens across Uganda.",
  path: "/news",
});

type Props = {
  searchParams: Promise<{ page?: string; programme?: string }>;
};

export default async function NewsPage({ searchParams }: Props) {
  const { page: pageParam, programme } = await searchParams;
  const topics = await listArticleTopics();
  const topic = topicById(topics, programme);
  const result = await listArticlesIndex({
    page: Number(pageParam) || 1,
    topic,
  });
  const badges = Object.fromEntries(
    [...(result.featured ? [result.featured] : []), ...result.items].map((article) => [
      article.slug,
      topicForArticle(article, topics)?.label ?? "",
    ]),
  );

  return (
    <section className={styles.page} aria-labelledby="news-heading">
      <PageBreadcrumbs items={[{ label: "Blogs & News" }]} />
      <p className={styles.eyebrow}>Media Center</p>
      <h1 id="news-heading" className={styles.title}>
        Blogs & News
      </h1>
      <p className={styles.lead}>
        Stories and updates from youth organisers and partners across the NAC
        network.
      </p>
      <MediaTabs active="news" />
      <NewsFilters topics={topics} activeId={topic?.id} />
      {result.featured ? (
        <NewsFeatured
          article={result.featured}
          badge={badges[result.featured.slug] || topic?.label}
        />
      ) : null}
      {result.items.length > 0 || !result.featured ? (
        <ArticleList
          articles={result.items}
          page={result.page}
          pageCount={result.pageCount}
          programme={topic?.id}
          badges={badges}
        />
      ) : null}
      <NewsMediaStrip />
    </section>
  );
}
