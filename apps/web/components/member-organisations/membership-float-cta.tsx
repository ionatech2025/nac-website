"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import styles from "./membership-float-cta.module.css";

const FORM_ID = "become-a-member";

export function MembershipFloatCta() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const form = document.getElementById(FORM_ID);
    if (!form) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShow(!entry?.isIntersecting);
      },
      { threshold: 0.35, rootMargin: "0px" },
    );

    observer.observe(form);
    return () => observer.disconnect();
  }, []);

  if (!show) return null;

  return (
    <a
      className={styles.cta}
      href={`#${FORM_ID}`}
      aria-label="Become a Member — go to application form"
    >
      Become a Member
      <ArrowUpRight size={18} strokeWidth={2.25} aria-hidden />
    </a>
  );
}
