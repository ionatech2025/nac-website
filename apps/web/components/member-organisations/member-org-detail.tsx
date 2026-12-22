import Image from "next/image";
import { ExternalLink } from "@/components/external-link";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import type { MemberOrganisationDetail } from "@/lib/member-organisations-data";
import { memberExternalLinkLabel } from "@/lib/member-link-label";
import { RichText } from "@/lib/rich-text-view";
import styles from "./member-org-detail.module.css";

type Props = {
  organisation: MemberOrganisationDetail;
};

export function MemberOrgDetailView({ organisation }: Props) {
  const website = organisation.websiteUrl?.trim() || null;
  const [primary, ...rest] = organisation.images.slice(0, 3);

  return (
    <article className={styles.page}>
      <PageBreadcrumbs
        items={[
          { href: "/about", label: "About NAC" },
          { href: "/member-organisations", label: "Member organisations" },
          { label: organisation.name },
        ]}
      />
      <h1 className={styles.title}>{organisation.name}</h1>

      <div className={primary ? styles.intro : styles.introSolo}>
        <div className={styles.copy}>
          <RichText text={organisation.bio} className={styles.body} />
          {website ? (
            <p className={styles.website}>
              <ExternalLink href={website}>
                {memberExternalLinkLabel(website)}
              </ExternalLink>
            </p>
          ) : null}
        </div>

        {primary ? (
          <figure className={styles.primaryFigure}>
            <Image
              src={primary.url}
              alt={primary.altText}
              width={720}
              height={540}
              className={styles.primaryImage}
              sizes="(max-width: 900px) 100vw, 380px"
              priority
            />
            {primary.caption ? (
              <figcaption className={styles.caption}>{primary.caption}</figcaption>
            ) : null}
          </figure>
        ) : null}
      </div>

      {rest.length > 0 ? (
        <section className={styles.gallery} aria-label="More organisation photos">
          <ul className={styles.images}>
            {rest.map((image) => (
              <li key={image.id} className={styles.imageItem}>
                <Image
                  src={image.url}
                  alt={image.altText}
                  width={960}
                  height={640}
                  className={styles.image}
                  sizes="(max-width: 900px) 100vw, 50vw"
                />
                {image.caption ? (
                  <p className={styles.caption}>{image.caption}</p>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
}
