import Link from "next/link";
import styles from "./page-breadcrumbs.module.css";

export type BreadcrumbItem = {
  href?: string;
  label: string;
};

type Props = {
  items: BreadcrumbItem[];
  tone?: "default" | "onDark";
};

export function PageBreadcrumbs({ items, tone = "default" }: Props) {
  const trail = [{ href: "/", label: "Home" }, ...items];

  return (
    <nav
      className={tone === "onDark" ? `${styles.nav} ${styles.onDark}` : styles.nav}
      aria-label="Breadcrumb"
    >
      <ol className={styles.list}>
        {trail.map((item, index) => {
          const last = index === trail.length - 1;
          return (
            <li key={`${item.label}-${index}`} className={styles.item}>
              {index > 0 ? (
                <span className={styles.sep} aria-hidden="true">
                  /
                </span>
              ) : null}
              {item.href && !last ? (
                <Link href={item.href}>{item.label}</Link>
              ) : (
                <span aria-current={last ? "page" : undefined}>{item.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
