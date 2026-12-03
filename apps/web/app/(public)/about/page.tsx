import type { Metadata } from "next";
import { AboutHero } from "@/components/about/about-hero";
import { AboutKeyFigures } from "@/components/about/about-key-figures";
import { AboutProgrammes } from "@/components/about/about-programmes";
import { AboutSections } from "@/components/about/about-sections";
import { EmptyState } from "@/components/content-states";
import {
  getAboutKeyFigures,
  getAboutPageContent,
  getAboutProgrammes,
} from "@/lib/about-data";
import { publicPageMetadata } from "@/lib/page-metadata";
import { RichText } from "@/lib/rich-text-view";
import styles from "./about.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const about = await getAboutPageContent();
  return publicPageMetadata({
    title: about.title || "About Us",
    description:
      about.intro ||
      "Learn who Network for Active Citizens is — founded in 2017 to build youth resilience across Uganda.",
    path: "/about",
    image: about.images[0]
      ? {
          url: about.images[0].media.url,
          alt:
            about.images[0].media.altText?.trim() ||
            about.images[0].caption?.trim() ||
            about.title,
        }
      : null,
  });
}

export default async function AboutPage() {
  const [about, figures, programmes] = await Promise.all([
    getAboutPageContent(),
    getAboutKeyFigures(),
    getAboutProgrammes(),
  ]);

  const hasCopy =
    about.mission.trim() ||
    about.vision.trim() ||
    about.whatWeDo.trim() ||
    about.why.trim();

  return (
    <article className={styles.page}>
      <AboutHero title={about.title} images={about.images} />

      <div className={styles.body}>
        {about.intro.trim() ? (
          <section
            className={styles.intro}
            aria-labelledby="about-intro-heading"
          >
            <h2 id="about-intro-heading" className={styles.introHeading}>
              Overview
            </h2>
            <RichText text={about.intro} className={styles.introBody} />
          </section>
        ) : null}

        {hasCopy ? (
          <AboutSections
            mission={about.mission}
            vision={about.vision}
            whatWeDo={about.whatWeDo}
            why={about.why}
          />
        ) : (
          <EmptyState
            title="About copy coming soon"
            message="Mission, vision and story will appear here once content is ready."
          />
        )}

        <AboutKeyFigures figures={figures} />
        <AboutProgrammes programmes={programmes} />
      </div>
    </article>
  );
}
