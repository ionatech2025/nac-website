import { listPublishedYouthHubs } from "@repo/database";
import { listProgrammes } from "./programmes-data";
import {
  inferArticleTopic,
  programmeTopic,
  youthHubTopic,
  type ArticleTopic,
} from "./article-topics";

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
