import Link from "next/link";
import styles from "./news-pagination.module.css";

type Props = {
  page: number;
  pageCount: number;
  programme?: string;
};

function hrefFor(page: number, programme?: string): string {
  const params = new URLSearchParams();
  if (programme) params.set("programme", programme);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/news?${query}` : "/news";
}

export function NewsPagination({ page, pageCount, programme }: Props) {
  if (pageCount <= 1) return null;

  const prev = page > 1 ? page - 1 : null;
  const next = page < pageCount ? page + 1 : null;

  return (
    <nav className={styles.nav} aria-label="News pages">
      {prev ? (
        <Link className={styles.link} href={hrefFor(prev, programme)} rel="prev">
          Previous
        </Link>
      ) : (
        <span className={styles.disabled}>Previous</span>
      )}
      <p className={styles.status}>
        Page {page} of {pageCount}
      </p>
      {next ? (
        <Link className={styles.link} href={hrefFor(next, programme)} rel="next">
          Next
        </Link>
      ) : (
        <span className={styles.disabled}>Next</span>
      )}
    </nav>
  );
}
