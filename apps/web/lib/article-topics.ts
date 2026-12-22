export type ArticleTopic = {
  id: string;
  label: string;
  href: string;
  keywords: string[];
};

const HUB_KEYWORDS = [
  "youth hub",
  "youth hubs",
  "youth space",
  "youth spaces",
  "urban farm",
  "cso hub",
];

function tokens(value: string): string[] {
  return value
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((part) => part.length >= 3 && !STOP_WORDS.has(part));
}

const STOP_WORDS = new Set([
  "and",
  "the",
  "for",
  "with",
  "from",
  "youth",
]);

function keywordPattern(keyword: string): RegExp {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, "i");
}

export function programmeTopic(programme: {
  title: string;
  slug: string;
}): ArticleTopic {
  const keywords = new Set([
    programme.slug.replace(/-/g, " "),
    programme.title.toLowerCase(),
    ...tokens(programme.title),
    ...tokens(programme.slug),
  ]);
  if (programme.slug === "ycr") {
    keywords.add("climate");
    keywords.add("greener");
    keywords.add("seedling");
  }
  if (programme.slug === "gap") {
    keywords.add("budget");
    keywords.add("governance");
  }
  if (programme.slug === "c4d") {
    keywords.add("journalism");
    keywords.add("media");
  }
  return {
    id: programme.slug,
    label: programme.title,
    href: `/programmes/${programme.slug}`,
    keywords: [...keywords],
  };
}

export function youthHubTopic(): ArticleTopic {
  return {
    id: "youth-hubs",
    label: "Youth Hubs",
    href: "/youth-spaces",
    keywords: HUB_KEYWORDS,
  };
}

export function articleHaystack(article: {
  title: string;
  excerpt: string | null;
  body?: string;
}): string {
  return `${article.title} ${article.excerpt ?? ""} ${article.body ?? ""}`.toLowerCase();
}

export function articleMatchesTopic(
  article: { title: string; excerpt: string | null; body?: string },
  topic: ArticleTopic,
): boolean {
  const haystack = articleHaystack(article);
  return topic.keywords.some((keyword) => keywordPattern(keyword).test(haystack));
}

export function inferArticleTopic(
  article: { title: string; excerpt: string | null; body?: string },
  topics: ArticleTopic[],
): ArticleTopic | null {
  let best: ArticleTopic | null = null;
  let bestScore = 0;
  for (const topic of topics) {
    const score = topic.keywords
      .filter((keyword) => keywordPattern(keyword).test(articleHaystack(article)))
      .reduce((sum, keyword) => sum + keyword.length, 0);
    if (score > bestScore) {
      best = topic;
      bestScore = score;
    }
  }
  return best;
}
