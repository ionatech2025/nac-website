"use client";

import Image from "next/image";
import { useEffect, useId } from "react";
import { ExternalLink } from "@/components/external-link";
import { RichText } from "@/lib/rich-text-view";
import type { YouthHubSpace, YouthImage } from "@/lib/youth-spaces-data";
import styles from "./hub-space-dialog.module.css";

type Props = {
  hubName: string;
  space: YouthHubSpace;
  fallbackImage: YouthImage | null;
  onClose: () => void;
};

export function HubSpaceDialog({
  hubName,
  space,
  fallbackImage,
  onClose,
}: Props) {
  const titleId = useId();
  const image = space.image ?? fallbackImage;

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onClose}
    >
      <div
        className={styles.card}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className={styles.close}
          onClick={onClose}
          aria-label="Close"
        >
          <span className={styles.closeIcon} aria-hidden="true" />
        </button>

        <div className={image ? styles.grid : styles.gridSolo}>
          {image ? (
            <div className={styles.media}>
              <Image
                src={image.url}
                alt={image.altText}
                width={1080}
                height={1080}
                className={styles.image}
                sizes="(max-width: 800px) 100vw, 560px"
                priority
              />
            </div>
          ) : null}

          <div className={styles.copy}>
            <p className={styles.hubLabel}>Part of {hubName}</p>
            <h3 id={titleId} className={styles.title}>
              {space.name}
            </h3>
            {[space.regionName, space.location].filter(Boolean).length > 0 ? (
              <p className={styles.meta}>
                {[space.regionName, space.location].filter(Boolean).join(" · ")}
              </p>
            ) : null}
            <RichText text={space.description} className={styles.body} />
            {space.organisations.length > 0 ? (
              <ul className={styles.orgs}>
                {space.organisations.map((org) => (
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
      </div>
    </div>
  );
}
