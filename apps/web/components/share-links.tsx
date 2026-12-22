import { ExternalLink } from "@/components/external-link";
import {
  IconFacebook,
  IconLinkedIn,
  IconWhatsApp,
  IconX,
} from "@/components/footer-icons";
import { buildShareTargets } from "@/lib/share-links";
import styles from "./share-links.module.css";

type Props = {
  path: string;
  title: string;
  sticky?: boolean;
};

const ICONS = {
  facebook: IconFacebook,
  x: IconX,
  linkedin: IconLinkedIn,
  whatsapp: IconWhatsApp,
} as const;

export function ShareLinks({ path, title, sticky = false }: Props) {
  const targets = buildShareTargets(path, title);

  return (
    <nav
      className={sticky ? `${styles.nav} ${styles.sticky}` : styles.nav}
      aria-label="Share this page"
    >
      <p className={styles.label}>Share</p>
      <ul className={styles.list}>
        {targets.map((target) => {
          const Icon = ICONS[target.id as keyof typeof ICONS];
          return (
            <li key={target.id}>
              <ExternalLink
                href={target.href}
                className={styles.link}
                showMark={false}
                aria-label={`Share on ${target.label}`}
              >
                {Icon ? <Icon className={styles.icon} /> : target.label}
              </ExternalLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
