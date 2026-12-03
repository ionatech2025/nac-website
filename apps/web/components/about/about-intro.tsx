import Image from "next/image";
import { aboutImageSrc, type AboutImage } from "@/lib/about-data";
import { RichText } from "@/lib/rich-text-view";
import styles from "./about-intro.module.css";

type Props = {
  intro: string;
  image: AboutImage | null;
};

export function AboutIntro({ intro, image }: Props) {
  if (!intro.trim()) return null;

  return (
    <section className={styles.section} aria-labelledby="about-intro-heading">
      {image ? (
        <div className={styles.media}>
          <Image
            src={aboutImageSrc(image.media)}
            alt={
              image.media.altText?.trim() ||
              image.caption?.trim() ||
              "About NAC"
            }
            width={image.media.width ?? 960}
            height={image.media.height ?? 1200}
            className={styles.image}
            sizes="(max-width: 900px) 100vw, 42vw"
          />
          {image.caption?.trim() ? (
            <p className={styles.caption}>{image.caption.trim()}</p>
          ) : null}
        </div>
      ) : null}

      <div className={styles.copy}>
        <h2 id="about-intro-heading" className={styles.heading}>
          Overview
        </h2>
        <RichText text={intro} className={styles.body} />
      </div>
    </section>
  );
}
