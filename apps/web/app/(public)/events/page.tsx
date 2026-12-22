import type { Metadata } from "next";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { EventsBoard } from "@/components/events/events-board";
import {
  listAllPublicEvents,
  listPastEvents,
  listUpcomingEvents,
} from "@/lib/events-data";
import { publicPageMetadata } from "@/lib/page-metadata";
import styles from "./events.module.css";

export const metadata: Metadata = publicPageMetadata({
  title: "Events",
  description:
    "Browse NAC events in month, week, day and year views, and see what is coming next.",
  path: "/events",
});

type Props = {
  searchParams: Promise<{ view?: string; date?: string }>;
};

export default async function EventsPage({ searchParams }: Props) {
  const params = await searchParams;
  const [upcoming, past, all] = await Promise.all([
    listUpcomingEvents(12),
    listPastEvents(8),
    listAllPublicEvents(),
  ]);

  return (
    <section className={styles.page} aria-labelledby="events-heading">
      <PageBreadcrumbs items={[{ label: "Events" }]} />
      <p className={styles.eyebrow}>Network for Active Citizens</p>
      <h1 id="events-heading" className={styles.title}>
        Events
      </h1>
      <p className={styles.lead}>
        Calendar views for upcoming activity across the network. Times are shown
        in Africa/Kampala unless noted otherwise.
      </p>
      <EventsBoard
        events={all}
        upcoming={upcoming}
        past={past}
        initialView={params.view}
        initialDate={params.date}
      />
    </section>
  );
}
