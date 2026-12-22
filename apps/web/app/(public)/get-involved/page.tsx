import type { Metadata } from "next";
import Link from "next/link";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { publicPageMetadata } from "@/lib/page-metadata";
import styles from "./get-involved.module.css";

export const metadata: Metadata = publicPageMetadata({
  title: "Get Involved",
  description:
    "Partner with NAC, donate or support, or browse jobs, volunteering and other opportunities.",
  path: "/get-involved",
});

const SECTIONS = [
  {
    id: "partner",
    title: "Partner with Us",
    body: "Civil society organisations, networks and institutions can collaborate with NAC on programmes, advocacy and youth organising. Tell us how you want to work together.",
    cta: { href: "/contact", label: "Send a partnership inquiry" },
  },
  {
    id: "donate",
    title: "Donate / Support Us",
    body: "Your support helps NAC sustain youth hubs, programmes and network coordination across Uganda. Reach out for current ways to give or sponsor work.",
    cta: { href: "/contact", label: "Ask about supporting NAC" },
  },
  {
    id: "opportunities",
    title: "Opportunities",
    body: "Jobs, internships, volunteering, consultancies and other openings are listed in one place. Use the type filter on the Opportunities page to narrow the list.",
    cta: { href: "/opportunities", label: "Browse opportunities" },
  },
] as const;

export default function GetInvolvedPage() {
  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <PageBreadcrumbs tone="onDark" items={[{ label: "Get Involved" }]} />
          <p className={styles.eyebrow}>Network for Active Citizens</p>
          <h1 className={styles.title}>Get Involved</h1>
          <p className={styles.lead}>
            Partner, support, or explore open roles with NAC — filter by type on
            the Opportunities page.
          </p>
          <Link className={styles.heroCta} href="/opportunities">
            Browse all opportunities
          </Link>
        </div>
      </header>

      <div className={styles.body}>
        <ul className={styles.grid}>
          {SECTIONS.map((section) => (
            <li key={section.id} id={section.id} className={styles.card}>
              <h2 className={styles.cardTitle}>{section.title}</h2>
              <p className={styles.cardCopy}>{section.body}</p>
              <Link className={styles.cardCta} href={section.cta.href}>
                {section.cta.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
