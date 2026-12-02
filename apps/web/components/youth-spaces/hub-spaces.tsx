"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useState } from "react";
import { ExternalLink } from "@/components/external-link";
import { RichText } from "@/lib/rich-text-view";
import type { YouthHubSpace } from "@/lib/youth-spaces-data";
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
      <ul className={styles.grid}>
        {spaces.map((space) => {
          const place = [space.regionName, space.location]
            .filter(Boolean)
            .join(" · ");
          return (
            <li key={space.id} id={`space-${space.slug}`} className={styles.item}>
              <button
                type="button"
                className={styles.teaser}
                onClick={() => openSpace(space.slug)}
                aria-haspopup="dialog"
              >
                <div className={styles.media}>
                  {space.image ? (
                    <Image
                      src={space.image.url}
                      alt={space.image.altText}
                      width={640}
                      height={400}
                      className={styles.image}
                      sizes="(max-width: 700px) 100vw, 280px"
                    />
                  ) : (
                    <div className={styles.placeholder} aria-hidden="true" />
                  )}
                </div>
                <span className={styles.teaserTitle}>{space.name}</span>
                {place ? <span className={styles.teaserMeta}>{place}</span> : null}
                <span className={styles.teaserCue}>View space</span>
              </button>
            </li>
          );
        })}
      </ul>

      {active ? (
        <div
          className={styles.overlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onClick={close}
        >
          <div className={styles.card} onClick={(event) => event.stopPropagation()}>
            <div className={styles.toolbar}>
              <p className={styles.hubLabel}>Part of {hubName}</p>
              <button type="button" className={styles.close} onClick={close}>
                Close
              </button>
            </div>
            {active.image ? (
              <div className={styles.cardMedia}>
                <Image
                  src={active.image.url}
                  alt={active.image.altText}
                  width={960}
                  height={640}
                  className={styles.cardImage}
                  sizes="(max-width: 700px) 100vw, 520px"
                  priority
                />
              </div>
            ) : null}
            <h3 id={titleId} className={styles.cardTitle}>
              {active.name}
            </h3>
            {[active.regionName, active.location].filter(Boolean).length > 0 ? (
              <p className={styles.cardMeta}>
                {[active.regionName, active.location].filter(Boolean).join(" · ")}
              </p>
            ) : null}
            <RichText text={active.description} className={styles.cardBody} />
            {active.organisations.length > 0 ? (
              <ul className={styles.orgs}>
                {active.organisations.map((org) => (
                  <li key={org.id}>
                    {org.websiteUrl ? (
                      <ExternalLink href={org.websiteUrl}>{org.name}</ExternalLink>
                    ) : (
                      <span>{org.name}</span>
                    )}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
