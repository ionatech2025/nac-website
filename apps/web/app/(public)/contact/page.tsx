import type { Metadata } from "next";
import Link from "next/link";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { ContactDetails } from "@/components/contact/contact-details";
import { ContactLocationBlock } from "@/components/contact/contact-location-block";
import { InquiryForm } from "@/components/contact/inquiry-form";
import { getContactSettings } from "@/lib/contact-data";
import styles from "./contact.module.css";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact Network for Active Citizens by phone, email or inquiry form.",
};

export default async function ContactPage() {
  const contact = await getContactSettings();

  return (
    <section className={styles.page} aria-labelledby="contact-heading">
      <PageBreadcrumbs items={[{ label: "Contact Us" }]} />
      <p className={styles.eyebrow}>Network for Active Citizens</p>
      <h1 id="contact-heading" className={styles.title}>
        Contact Us
      </h1>
      <p className={styles.lead}>
        Reach NAC offline using the details below, or send an inquiry through
        the form. For anonymous concerns or feedback, use the{" "}
        <Link href="/complaints">complaints &amp; feedback page</Link>.
      </p>
      <div className={styles.layout}>
        <ContactDetails contact={contact} />
        <div className={styles.formColumn}>
          <InquiryForm />
          <p className={styles.complaintsNote}>
            Need to raise a concern or share feedback without sharing your
            identity?{" "}
            <Link href="/complaints">Submit anonymously</Link>.
          </p>
        </div>
      </div>
      <ContactLocationBlock address={contact.physicalAddress} />
    </section>
  );
}
