"use client";

import Link from "next/link";
import { formatEventWhen, type PublicEvent } from "@/lib/events-data";
import styles from "./events-rail.module.css";

type Props = {
  upcoming: PublicEvent[];
  past: PublicEvent[];
  onUpcoming: (event: PublicEvent) => void;
  onPast: (event: PublicEvent) => void;
};

export function EventsRail({ upcoming, past, onUpcoming, onPast }: Props) {
  return (
    <aside className={styles.rail} aria-label="Event lists">
      <section aria-labelledby="upcoming-events-heading">
        <div className={styles.header}>
          <h2 id="upcoming-events-heading" className={styles.title}>
            Upcoming
          </h2>
        </div>
        {upcoming.length === 0 ? (
          <p className={styles.empty}>No upcoming events right now.</p>
        ) : (
          <ul className={styles.list}>
            {upcoming.map((event) => (
              <li key={event.id}>
                <button
                  type="button"
                  className={styles.item}
                  onClick={() => onUpcoming(event)}
                >
                  <time dateTime={event.startAt}>{formatEventWhen(event)}</time>
                  <span className={styles.name}>
                    {event.cancelled ? "Cancelled · " : ""}
                    {event.title}
                  </span>
                  {event.location ? (
                    <span className={styles.location}>{event.location}</span>
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="past-events-heading">
        <div className={styles.header}>
          <h2 id="past-events-heading" className={styles.title}>
            Past events
          </h2>
          <Link className={styles.archive} href="/events/archive">
            Archive
          </Link>
        </div>
        {past.length === 0 ? (
          <p className={styles.empty}>No past events yet.</p>
        ) : (
          <ul className={styles.list}>
            {past.map((event) => (
              <li key={event.id}>
                <button
                  type="button"
                  className={styles.item}
                  onClick={() => onPast(event)}
                >
                  <time dateTime={event.startAt}>{formatEventWhen(event)}</time>
                  <span className={styles.name}>{event.title}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </aside>
  );
}
