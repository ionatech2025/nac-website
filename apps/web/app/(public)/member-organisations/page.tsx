import type { Metadata } from "next";
import { MEMBERSHIP_CATEGORIES } from "@repo/database";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { MemberOrgList } from "@/components/member-organisations/member-org-list";
import { MembershipApplyForm } from "@/components/member-organisations/membership-apply-form";
import { MembershipFloatCta } from "@/components/member-organisations/membership-float-cta";
import { MembershipLanding } from "@/components/member-organisations/membership-landing";
import { MembershipWhyJoin } from "@/components/member-organisations/membership-why-join";
import { listMemberOrganisations } from "@/lib/member-organisations-data";
import { MEMBERSHIP_CATEGORY_VALUES } from "@/lib/membership-schema";
import { publicPageMetadata } from "@/lib/page-metadata";
import styles from "./member-organisations.module.css";

export const metadata: Metadata = publicPageMetadata({
  title: "Member organisations",
  description:
    "Why join NAC, membership categories and benefits, the member directory, and how to become a member.",
  path: "/member-organisations",
});

type Props = {
  searchParams: Promise<{ category?: string }>;
};

export default async function MemberOrganisationsPage({ searchParams }: Props) {
  const params = await searchParams;
  const raw = (params.category ?? "").toUpperCase();
  const defaultCategory = (
    MEMBERSHIP_CATEGORY_VALUES as readonly string[]
  ).includes(raw)
    ? raw
    : undefined;
  const organisations = await listMemberOrganisations();

  return (
    <div className={styles.page}>
      <PageBreadcrumbs
        items={[
          { href: "/about", label: "About NAC" },
          { label: "Member organisations" },
        ]}
      />
      <header className={styles.hero}>
        <MembershipWhyJoin />
        <div className={styles.heroForm}>
          <MembershipApplyForm
            categories={MEMBERSHIP_CATEGORIES.map((c) => ({
              value: c.value,
              name: c.name,
            }))}
            defaultCategory={defaultCategory}
            compact
          />
        </div>
      </header>

      <MembershipLanding />
      <MemberOrgList organisations={organisations} />
      <MembershipFloatCta />
    </div>
  );
}
