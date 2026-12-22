import Link from "next/link";
import type { ArticleTopic } from "@/lib/article-topics";
import styles from "./news-filters.module.css";

type Props = {
  topics: ArticleTopic[];
  activeId?: string;
};

export function NewsFilters({ topics, activeId }: Props) {
  return (
    <nav className={styles.nav} aria-label="Filter stories by programme">
      <ul className={styles.list}>
        <li>
          <Link
            href="/news"
            className={!activeId ? styles.active : styles.pill}
            aria-current={!activeId ? "page" : undefined}
          >
            All
          </Link>
        </li>
        {topics.map((topic) => {
          const active = topic.id === activeId;
          return (
            <li key={topic.id}>
              <Link
                href={`/news?programme=${topic.id}`}
                className={active ? styles.active : styles.pill}
                aria-current={active ? "page" : undefined}
              >
                {topic.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
