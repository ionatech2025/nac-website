import type { Metadata } from "next";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { AboutHero } from "@/components/about/about-hero";
import { AboutIntro } from "@/components/about/about-intro";
import { AboutKeyFigures } from "@/components/about/about-key-figures";
import { AboutProgrammes } from "@/components/about/about-programmes";
import { AboutSections } from "@/components/about/about-sections";
import { EmptyState } from "@/components/content-states";
import {
  aboutImageSrc,
  getAboutKeyFigures,
  getAboutPageContent,
  getAboutProgrammes,
} from "@/lib/about-data";
import { publicPageMetadata } from "@/lib/page-metadata";
import styles from "./about.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const about = await getAboutPageContent();
  const ogImage = about.images[0];
  return publicPageMetadata({
    title: about.title || "About Us",
    description:
      about.intro ||
      "Learn who Network for Active Citizens is — founded in 2017 to build youth resilience across Uganda.",
    path: "/about",
    image: ogImage
      ? {
          url: aboutImageSrc(ogImage.media),
          alt:
            ogImage.media.altText?.trim() ||
            ogImage.caption?.trim() ||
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

  const heroImage = about.images[0] ?? null;
  const introImage = about.images[1] ?? null;

  const hasCopy =
    about.mission.trim() ||
    about.vision.trim() ||
    about.whatWeDo.trim() ||
    about.why.trim();

  return (
    <article className={styles.page}>
      <AboutHero title={about.title} image={heroImage} />

      <div className={styles.body}>
        <PageBreadcrumbs items={[{ label: about.title || "About NAC" }]} />
        <AboutIntro intro={about.intro} image={introImage} />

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
