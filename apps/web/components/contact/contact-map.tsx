import styles from "./contact-map.module.css";

type Props = {
  address: string;
  orgName?: string;
};

/** Google Maps pin for NAC. Hidden when address is empty (ISSUE-005). */
export function ContactMap({
  address,
  orgName = "Network for Active Citizens (NAC)",
}: Props) {
  const trimmed = address.trim();
  if (!trimmed) return null;

  const query = encodeURIComponent(`${orgName}, ${trimmed}`);
  // Use www.google.com — maps.google.com is blocked by CSP frame-src unless listed.
  const embedSrc = `https://www.google.com/maps?q=${query}&z=16&output=embed`;
  const openHref = `https://www.google.com/maps/search/?api=1&query=${query}`;

  return (
    <section className={styles.section} aria-labelledby="contact-map-heading">
      <h2 id="contact-map-heading" className={styles.heading}>
        Find us
      </h2>
      <div className={styles.frame}>
        <iframe
          title={`Map showing ${orgName} at ${trimmed}`}
          src={embedSrc}
          className={styles.iframe}
          loading="lazy"
          referrerPolicy="no-referrer"
          allowFullScreen
        />
      </div>
      <a
        className={styles.openLink}
        href={openHref}
        target="_blank"
        rel="noopener noreferrer"
      >
        Open in Google Maps
      </a>
    </section>
  );
}
