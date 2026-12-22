import styles from "./news.module.css";
import skeleton from "@/components/news/news-skeleton.module.css";

export default function NewsLoading() {
  return (
    <div className={styles.page} role="status" aria-live="polite">
      <p className={styles.eyebrow}>Media Center</p>
      <div className={skeleton.hero} />
      <div className={skeleton.grid}>
        <div className={skeleton.card} />
        <div className={skeleton.card} />
        <div className={skeleton.card} />
      </div>
      <span className={skeleton.sr}>Loading stories</span>
    </div>
  );
}
