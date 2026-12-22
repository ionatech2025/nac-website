import type { ArticleListItem } from "@/lib/news-data";
import { ArticleCard } from "./article-card";
import styles from "./article-related.module.css";

type Props = {
  articles: ArticleListItem[];
};

export function ArticleRelated({ articles }: Props) {
  if (articles.length === 0) return null;

  return (
    <section className={styles.section} aria-labelledby="related-heading">
      <h2 id="related-heading">Related stories</h2>
      <ul className={styles.grid}>
        {articles.map((article) => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </ul>
    </section>
  );
}
