"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import type { YouthHubSpace, YouthImage } from "@/lib/youth-spaces-data";
import { HubSpaceDialog } from "./hub-space-dialog";
import styles from "./hub-spaces.module.css";

type Props = {
  headingId: string;
  heading: string;
  hubName: string;
  spaces: YouthHubSpace[];
  sideImage: YouthImage | null;
};

export function HubSpaces({
  headingId,
  heading,
  hubName,
  spaces,
  sideImage,
}: Props) {
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const active = spaces.find((space) => space.slug === openSlug) ?? null;

  const close = useCallback(() => {
    setOpenSlug(null);
    if (typeof window !== "undefined" && window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  const openSpace = useCallback((slug: string) => {
    setOpenSlug(slug);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#space-${slug}`);
    }
  }, []);

  useEffect(() => {
    if (spaces.length === 0) return;
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash.startsWith("space-")) return;
    const slug = hash.slice("space-".length);
    if (spaces.some((space) => space.slug === slug)) setOpenSlug(slug);
  }, [spaces]);

  return (
    <>
      <div className={styles.board}>
        <div className={styles.listPane}>
          <h2 id={headingId} className={styles.heading}>
            {heading}
          </h2>
          {spaces.length === 0 ? (
            <p className={styles.empty}>No spaces published in this hub yet.</p>
          ) : (
            <ul className={styles.list}>
              {spaces.map((space) => {
                const open = space.slug === openSlug;
                return (
                  <li
                    key={space.id}
                    id={`space-${space.slug}`}
                    className={styles.item}
                  >
                    <button
                      type="button"
                      className={open ? styles.rowOpen : styles.row}
                      onClick={() => openSpace(space.slug)}
                      aria-haspopup="dialog"
                      aria-expanded={open}
                    >
                      <span className={styles.rowLabel}>{space.name}</span>
                      <span className={styles.rowCue} aria-hidden="true">
                        {open ? "−" : "+"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className={styles.mediaPane}>
          {sideImage ? (
            <Image
              src={sideImage.url}
              alt={sideImage.altText}
              width={720}
              height={960}
              className={styles.sideImage}
              sizes="(max-width: 900px) 100vw, 38vw"
            />
          ) : (
            <div className={styles.sidePlaceholder} aria-hidden="true" />
          )}
        </div>
      </div>

      {active ? (
        <HubSpaceDialog
          hubName={hubName}
          space={active}
          fallbackImage={sideImage}
          onClose={close}
        />
      ) : null}
    </>
  );
}
