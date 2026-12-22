import skeleton from "@/components/news/news-skeleton.module.css";

export default function ArticleLoading() {
  return (
    <div className={skeleton.article} role="status" aria-live="polite">
      <div className={skeleton.line} />
      <div className={skeleton.title} />
      <div className={skeleton.meta} />
      <div className={skeleton.cover} />
      <div className={skeleton.grid}>
        <div className={skeleton.card} />
        <div className={skeleton.card} />
        <div className={skeleton.card} />
      </div>
      <span className={skeleton.sr}>Loading story</span>
    </div>
  );
}
