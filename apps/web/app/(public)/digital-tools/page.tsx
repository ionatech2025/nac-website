import type { Metadata } from "next";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { ExternalLink } from "@/components/external-link";
import { EmptyState } from "@/components/content-states";
import { publicPageMetadata } from "@/lib/page-metadata";
import { listPublishedDigitalTools } from "@repo/database";
import styles from "./digital-tools.module.css";

export const metadata: Metadata = publicPageMetadata({
  title: "Digital Tools",
  description:
    "Partner platforms and digital tools that extend Network for Active Citizens’ work.",
  path: "/digital-tools",
});

export default async function DigitalToolsPage() {
  const tools = await listPublishedDigitalTools();

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <PageBreadcrumbs tone="onDark" items={[{ label: "Digital Tools" }]} />
          <p className={styles.eyebrow}>Resources</p>
          <h1 className={styles.title}>Digital Tools</h1>
          <p className={styles.lead}>
            Platforms that extend NAC’s programmes — budgeting, local
            governance, and other partner tools published by our team.
          </p>
        </div>
      </header>

      <div className={styles.body}>
        {tools.length === 0 ? (
          <EmptyState
            title="No digital tools yet"
            message="Published tools will appear here when they are added in site settings."
          />
        ) : (
          <ul className={styles.grid}>
            {tools.map((tool) => (
              <li key={tool.id} className={styles.card}>
                <h2 className={styles.cardTitle}>{tool.name}</h2>
                {tool.description ? (
                  <p className={styles.cardCopy}>{tool.description}</p>
                ) : null}
                <ExternalLink href={tool.url} className={styles.cta}>
                  Open {tool.name}
                </ExternalLink>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
