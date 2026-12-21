import { spansForWeek } from "@/lib/calendar-spans";
import { monthGrid, toDateKey } from "@/lib/events-calendar";
import type { PublicEvent } from "@/lib/events-data";
import styles from "./events-calendar.module.css";

type DayMap = Map<string, PublicEvent[]>;

function weeksOf(days: Date[]): Date[][] {
  const rows: Date[][] = [];
  for (let i = 0; i < days.length; i += 7) rows.push(days.slice(i, i + 7));
  return rows;
}

export function MonthView({
  focus,
  events,
  onOpen,
}: {
  focus: Date;
  events: PublicEvent[];
  onOpen: (event: PublicEvent) => void;
}) {
  const days = monthGrid(focus);
  const month = focus.getMonth();

  return (
    <div className={styles.month} role="grid" aria-label="Month view">
      <div className={styles.weekdays} role="row">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div key={day} className={styles.weekday} role="columnheader">
            {day}
          </div>
        ))}
      </div>
      {weeksOf(days).map((week) => {
        const spans = spansForWeek(week, events);
        const lanes = spans.reduce((max, span) => Math.max(max, span.lane), -1) + 1;
        const weekKey = toDateKey(week[0] ?? focus);
        return (
          <div key={weekKey} className={styles.week}>
            <div className={styles.weekNums}>
              {week.map((day) => {
                const outside = day.getMonth() !== month;
                return (
                  <div
                    key={toDateKey(day)}
                    className={outside ? styles.dayOutside : styles.day}
                    role="gridcell"
                  >
                    <span className={styles.dayNum}>{day.getDate()}</span>
                  </div>
                );
              })}
            </div>
            {Array.from({ length: lanes }, (_, lane) => (
              <div key={lane} className={styles.lane}>
                {spans
                  .filter((span) => span.lane === lane)
                  .map((span) => (
                    <button
                      key={span.event.id}
                      type="button"
                      className={
                        span.event.cancelled ? styles.barCancelled : styles.bar
                      }
                      style={{
                        gridColumn: `${span.colStart + 1} / ${span.colEnd + 2}`,
                      }}
                      onClick={() => onOpen(span.event)}
                    >
                      {span.continuesBefore ? "← " : ""}
                      {span.event.cancelled ? "Cancelled · " : ""}
                      {span.event.title}
                      {span.continuesAfter ? " →" : ""}
                    </button>
                  ))}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

export function RangeView({
  days,
  byDay,
  onOpen,
}: {
  days: Date[];
  byDay: DayMap;
  onOpen: (event: PublicEvent) => void;
}) {
  return (
    <ul className={styles.range}>
      {days.map((day) => {
        const key = toDateKey(day);
        const items = byDay.get(key) ?? [];
        const heading = new Intl.DateTimeFormat("en-GB", {
          weekday: "long",
          day: "numeric",
          month: "short",
        }).format(day);
        return (
          <li key={key} className={styles.rangeDay}>
            <h3 className={styles.rangeHeading}>{heading}</h3>
            {items.length === 0 ? (
              <p className={styles.muted}>No events</p>
            ) : (
              <ul className={styles.rangeEvents}>
                {items.map((event) => (
                  <li key={event.id}>
                    <button type="button" onClick={() => onOpen(event)}>
                      {event.cancelled ? (
                        <span className={styles.cancelled}>Cancelled</span>
                      ) : null}
                      {event.title}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function YearView({
  year,
  byDay,
  onSelectMonth,
}: {
  year: number;
  byDay: DayMap;
  onSelectMonth: (date: Date) => void;
}) {
  return (
    <ul className={styles.year}>
      {Array.from({ length: 12 }, (_, month) => {
        const label = new Intl.DateTimeFormat("en-GB", { month: "long" }).format(
          new Date(year, month, 1),
        );
        let count = 0;
        for (const [key, items] of byDay) {
          if (key.startsWith(`${year}-${String(month + 1).padStart(2, "0")}`)) {
            count += items.length;
          }
        }
        return (
          <li key={month}>
            <button
              type="button"
              className={styles.yearMonth}
              onClick={() => onSelectMonth(new Date(year, month, 1, 12))}
            >
              <span>{label}</span>
              <span className={styles.muted}>
                {count} event{count === 1 ? "" : "s"}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
