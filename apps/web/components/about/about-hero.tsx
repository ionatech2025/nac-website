"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { aboutImageSrc, type AboutImage } from "@/lib/about-data";
import styles from "./about-hero.module.css";

type Props = {
  title: string;
  images: AboutImage[];
};

export function AboutHero({ title, images }: Props) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const slides = images.slice(0, 2);
  const multi = slides.length > 1;
  const slide = slides[index] ?? slides[0] ?? null;

  useEffect(() => {
    if (paused || !multi) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduceMotion) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, [paused, multi, slides.length]);

  return (
    <header
      className={styles.hero}
      aria-roledescription={multi ? "carousel" : undefined}
      aria-label="About Us"
    >
      <div className={styles.frame} aria-live="polite">
        {slide ? (
          <Image
            key={slide.id}
            src={aboutImageSrc(slide.media)}
            alt={
              slide.media.altText?.trim() ||
              slide.caption?.trim() ||
              `${title} photo`
            }
            fill
            priority
            sizes="100vw"
            className={styles.image}
          />
        ) : (
          <div className={styles.plain} aria-hidden="true" />
        )}
        <div className={styles.wash} aria-hidden="true" />
      </div>

      <div className={styles.content}>
        <p className={styles.eyebrow}>Network for Active Citizens</p>
        <h1 className={styles.title}>{title}</h1>
        {slide?.caption?.trim() ? (
          <p className={styles.caption}>{slide.caption.trim()}</p>
        ) : null}
      </div>

      {multi ? (
        <div className={styles.controls}>
          <button
            type="button"
            className={styles.control}
            onClick={() => setPaused((value) => !value)}
            aria-pressed={paused}
          >
            {paused ? "Play" : "Pause"}
          </button>
          <div className={styles.dots} role="tablist" aria-label="About photos">
            {slides.map((item, slideIndex) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                className={
                  slideIndex === index ? styles.dotActive : styles.dot
                }
                aria-selected={slideIndex === index}
                aria-label={`Photo ${slideIndex + 1}`}
                onClick={() => setIndex(slideIndex)}
              />
            ))}
          </div>
        </div>
      ) : null}
    </header>
  );
}
