import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleDetailView } from "@/components/news/article-detail";
import {
  listArticleTopics,
  resolveArticlePartners,
  topicForArticle,
} from "@/lib/article-page-data";
import { structureArticleBody } from "@/lib/article-structure";
import { getArticleBySlug, listRelatedArticles } from "@/lib/news-data";
import { publicPageMetadata } from "@/lib/page-metadata";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return { title: "Article" };

  const title = article.seoTitle?.trim() || article.title;
  const description =
    article.seoDescription?.trim() || article.excerpt || undefined;
  const shareImage = article.ogImage ?? article.coverImage;

  return publicPageMetadata({
    title,
    description,
    path: `/news/${article.slug}`,
    type: "article",
    image: shareImage
      ? { url: shareImage.url, alt: shareImage.altText }
      : null,
  });
}

export default async function ArticleDetailPage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  const topics = await listArticleTopics();
  const topic = topicForArticle(article, topics);
  const structured = structureArticleBody(article.body);
  const [partners, related] = await Promise.all([
    resolveArticlePartners(structured.partners),
    listRelatedArticles(article.slug, topic),
  ]);

  return (
    <ArticleDetailView
      article={article}
      topic={topic}
      partners={partners}
      related={related}
    />
  );
}
