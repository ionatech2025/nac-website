import { ContactFaqs } from "./contact-faqs";
import { ContactMap } from "./contact-map";
import styles from "./contact-location-block.module.css";

type Props = {
  address: string;
};

/** Map (left) + FAQs (right) shared by /contact and /complaints (ISSUE-005). */
export function ContactLocationBlock({ address }: Props) {
  return (
    <div className={styles.block}>
      <div className={styles.grid}>
        <ContactMap address={address} />
        <ContactFaqs />
      </div>
    </div>
  );
}
