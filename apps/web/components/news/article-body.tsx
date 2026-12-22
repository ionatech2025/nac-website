import { RichText } from "@/lib/rich-text-view";
import styles from "./article-body.module.css";

type Props = {
  text: string;
};

export function ArticleBody({ text }: Props) {
  return <RichText text={text} className={styles.body} />;
}
