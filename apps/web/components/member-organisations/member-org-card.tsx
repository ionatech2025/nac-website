import Image from "next/image";
import { Building2 } from "lucide-react";
import type { MemberOrganisationListItem } from "@/lib/member-organisations-data";
import { MemberOrgLinks } from "./member-org-links";
import styles from "./member-org-card.module.css";

type Props = {
  organisation: MemberOrganisationListItem;
};

export function MemberOrgCard({ organisation }: Props) {
  const logoUrl = organisation.logo?.url;
  const logoAlt = organisation.logo?.altText ?? organisation.name;
  const hasLinks = Boolean(
    organisation.websiteUrl?.trim() || organisation.socialUrl?.trim(),
  );

  return (
    <li className={styles.item}>
      <article className={styles.card}>
        <div className={styles.logoStage}>
          {logoUrl ? (
            <Image
              src={logoUrl}
              alt={logoAlt}
              width={144}
              height={144}
              className={styles.image}
              sizes="72px"
            />
          ) : (
            <span className={styles.placeholder} aria-hidden="true">
              <Building2 size={24} strokeWidth={1.6} />
            </span>
          )}
        </div>
        <div className={styles.copy}>
          <h2 className={styles.title}>{organisation.name}</h2>
          {hasLinks ? (
            <div className={styles.linkRow}>
              <MemberOrgLinks
                websiteUrl={organisation.websiteUrl}
                socialUrl={organisation.socialUrl}
              />
            </div>
          ) : null}
        </div>
      </article>
    </li>
  );
}
