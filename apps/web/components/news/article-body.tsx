import type { ArticleBlock } from "@/lib/article-structure";
import styles from "./article-body.module.css";

type Props = {
  blocks: ArticleBlock[];
};

export function ArticleBody({ blocks }: Props) {
  if (blocks.length === 0) return null;

  return (
    <div className={styles.body}>
      {blocks.map((block, index) => {
        if (block.type === "kicker") {
          return (
            <p key={index} className={styles.kicker}>
              {block.text}
            </p>
          );
        }
        if (block.type === "heading") {
          return (
            <h2 key={index} className={styles.heading}>
              {block.text}
            </h2>
          );
        }
        if (block.type === "caption") {
          return (
            <p key={index} className={styles.caption}>
              {block.text}
            </p>
          );
        }
        if (block.type === "list") {
          return (
            <ul key={index} className={styles.list}>
              {block.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={index} className={styles.paragraph}>
            {block.text}
          </p>
        );
      })}
    </div>
  );
}
