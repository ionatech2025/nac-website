"use client";

import { useEffect } from "react";
import { formatEventWhen, type PublicEvent } from "@/lib/events-data";
import styles from "./past-event-dialog.module.css";

type Props = {
  event: PublicEvent | null;
  onClose: () => void;
};

export function PastEventDialog({ event, onClose }: Props) {
  useEffect(() => {
    if (!event) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [event, onClose]);

  if (!event) return null;

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="past-event-title"
        onClick={(e) => e.stopPropagation()}
      >
        <p className={styles.kicker}>Closed</p>
        <h2 id="past-event-title" className={styles.title}>
          {event.title}
        </h2>
        <p className={styles.when}>{formatEventWhen(event)}</p>
        <p className={styles.body}>
          This event has passed and is closed.
        </p>
        <button type="button" className={styles.close} onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
