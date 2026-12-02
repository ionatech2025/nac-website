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
  const baseId = useId();
  const [openSlug, setOpenSlug] = useState<string | null>(null);

  const toggle = useCallback((slug: string) => {
    setOpenSlug((current) => {
      const next = current === slug ? null : slug;
      if (typeof window !== "undefined") {
        const path = window.location.pathname;
        window.history.replaceState(null, "", next ? `#space-${next}` : path);
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (spaces.length === 0) return;
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash.startsWith("space-")) return;
    const slug = hash.slice("space-".length);
    if (spaces.some((space) => space.slug === slug)) setOpenSlug(slug);
  }, [spaces]);

  if (spaces.length === 0) {
    return <p className={styles.empty}>No spaces published in this hub yet.</p>;
  }

  return (
    <ul className={styles.list}>
      {spaces.map((space) => {
        const open = openSlug === space.slug;
        const panelId = `${baseId}-${space.slug}`;
        const place = [space.regionName, space.location]
          .filter(Boolean)
          .join(" · ");

        return (
          <li
            key={space.id}
            id={`space-${space.slug}`}
            className={open ? `${styles.item} ${styles.itemOpen}` : styles.item}
          >
            <h3 className={styles.heading}>
              <button
                type="button"
                className={styles.trigger}
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => toggle(space.slug)}
              >
                <span className={styles.triggerTitle}>{space.name}</span>
                <span className={styles.chevron} aria-hidden="true">
                  {open ? "−" : "+"}
                </span>
              </button>
            </h3>

            <div
              id={panelId}
              role="region"
              aria-label={space.name}
              hidden={!open}
              className={styles.panel}
            >
              <div className={styles.float}>
                <p className={styles.hubLabel}>Part of {hubName}</p>
                {space.image ? (
                  <div className={styles.media}>
                    <Image
                      src={space.image.url}
                      alt={space.image.altText}
                      width={960}
                      height={640}
                      className={styles.image}
                      sizes="(max-width: 800px) 100vw, 420px"
                    />
                  </div>
                ) : null}
                <div className={styles.copy}>
                  {place ? <p className={styles.meta}>{place}</p> : null}
                  <RichText text={space.description} className={styles.body} />
                  {space.organisations.length > 0 ? (
                    <ul className={styles.orgs}>
                      {space.organisations.map((org) => (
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
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
