import { listKeyFigures } from "@repo/database";
import { requireAdmin } from "../../../lib/require-admin";
import { FormSection, formClass } from "../_components/form/form-fields";
import { FormPage } from "../_components/form/form-page";
import styles from "../cms.module.css";
import local from "./key-figures.module.css";

export default async function KeyFiguresPage() {
  await requireAdmin();
  const figures = await listKeyFigures();

  return (
    <FormPage
      backHref="/admin"
      backLabel="Dashboard"
      title="Key figures"
      description="Shown on the homepage and About page. Values are live counts of published content."
    >
      <div className={formClass}>
        <FormSection
          title="Live figures"
          description="Youth Spaces, Member Organizations, and Programmes update from live data. Membership Requests and Inquiries are hidden on the public site until those inboxes are in use."
          single
        >
          {figures.length === 0 ? (
            <p className={styles.empty}>No published content to count yet.</p>
          ) : (
            <div className={local.list}>
              {figures.map((figure) => (
                <div key={figure.id} className={local.row}>
                  <p className={local.figure}>
                    <span className={local.value}>{figure.value}</span>
                    <span className={local.label}>{figure.label}</span>
                  </p>
                </div>
              ))}
            </div>
          )}
        </FormSection>
      </div>
    </FormPage>
  );
}
