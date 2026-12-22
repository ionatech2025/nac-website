import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { ShareLinks } from "@/components/share-links";
import {
  applyMailto,
  formatOpportunityDate,
  labelStatus,
  type OpportunityItem,
} from "@/lib/opportunities-data";
import { RichText } from "@/lib/rich-text-view";
import styles from "./opportunity-detail.module.css";

type Props = {
  opportunity: OpportunityItem;
};

function statusClass(status: OpportunityItem["derivedStatus"]) {
  if (status === "OPEN") return styles.badgeOpen;
  if (status === "UPCOMING") return styles.badgeUpcoming;
  return styles.badgeClosed;
}

export function OpportunityDetailView({ opportunity }: Props) {
  const status = opportunity.derivedStatus;
  const accepting = status === "OPEN";
  const opens = formatOpportunityDate(opportunity.openingDate);
  const closes = formatOpportunityDate(opportunity.closingDate);
  const mailto = applyMailto(opportunity.contactEmail, opportunity.title);

  return (
    <article className={styles.page}>
      <PageBreadcrumbs
        items={[
          { href: "/get-involved", label: "Get Involved" },
          { href: "/opportunities", label: "Opportunities" },
          { label: opportunity.title },
        ]}
      />

      <div className={styles.layout}>
        <div className={styles.main}>
          <header className={styles.hero}>
            <div className={styles.meta}>
              <span className={statusClass(status)}>
                {labelStatus(status)}
              </span>
              {opportunity.type ? (
                <span className={styles.type}>{opportunity.type.name}</span>
              ) : null}
            </div>
            <h1 className={styles.title}>{opportunity.title}</h1>
            <dl className={styles.dateRow}>
              {opens ? (
                <div>
                  <dt>Opens</dt>
                  <dd>{opens}</dd>
                </div>
              ) : null}
              {closes ? (
                <div>
                  <dt>Application deadline</dt>
                  <dd>{closes}</dd>
                </div>
              ) : null}
            </dl>
          </header>

          <section className={styles.section} aria-labelledby="about-heading">
            <h2 id="about-heading" className={styles.heading}>
              About this opportunity
            </h2>
            <RichText text={opportunity.description} className={styles.body} />
          </section>

          {opportunity.attachments.length > 0 ? (
            <section className={styles.section} aria-labelledby="docs-heading">
              <h2 id="docs-heading" className={styles.heading}>
                Documents
              </h2>
              <ul className={styles.docs}>
                {opportunity.attachments.map((file) => (
                  <li key={file.id}>
                    <a
                      href={file.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span className={styles.docLabel}>{file.title}</span>
                      <span className={styles.docHint}>PDF</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {opportunity.applicationInstructions ? (
            <section className={styles.section} aria-labelledby="howto-heading">
              <h2 id="howto-heading" className={styles.heading}>
                How to apply
              </h2>
              <RichText
                text={opportunity.applicationInstructions}
                className={styles.instructions}
              />
            </section>
          ) : null}

          <ShareLinks
            path={`/opportunities/${opportunity.slug}`}
            title={opportunity.title}
          />
        </div>

        <aside className={styles.aside} aria-label="Application details">
          <div className={styles.panel}>
            <p className={styles.panelEyebrow}>Apply outside this site</p>
            <h2 className={styles.panelTitle}>Application</h2>

            {accepting ? (
              <a className={styles.apply} href={mailto}>
                Apply by email
              </a>
            ) : status === "UPCOMING" ? (
              <p className={styles.panelNote}>
                Applications open{opens ? ` on ${opens}` : " soon"}. The apply
                link will be available then.
              </p>
            ) : (
              <p className={styles.panelNote}>
                This opportunity is closed and is not accepting applications.
              </p>
            )}

            <dl className={styles.facts}>
              {opportunity.type ? (
                <div>
                  <dt>Type</dt>
                  <dd>{opportunity.type.name}</dd>
                </div>
              ) : null}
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
              <div>
                <dt>Email</dt>
                <dd>
                  {accepting ? (
                    <a href={mailto}>{opportunity.contactEmail}</a>
                  ) : (
                    opportunity.contactEmail
                  )}
                </dd>
              </div>
              {opportunity.contactPhone ? (
                <div>
                  <dt>Phone</dt>
                  <dd>
                    <a
                      href={`tel:${opportunity.contactPhone.replace(/\s+/g, "")}`}
                    >
                      {opportunity.contactPhone}
                    </a>
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>
        </aside>
      </div>
    </article>
  );
}
