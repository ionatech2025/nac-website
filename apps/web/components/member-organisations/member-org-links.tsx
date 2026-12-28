import { ExternalLink } from "@/components/external-link";
import { isHttpUrl } from "@/lib/cms-link";
import { memberExternalLinkLabel } from "@/lib/member-link-label";
import styles from "./member-org-card.module.css";

type Props = {
  websiteUrl: string | null;
  socialUrl: string | null;
};

export function MemberOrgLinks({ websiteUrl, socialUrl }: Props) {
  const website = websiteUrl?.trim() || null;
  const social = socialUrl?.trim() || null;
  if (!website && !social) return null;

  return (
    <p className={styles.links}>
      {website ? (
        <ExternalLink href={website}>{memberExternalLinkLabel(website)}</ExternalLink>
      ) : null}
      {social ? (
        isHttpUrl(social) ? (
          <ExternalLink href={social}>{memberExternalLinkLabel(social)}</ExternalLink>
        ) : (
          <span className={styles.handle}>{social}</span>
        )
      ) : null}
    </p>
  );
}
