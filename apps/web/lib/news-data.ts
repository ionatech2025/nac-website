/**
 * News/articles (E07) — published articles from `@repo/database`.
 */

import {
  getPublishedArticleBySlug,
  listPublishedArticles,
  listPublishedArticlesPage,
  mediaVariantUrl,
} from "@repo/database";
import { articleReadMinutes } from "./article-structure";
import {
  articleMatchesTopic,
  type ArticleTopic,
} from "./article-topics";

export type ArticleImage = {
  url: string;
  altText: string;
};

export type ArticleListItem = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  publishedAt: string | null;
  coverImage: ArticleImage | null;
  readMinutes: number;
};

export type ArticleDetail = ArticleListItem & {
  body: string;
  author: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  ogImage: ArticleImage | null;
};

export type ArticlesPage = {
  items: ArticleListItem[];
  page: number;
  pageSize: number;
  total: number;
  pageCount: number;
};

type ArticleRow = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  body: string;
  publishedAt: Date | null;
  coverImage: {
    url: string;
    altText: string | null;
    thumbUrl?: string | null;
    mediumUrl?: string | null;
  } | null;
};

function toImage(
  media: {
    url: string;
    altText: string | null;
    thumbUrl?: string | null;
    mediumUrl?: string | null;
  } | null,
  fallbackAlt: string,
): ArticleImage | null {
  if (!media) return null;
  return {
    url: mediaVariantUrl(media, "medium"),
    altText: media.altText?.trim() || fallbackAlt,
  };
}

function toListItem(article: ArticleRow): ArticleListItem {
  return {
    id: article.id,
    title: article.title,
    slug: article.slug,
    excerpt: article.excerpt?.trim() || null,
    publishedAt: article.publishedAt?.toISOString() ?? null,
    coverImage: toImage(article.coverImage, article.title),
    readMinutes: articleReadMinutes(article.body),
  };
}

/** Paged listing (FE-E7-01), newest first. */
export async function listArticlesPage(request: {
  page?: number;
  pageSize?: number;
} = {}): Promise<ArticlesPage> {
  const page = await listPublishedArticlesPage(request);
  return {
    items: page.items.map(toListItem),
    page: page.page,
    pageSize: page.pageSize,
    total: page.total,
    pageCount: page.pageCount,
  };
}

/** Index listing with optional topic filter. */
export async function listArticlesIndex(request: {
  page?: number;
  pageSize?: number;
  topic?: ArticleTopic | null;
} = {}): Promise<ArticlesPage & { featured: ArticleListItem | null }> {
  const pageSize = request.pageSize ?? 12;
  const page = Math.max(1, request.page ?? 1);
  const rows = (await listPublishedArticles(100)).filter((article) =>
    request.topic
      ? articleMatchesTopic(
          {
            title: article.title,
            excerpt: article.excerpt,
            body: article.body,
          },
          request.topic,
        )
      : true,
  );
  const featuredRow = page === 1 ? rows[0] ?? null : null;
  const rest = featuredRow ? rows.slice(1) : rows;
  const start = (page - 1) * pageSize;
  const items = rest.slice(start, start + pageSize).map(toListItem);
  const total = rest.length;
  return {
    featured: featuredRow ? toListItem(featuredRow) : null,
    items,
    page,
    pageSize,
    total,
    pageCount: Math.max(1, Math.ceil(total / pageSize) || 1),
  };
}

export async function listRelatedArticles(
  slug: string,
  topic: ArticleTopic | null,
  limit = 3,
): Promise<ArticleListItem[]> {
  const rows = await listPublishedArticles(50);
  const related = rows.filter((article) => {
    if (article.slug === slug) return false;
    if (!topic) return true;
    return articleMatchesTopic(
      { title: article.title, excerpt: article.excerpt, body: article.body },
      topic,
    );
  });
  const pool = related.length > 0 ? related : rows.filter((article) => article.slug !== slug);
  return pool.slice(0, limit).map(toListItem);
}

/** Detail (FE-E7-02): null unless published. */
export async function getArticleBySlug(
  slug: string,
): Promise<ArticleDetail | null> {
  const article = await getPublishedArticleBySlug(slug);
  if (!article) return null;
  return {
    ...toListItem(article),
    body: article.body,
    author: article.author?.trim() || null,
    seoTitle: article.seoTitle?.trim() || null,
    seoDescription: article.seoDescription?.trim() || null,
    ogImage: toImage(article.ogImage, article.title),
  };
}

/** Format published date for public UI (Africa/Kampala calendar day). */
export function formatArticleDate(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Kampala",
  }).format(date);
}
