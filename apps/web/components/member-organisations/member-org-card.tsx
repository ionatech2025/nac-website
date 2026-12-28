import Image from "next/image";
import type { MemberOrganisationListItem } from "@/lib/member-organisations-data";
import { MemberOrgLinks } from "./member-org-links";
import styles from "./member-org-card.module.css";

type Props = {
  organisation: MemberOrganisationListItem;
};

export function MemberOrgCard({ organisation }: Props) {
  const logoUrl = organisation.logo?.url;
  const logoAlt = organisation.logo?.altText ?? organisation.name;

  return (
    <li className={styles.item}>
      <article className={styles.card}>
        <div className={styles.media}>
          {logoUrl ? (
            <Image
              src={logoUrl}
              alt={logoAlt}
              width={320}
              height={320}
              className={styles.image}
              sizes="(max-width: 700px) 70vw, 220px"
            />
          ) : (
            <div className={styles.placeholder} aria-hidden="true" />
          )}
        </div>
        <div className={styles.copy}>
          <h2 className={styles.title}>{organisation.name}</h2>
          <MemberOrgLinks
            websiteUrl={organisation.websiteUrl}
            socialUrl={organisation.socialUrl}
          />
        </div>
      </article>
    </li>
  );
}
