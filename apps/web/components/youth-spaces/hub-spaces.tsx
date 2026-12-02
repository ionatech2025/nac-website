"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useState } from "react";
import { ExternalLink } from "@/components/external-link";
import { RichText } from "@/lib/rich-text-view";
import type { YouthHubSpace } from "@/lib/youth-spaces-data";
import dialog from "./hub-space-dialog.module.css";
import styles from "./hub-spaces.module.css";

type Props = {
  hubName: string;
  spaces: YouthHubSpace[];
};

export function HubSpaces({ hubName, spaces }: Props) {
  const titleId = useId();
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const active = spaces.find((space) => space.slug === activeSlug) ?? null;
  const open = Boolean(active);
  const preview =
    active ?? spaces.find((space) => space.image) ?? spaces[0] ?? null;

  const close = useCallback(() => {
    setActiveSlug(null);
    if (typeof window !== "undefined" && window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  const openSpace = useCallback((slug: string) => {
    setActiveSlug(slug);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#space-${slug}`);
    }
  }, []);

  useEffect(() => {
    if (spaces.length === 0) return;
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash.startsWith("space-")) return;
    const slug = hash.slice("space-".length);
    if (spaces.some((space) => space.slug === slug)) setActiveSlug(slug);
  }, [spaces]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, close]);

  if (spaces.length === 0) {
    return <p className={styles.empty}>No spaces published in this hub yet.</p>;
  }

  return (
    <>
      <div className={styles.board}>
        <div className={styles.listPane}>
          <p className={styles.boardHeading}>Spaces in this hub</p>
          <ul className={styles.list}>
            {spaces.map((space) => {
              const selected = space.slug === activeSlug;
              return (
                <li key={space.id} id={`space-${space.slug}`}>
                  <button
                    type="button"
                    className={
                      selected ? styles.rowActive : styles.row
                    }
                    onClick={() => openSpace(space.slug)}
                    aria-haspopup="dialog"
                    aria-expanded={selected}
                  >
                    <span className={styles.rowLabel}>{space.name}</span>
                    <span className={styles.rowCue} aria-hidden="true">
                      {selected ? "–" : "+"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div className={styles.previewPane} aria-hidden={open ? true : undefined}>
          {preview?.image ? (
            <Image
              src={preview.image.url}
              alt=""
              width={640}
              height={640}
              className={styles.previewImage}
              sizes="(max-width: 800px) 100vw, 280px"
            />
          ) : (
            <div className={styles.previewPlaceholder} />
          )}
        </div>
      </div>

      {active ? (
        <div
          className={dialog.overlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onClick={close}
        >
          <div
            className={dialog.card}
            onClick={(event) => event.stopPropagation()}
          >
            <div className={dialog.toolbar}>
              <p className={dialog.hubLabel}>Part of {hubName}</p>
              <button type="button" className={dialog.close} onClick={close}>
                Close
              </button>
            </div>
            <div className={dialog.cardGrid}>
              <div className={dialog.cardCopy}>
                <h3 id={titleId} className={dialog.cardTitle}>
                  {active.name}
                </h3>
                {[active.regionName, active.location].filter(Boolean).length >
                0 ? (
                  <p className={dialog.cardMeta}>
                    {[active.regionName, active.location]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                ) : null}
                <RichText text={active.description} className={dialog.cardBody} />
                {active.organisations.length > 0 ? (
                  <ul className={dialog.orgs}>
                    {active.organisations.map((org) => (
                      <li key={org.id}>
                        {org.websiteUrl ? (
                          <ExternalLink href={org.websiteUrl}>
                            {org.name}
                          </ExternalLink>
                        ) : (
                          <span>{org.name}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
              {active.image ? (
                <div className={dialog.cardMedia}>
                  <Image
                    src={active.image.url}
                    alt={active.image.altText}
                    width={720}
                    height={720}
                    className={dialog.cardImage}
                    sizes="(max-width: 800px) 100vw, 320px"
                    priority
                  />
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
