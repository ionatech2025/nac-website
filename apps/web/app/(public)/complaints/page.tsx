import type { Metadata } from "next";
import Link from "next/link";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { ComplaintForm } from "@/components/complaints/complaint-form";
import { ComplaintIntro } from "@/components/complaints/complaint-intro";
import { ContactLocationBlock } from "@/components/contact/contact-location-block";
import { getContactSettings } from "@/lib/contact-data";
import { complaintTodayYmd } from "@/lib/complaint-today";
import styles from "./complaints.module.css";

export const metadata: Metadata = {
  title: "Complaints & feedback",
  description:
    "Submit an anonymous complaint or feedback to Network for Active Citizens. No name or contact details are requested.",
  robots: { index: false, follow: false },
};

export default async function ComplaintsPage() {
  const contact = await getContactSettings();
  const todayYmd = complaintTodayYmd();

  return (
    <section className={styles.page} aria-labelledby="complaints-heading">
      <PageBreadcrumbs
        items={[
          { href: "/contact", label: "Contact Us" },
          { label: "Complaints & feedback" },
        ]}
      />
      <p className={styles.eyebrow}>Network for Active Citizens</p>
      <h1 id="complaints-heading" className={styles.title}>
        Complaints &amp; feedback
      </h1>
      <p className={styles.lead}>
        Raise a concern or share feedback without sharing your identity. Read
        the process notes before you submit. For a named reply, use the{" "}
        <Link href="/contact">inquiry form</Link>.
      </p>
      <div className={styles.layout}>
        <ComplaintIntro />
        <div className={styles.formColumn}>
          <ComplaintForm todayYmd={todayYmd} />
          <p className={styles.inquiryNote}>
            Prefer a reply by email?{" "}
            <Link href="/contact">Send an inquiry instead</Link>.
          </p>
        </div>
      </div>
      <ContactLocationBlock address={contact.physicalAddress} />
    </section>
  );
}
