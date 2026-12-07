import { CONTACT_FAQS } from "@/lib/contact-faqs";
import styles from "./contact-faqs.module.css";

/** Static FAQs shared by Contact and Complaints (ISSUE-005). */
export function ContactFaqs() {
  return (
    <section className={styles.section} aria-labelledby="contact-faqs-heading">
      <h2 id="contact-faqs-heading" className={styles.heading}>
        FAQs
      </h2>
      <div className={styles.list}>
        {CONTACT_FAQS.map((faq) => (
          <details key={faq.id} className={styles.item}>
            <summary className={styles.question}>{faq.question}</summary>
            <p className={styles.answer}>{faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
