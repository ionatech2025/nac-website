import type { Metadata } from "next";
import Link from "next/link";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { PastEventsList } from "@/components/events/past-events-list";
import { listPastEventsPage } from "@/lib/events-data";
import { publicPageMetadata } from "@/lib/page-metadata";
import styles from "../events.module.css";

export const metadata: Metadata = publicPageMetadata({
  title: "Past events",
  description: "Archive of past Network for Active Citizens events.",
  path: "/events/archive",
});

type Props = {
  searchParams: Promise<{ page?: string }>;
};

export default async function PastEventsArchivePage({ searchParams }: Props) {
  const { page } = await searchParams;
  const result = await listPastEventsPage({ page: Number(page) || 1 });

  return (
    <section className={styles.page} aria-labelledby="archive-heading">
      <PageBreadcrumbs
        items={[
          { href: "/events", label: "Events" },
          { label: "Past events" },
        ]}
      />
      <p className={styles.eyebrow}>Network for Active Citizens</p>
      <h1 id="archive-heading" className={styles.title}>
        Past events
      </h1>
      <p className={styles.lead}>
        Events that have already ended remain browsable here, separate from
        upcoming activity.
      </p>
      <p className={styles.back}>
        <Link href="/events">← Back to events calendar</Link>
      </p>
      <PastEventsList
        events={result.items}
        page={result.page}
        pageCount={result.pageCount}
      />
    </section>
  );
}
