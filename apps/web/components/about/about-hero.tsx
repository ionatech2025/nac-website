import Image from "next/image";
import { aboutImageSrc, type AboutImage } from "@/lib/about-data";
import styles from "./about-hero.module.css";

type Props = {
  title: string;
  image: AboutImage | null;
};

function titleSize(title: string): "short" | "medium" | "long" {
  const length = title.trim().length;
  if (length <= 18) return "short";
  if (length <= 42) return "medium";
  return "long";
}

export function AboutHero({ title, image }: Props) {
  const size = titleSize(title);

  return (
    <header className={styles.hero} aria-label="About Us">
      <div className={styles.frame}>
        {image ? (
          <Image
            src={aboutImageSrc(image.media)}
            alt={
              image.media.altText?.trim() ||
              image.caption?.trim() ||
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

      <div className={styles.content} data-size={size}>
        <p className={styles.eyebrow}>Network for Active Citizens</p>
        <h1 className={styles.title}>{title}</h1>
      </div>
    </header>
  );
}
