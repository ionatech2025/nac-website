"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { NavItem } from "@/lib/navigation";
import { MobileNavList } from "./mobile-nav-list";
import styles from "./mobile-nav.module.css";

type Props = {
  items: NavItem[];
};

export function MobileNav({ items }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const panelId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) {
      document.documentElement.removeAttribute("data-nav-open");
      return;
    }

    document.documentElement.setAttribute("data-nav-open", "true");
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }

      if (event.key !== "Tab") return;

      const panel = document.getElementById(panelId);
      if (!panel) return;

      const focusable = [
        ...panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])',
        ),
      ];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.documentElement.removeAttribute("data-nav-open");
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, panelId]);

  function closeMenu() {
    setOpen(false);
    queueMicrotask(() => toggleRef.current?.focus());
  }

  const menu =
    open && mounted
      ? createPortal(
          <div
            className={styles.overlay}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 2147483000,
            }}
          >
            <div
              id={panelId}
              className={styles.panel}
              role="dialog"
              aria-modal="true"
              aria-label="Site menu"
            >
              <div className={styles.panelHead}>
                <p className={styles.panelTitle}>Explore NAC</p>
                <button
                  ref={closeRef}
                  type="button"
                  className={styles.close}
                  onClick={closeMenu}
                >
                  Close
                </button>
              </div>
              <div className={styles.panelBody}>
                <MobileNavList items={items} pathname={pathname} />
              </div>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <div className={styles.root}>
      <button
        ref={toggleRef}
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? "Close" : "Menu"}
      </button>
      {menu}
    </div>
  );
}
