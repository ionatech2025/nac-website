import Image from "next/image";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import type { MemberOrganisationDetail } from "@/lib/member-organisations-data";
import { MemberOrgLinks } from "./member-org-links";
import styles from "./member-org-detail.module.css";

type Props = {
  organisation: MemberOrganisationDetail;
};

export function MemberOrgDetailView({ organisation }: Props) {
  return (
    <article className={styles.page}>
      <PageBreadcrumbs
        items={[
          { href: "/about", label: "About NAC" },
          { href: "/member-organisations", label: "Member organisations" },
          { label: organisation.name },
        ]}
      />
      <div className={styles.identity}>
        {organisation.logo ? (
          <div className={styles.logoStage}>
            <Image
              src={organisation.logo.url}
              alt={organisation.logo.altText}
              width={320}
              height={160}
              className={styles.logo}
              sizes="220px"
              priority
            />
          </div>
        ) : null}
        <div className={styles.meta}>
          <h1 className={styles.title}>{organisation.name}</h1>
          <MemberOrgLinks
            websiteUrl={organisation.websiteUrl}
            socialUrl={organisation.socialUrl}
          />
        </div>
      </div>
    </article>
  );
}
