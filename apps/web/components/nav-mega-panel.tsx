"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { isNavActive, type NavColumn } from "@/lib/navigation";
import type { YouthSpaceNavPreview } from "@/lib/youth-spaces-data";
import styles from "./nav-mega-panel.module.css";

type Child = NavColumn["children"][number];

type Props = {
  overviewHref: string;
  overviewLabel?: string;
  columns: NavColumn[];
  pathname: string;
  open: boolean;
  id: string;
};

export function NavMegaPanel({
  overviewHref,
  overviewLabel = "All youth hubs",
  columns,
  pathname,
  open,
  id,
}: Props) {
  const [preview, setPreview] = useState<{
    label: string;
    data: YouthSpaceNavPreview;
  } | null>(null);

  return (
    <div
      id={id}
      className={open ? `${styles.mega} ${styles.megaOpen}` : styles.mega}
      data-nav-mega
      hidden={!open}
      onMouseLeave={() => setPreview(null)}
    >
      <Link href={overviewHref} className={styles.megaAll}>
        {overviewLabel}
      </Link>
      <div className={styles.megaBody}>
        <div className={styles.megaColumns}>
          {columns.map((column) => (
            <div key={column.heading} className={styles.megaColumn}>
              <Link href={column.href} className={styles.megaHeading}>
                {column.heading}
              </Link>
              <ul className={styles.megaList}>
                {column.children.map((child) => (
                  <SpaceNavItem
                    key={child.href}
                    child={child}
                    pathname={pathname}
                    onPreview={setPreview}
                  />
                ))}
              </ul>
            </div>
          ))}
        </div>
        {preview ? (
          <aside className={styles.floatCard} aria-live="polite">
            {preview.data.imageUrl ? (
              <div className={styles.floatMedia}>
                <Image
                  src={preview.data.imageUrl}
                  alt={preview.data.imageAlt || preview.label}
                  width={320}
                  height={180}
                  className={styles.floatImage}
                  unoptimized
                />
              </div>
            ) : (
              <div className={styles.floatPlaceholder} aria-hidden="true" />
            )}
            <div className={styles.floatCopy}>
              <p className={styles.floatTitle}>{preview.label}</p>
              {preview.data.location ? (
                <p className={styles.floatMeta}>{preview.data.location}</p>
              ) : null}
              <p className={styles.floatText}>{preview.data.description}</p>
            </div>
          </aside>
        ) : (
          <p className={styles.floatHint}>
            Hover a youth space to preview what they do.
          </p>
        )}
      </div>
    </div>
  );
}

function SpaceNavItem({
  child,
  pathname,
  onPreview,
}: {
  child: Child;
  pathname: string;
  onPreview: (
    value: { label: string; data: YouthSpaceNavPreview } | null,
  ) => void;
}) {
  const active = isNavActive(pathname, child.href);
  const show = () => {
    if (child.preview) onPreview({ label: child.label, data: child.preview });
  };

  return (
    <li>
      <Link
        href={child.href}
        className={active ? styles.activeDropLink : styles.dropLink}
        aria-current={active ? "page" : undefined}
        onMouseEnter={show}
        onFocus={show}
      >
        {child.label}
      </Link>
    </li>
  );
}
