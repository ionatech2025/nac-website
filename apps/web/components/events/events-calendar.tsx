"use client";

import { useMemo } from "react";
import {
  eachDateKey,
  eventIsPast,
  formatFocusLabel,
  shiftFocus,
  toDateKey,
  weekDays,
  type CalendarView,
} from "@/lib/events-calendar";
import type { PublicEvent } from "@/lib/events-data";
import { MonthView, RangeView, YearView } from "./calendar-views";
import styles from "./events-calendar.module.css";

type Props = {
  events: PublicEvent[];
  view: CalendarView;
  focus: Date;
  onViewChange: (view: CalendarView) => void;
  onFocusChange: (date: Date) => void;
  onOpen: (event: PublicEvent) => void;
};

const VIEWS: { id: CalendarView; label: string }[] = [
  { id: "month", label: "Month" },
  { id: "week", label: "Week" },
  { id: "day", label: "Day" },
  { id: "year", label: "Year" },
];

export function EventsCalendar({
  events,
  view,
  focus,
  onViewChange,
  onFocusChange,
  onOpen,
}: Props) {
  const active = useMemo(
    () => events.filter((event) => !eventIsPast(event.endAt)),
    [events],
  );

  const byDay = useMemo(() => {
    const map = new Map<string, PublicEvent[]>();
    for (const event of active) {
      for (const key of eachDateKey(event.startAt, event.endAt, event.timezone)) {
        const list = map.get(key) ?? [];
        list.push(event);
        map.set(key, list);
      }
    }
    return map;
  }, [active]);

  function go(direction: -1 | 1) {
    onFocusChange(shiftFocus(view, focus, direction));
  }

  return (
    <section className={styles.calendar} aria-label="Events calendar">
      <div className={styles.toolbar}>
        <div className={styles.views} role="tablist" aria-label="Calendar view">
          {VIEWS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={view === item.id}
              className={view === item.id ? styles.viewActive : styles.view}
              onClick={() => onViewChange(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className={styles.nav}>
          <button type="button" className={styles.navBtn} onClick={() => go(-1)}>
            Previous
          </button>
          <p className={styles.focusLabel}>{formatFocusLabel(view, focus)}</p>
          <button type="button" className={styles.navBtn} onClick={() => go(1)}>
            Next
          </button>
        </div>
      </div>

      {view === "month" ? (
        <MonthView focus={focus} events={active} onOpen={onOpen} />
      ) : null}
      {view === "week" ? (
        <RangeView days={weekDays(focus)} byDay={byDay} onOpen={onOpen} />
      ) : null}
      {view === "day" ? (
        <RangeView days={[focus]} byDay={byDay} onOpen={onOpen} />
      ) : null}
      {view === "year" ? (
        <YearView
          year={focus.getFullYear()}
          byDay={byDay}
          onSelectMonth={(date) => {
            onFocusChange(date);
            onViewChange("month");
          }}
        />
      ) : null}
      <p className={styles.hint}>Showing events that have not ended. Focus: {toDateKey(focus)}</p>
    </section>
  );
}
