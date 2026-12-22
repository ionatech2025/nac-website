import Image from "next/image";
import Link from "next/link";
import { EmptyState } from "@/components/content-states";
import { ExternalLink } from "@/components/external-link";
import { LatestDownloads } from "@/components/latest-downloads";
import { RichText } from "@/lib/rich-text-view";
import type { ProgrammeDetail as ProgrammeDetailType } from "@/lib/programmes-data";
import { ProgrammeDetailHero } from "./programme-detail-hero";
import styles from "./programme-detail.module.css";

type Props = {
  programme: ProgrammeDetailType;
  externalLinks?: { label: string; href: string }[];
};

export function ProgrammeDetailView({
  programme,
  externalLinks = [],
}: Props) {
  const hero = programme.images[0] ?? programme.cover;
  const sideImages = programme.images.slice(1);

  return (
    <article className={styles.page}>
      <ProgrammeDetailHero title={programme.title} image={hero} />

      <div className={styles.body}>
        <div className={styles.layout}>
          <div className={styles.main}>
            {/* {programme.summary ? (
              <section
                className={styles.summaryCard}
                aria-labelledby="summary-heading"
              >
                <h2 id="summary-heading" className={styles.summaryLabel}>
                  Programme summary
                </h2>
                <p className={styles.summaryCopy}>{programme.summary}</p>
              </section>
            ) : null} */}

            {programme.body ? (
              <section aria-labelledby="about-heading">
                <h2 id="about-heading" className={styles.heading}>
                  About the programme
                </h2>
                <RichText text={programme.body} className={styles.prose} />
              </section>
            ) : null}

            {programme.strategies.length > 0 ? (
              <section
                className={styles.strategyBlock}
                aria-labelledby="strategies-heading"
              >
                <h2 id="strategies-heading" className={styles.heading}>
                  Our strategy
                </h2>
                <div className={styles.strategyCard}>
                  <p className={styles.strategyLabel}>Strategy focus areas</p>
                  <ul className={styles.strategyList}>
                    {programme.strategies.map((strategy) => (
                      <li key={strategy.id}>
                        <strong>{strategy.title}</strong>
                        {strategy.body ? (
                          <RichText
                            text={strategy.body}
                            className={styles.strategyBody}
                          />
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            ) : null}
          </div>

          {sideImages.length > 0 ? (
            <aside className={styles.gallery} aria-label="Programme photos">
              {sideImages.map((image) => (
                <figure key={image.id} className={styles.figure}>
                  <Image
                    src={image.url}
                    alt={image.altText}
                    width={720}
                    height={900}
                    className={styles.sideImage}
                    sizes="(max-width: 900px) 100vw, 360px"
                  />
                  {image.caption ? (
                    <figcaption className={styles.caption}>
                      {image.caption}
                    </figcaption>
                  ) : null}
                </figure>
              ))}
            </aside>
          ) : null}
        </div>

        {externalLinks.length > 0 ? (
          <section className={styles.block} aria-labelledby="tools-heading">
            <h2 id="tools-heading" className={styles.heading}>
              Related tools
            </h2>
            <ul className={styles.links}>
              {externalLinks.map((link) => (
                <li key={link.href}>
                  <ExternalLink href={link.href}>{link.label}</ExternalLink>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {programme.linksToYouthSpaces ? (
          <section className={styles.cta} aria-labelledby="spaces-cta-heading">
            <h2 id="spaces-cta-heading" className={styles.heading}>
              Explore Youth Spaces
            </h2>
            <p className={styles.ctaCopy}>
              See the physical youth spaces NAC works with across Uganda.
            </p>
            <Link className={styles.ctaLink} href="/youth-spaces">
              Browse Youth Spaces
            </Link>
          </section>
        ) : null}

        <section className={styles.block} aria-labelledby="related-stories">
          <h2 id="related-stories" className={styles.heading}>
            Related stories
          </h2>
          {programme.relatedStories.length === 0 ? (
            <EmptyState title="No related stories for this programme yet." />
          ) : (
            <ul className={styles.links}>
              {programme.relatedStories.map((story) => (
                <li key={story.id}>
                  <Link href={`/news/${story.slug}`}>{story.title}</Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={styles.block} aria-labelledby="related-downloads">
          <h2 id="related-downloads" className={styles.heading}>
            Related downloads
          </h2>
          {programme.relatedDownloads.length === 0 ? (
            <EmptyState title="No related downloads for this programme yet." />
          ) : (
            <LatestDownloads
              heading="Available now"
              downloads={programme.relatedDownloads.map((file) => ({
                id: file.id,
                title: file.title,
                href: file.href,
                byteSize: file.byteSize,
                fileType: file.fileType,
              }))}
            />
          )}
        </section>
      </div>
    </article>
  );
}
