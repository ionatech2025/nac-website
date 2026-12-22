import {
  listPublishedPartners,
  listPublishedYouthHubs,
  mediaVariantUrl,
} from "@repo/database";
import { listProgrammes } from "./programmes-data";
import {
  inferArticleTopic,
  programmeTopic,
  youthHubTopic,
  type ArticleTopic,
} from "./article-topics";

export type ArticlePartner = {
  name: string;
  href: string | null;
  logoUrl: string | null;
};

export async function listArticleTopics(): Promise<ArticleTopic[]> {
  const [programmes, hubs] = await Promise.all([
    listProgrammes(),
    listPublishedYouthHubs(1),
  ]);
  const topics = programmes.map(programmeTopic);
  if (hubs.length > 0) topics.push(youthHubTopic());
  return topics;
}

export function topicById(
  topics: ArticleTopic[],
  id: string | undefined,
): ArticleTopic | null {
  if (!id) return null;
  return topics.find((topic) => topic.id === id) ?? null;
}

export function topicForArticle(
  article: { title: string; excerpt: string | null; body?: string },
  topics: ArticleTopic[],
): ArticleTopic | null {
  return inferArticleTopic(article, topics);
}

export async function resolveArticlePartners(
  names: string[],
): Promise<ArticlePartner[]> {
  if (names.length === 0) return [];
  const published = await listPublishedPartners();
  return names.map((name) => {
    const needle = name.toLowerCase();
    const match = published.find((partner) => {
      const label = partner.name.toLowerCase();
      return label === needle || label.startsWith(needle) || needle.startsWith(label);
    });
    return {
      name: match?.name ?? name,
      href: match?.websiteUrl?.trim() || null,
      logoUrl: match?.logo ? mediaVariantUrl(match.logo, "medium") : null,
    };
  });
}
