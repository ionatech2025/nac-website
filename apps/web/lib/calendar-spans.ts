import {
  eachDateKey,
  eventIsPast,
  toDateKey,
} from "./events-calendar";
import type { PublicEvent } from "./events-data";

export type CalendarSpan = {
  event: PublicEvent;
  colStart: number;
  colEnd: number;
  lane: number;
  continuesBefore: boolean;
  continuesAfter: boolean;
};

/** Google-style bars for one week: multi-day events share a lane across columns. */
export function spansForWeek(
  days: Date[],
  events: PublicEvent[],
  now = Date.now(),
): CalendarSpan[] {
  const keys = days.map(toDateKey);
  const first = keys[0];
  const last = keys[keys.length - 1];
  if (!first || !last) return [];
  const index = new Map(keys.map((key, i) => [key, i]));

  const placed: CalendarSpan[] = [];
  const laneEnds: number[] = [];

  const overlapping = events
    .filter((event) => !eventIsPast(event.endAt, now))
    .map((event) => {
      const spanKeys = eachDateKey(event.startAt, event.endAt, event.timezone);
      let colStart = keys.length;
      let colEnd = -1;
      let continuesBefore = false;
      let continuesAfter = false;
      for (const key of spanKeys) {
        const at = index.get(key);
        if (at === undefined) {
          if (key < first) continuesBefore = true;
          if (key > last) continuesAfter = true;
        } else {
          colStart = Math.min(colStart, at);
          colEnd = Math.max(colEnd, at);
        }
      }
      return { event, colStart, colEnd, continuesBefore, continuesAfter };
    })
    .filter((item) => item.colEnd >= 0)
    .sort(
      (a, b) =>
        a.colStart - b.colStart || b.colEnd - b.colStart - (a.colEnd - a.colStart),
    );

  for (const item of overlapping) {
    let lane = laneEnds.findIndex((end) => end < item.colStart);
    if (lane < 0) {
      lane = laneEnds.length;
      laneEnds.push(item.colEnd);
    } else {
      laneEnds[lane] = item.colEnd;
    }
    placed.push({ ...item, lane });
  }

  return placed;
}
