import type { Metadata } from "next";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { StaffDirectory } from "@/components/staff/staff-directory";
import { publicPageMetadata } from "@/lib/page-metadata";
import { listStaffByGroup } from "@/lib/staff-data";
import styles from "./staff.module.css";

export const metadata: Metadata = publicPageMetadata({
  title: "Our Team",
  description:
    "Meet NAC’s Board and Secretariat — the people guiding programmes, partnerships, and youth spaces across Uganda.",
  path: "/staff",
});

export default async function StaffPage() {
  const groups = await listStaffByGroup();

  return (
    <section className={styles.page} aria-labelledby="staff-heading">
      <header className={styles.hero}>
        <PageBreadcrumbs
          items={[
            { href: "/about", label: "About NAC" },
            { label: "Our Team" },
          ]}
        />
        <p className={styles.eyebrow}>Network for Active Citizens</p>
        <h1 id="staff-heading" className={styles.title}>
          Our Team
        </h1>
        <p className={styles.lead}>
          Board members and the Secretariat who guide NAC’s work with citizens
          and youth across Uganda.
        </p>
      </header>
      <StaffDirectory groups={groups} />
    </section>
  );
}
