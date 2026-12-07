import Link from "next/link";
import {
  formatOpportunityDate,
  labelStatus,
  type OpportunityItem,
} from "@/lib/opportunities-data";
import styles from "./opportunity-card.module.css";

type Props = {
  opportunity: OpportunityItem;
};

function statusClass(status: OpportunityItem["derivedStatus"]) {
  if (status === "OPEN") return styles.badgeOpen;
  if (status === "UPCOMING") return styles.badgeUpcoming;
  return styles.badgeClosed;
}

function excerpt(text: string, max = 180): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  return `${flat.slice(0, max).replace(/\s+\S*$/, "")}…`;
}

export function OpportunityCard({ opportunity }: Props) {
  const opens = formatOpportunityDate(opportunity.openingDate);
  const closes = formatOpportunityDate(opportunity.closingDate);

  return (
    <li className={styles.item}>
      <div className={styles.top}>
        <span
          className={statusClass(opportunity.derivedStatus)}
          aria-label={`Status: ${labelStatus(opportunity.derivedStatus)}`}
        >
          {labelStatus(opportunity.derivedStatus)}
        </span>
        {opportunity.type ? (
          <span className={styles.type}>{opportunity.type.name}</span>
        ) : null}
      </div>
      <h2 className={styles.title}>
        <Link href={`/opportunities/${opportunity.slug}`}>{opportunity.title}</Link>
      </h2>
      <p className={styles.description}>{excerpt(opportunity.description)}</p>
      <dl className={styles.dates}>
        {opens ? (
          <div>
            <dt>Opens</dt>
            <dd>{opens}</dd>
          </div>
        ) : null}
        {closes ? (
          <div>
            <dt>Deadline</dt>
            <dd>{closes}</dd>
          </div>
        ) : null}
      </dl>
      <div className={styles.footer}>
        {opportunity.attachments.length > 0 ? (
          <p className={styles.attachments}>
            {opportunity.attachments.length} PDF
            {opportunity.attachments.length === 1 ? "" : "s"}
          </p>
        ) : (
          <span />
        )}
        <Link className={styles.more} href={`/opportunities/${opportunity.slug}`}>
          View posting
        </Link>
      </div>
    </li>
  );
}
