import Link from "next/link";
import styles from "./news-media-strip.module.css";

const LINKS = [
  {
    href: "/galleries/newsic",
    title: "Newsic TV",
    copy: "Watch NAC programmes and field stories on video.",
  },
  {
    href: "/galleries/photos",
    title: "Photo galleries",
    copy: "Browse albums from hubs, forums and community action.",
  },
  {
    href: "/downloads",
    title: "Downloads",
    copy: "Read position papers, reports and other NAC publications.",
  },
] as const;

export function NewsMediaStrip() {
  return (
    <section className={styles.strip} aria-labelledby="news-media-heading">
      <h2 id="news-media-heading">More from the Media Center</h2>
      <ul className={styles.list}>
        {LINKS.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className={styles.card}>
              <span className={styles.title}>{item.title}</span>
              <span className={styles.copy}>{item.copy}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
