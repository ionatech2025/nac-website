"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  eventDateKey,
  eventIsPast,
  parseFocusDate,
  parseView,
  type CalendarView,
} from "@/lib/events-calendar";
import type { PublicEvent } from "@/lib/events-data";
import { EventsCalendar } from "./events-calendar";
import { EventsRail } from "./events-rail";
import { PastEventDialog } from "./past-event-dialog";
import styles from "./events-board.module.css";

type Props = {
  events: PublicEvent[];
  upcoming: PublicEvent[];
  past: PublicEvent[];
  initialView?: string;
  initialDate?: string;
};

export function EventsBoard({
  events,
  upcoming,
  past,
  initialView,
  initialDate,
}: Props) {
  const router = useRouter();
  const [view, setView] = useState<CalendarView>(parseView(initialView));
  const [focus, setFocus] = useState(() => parseFocusDate(initialDate));
  const [closed, setClosed] = useState<PublicEvent | null>(null);

  function openOnCalendar(event: PublicEvent) {
    if (eventIsPast(event.endAt)) {
      setClosed(event);
      return;
    }
    router.push(`/events/${event.slug}`);
  }

  function showOnCalendar(event: PublicEvent) {
    const key = eventDateKey(event.startAt, event.timezone);
    setFocus(parseFocusDate(key));
    setView("month");
    if (typeof window !== "undefined") {
      const url = `/events?date=${key}`;
      window.history.replaceState(null, "", url);
      document.getElementById("events-calendar")?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }

  return (
    <div className={styles.board}>
      <div id="events-calendar">
        <EventsCalendar
          events={events}
          view={view}
          focus={focus}
          onViewChange={setView}
          onFocusChange={setFocus}
          onOpen={openOnCalendar}
        />
      </div>
      <EventsRail
        upcoming={upcoming}
        past={past}
        onUpcoming={showOnCalendar}
        onPast={setClosed}
      />
      <PastEventDialog event={closed} onClose={() => setClosed(null)} />
    </div>
  );
}
