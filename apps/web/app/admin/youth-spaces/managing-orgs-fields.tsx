"use client";

import { useId, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Field } from "../_components/form/form-fields";
import styles from "./youth-spaces.module.css";

export type ManagingOrgDraft = {
  key: string;
  name: string;
  websiteUrl: string;
};

type Props = {
  initial?: { name: string; websiteUrl: string }[];
};

function blank(key: string): ManagingOrgDraft {
  return { key, name: "", websiteUrl: "" };
}

export function ManagingOrgsFields({ initial = [] }: Props) {
  const id = useId();
  const [rows, setRows] = useState<ManagingOrgDraft[]>(() =>
    initial.length > 0
      ? initial.map((org, index) => ({
          key: `${id}-${index}`,
          name: org.name,
          websiteUrl: org.websiteUrl,
        }))
      : [blank(`${id}-0`)],
  );

  return (
    <div className={styles.orgList}>
      {rows.map((row, index) => (
        <div className={styles.orgBlock} key={row.key}>
          <div className={styles.orgHead}>
            <p className={styles.orgLabel}>
              {rows.length > 1 ? `Organisation ${index + 1}` : "Organisation"}
            </p>
            {rows.length > 1 ? (
              <button
                type="button"
                className={styles.orgRemove}
                aria-label={`Remove organisation ${index + 1}`}
                onClick={() => setRows((current) => current.filter((r) => r.key !== row.key))}
              >
                <Trash2 size={14} aria-hidden />
                Remove
              </button>
            ) : null}
          </div>
          <Field label="Organisation name">
            <input name="orgName" placeholder="e.g. HADE" defaultValue={row.name} />
          </Field>
          <Field label="Website / social link" hint="Must start with http:// or https://. Needed to publish.">
            <input
              name="orgUrl"
              type="url"
              placeholder="https://…"
              defaultValue={row.websiteUrl}
            />
          </Field>
        </div>
      ))}

      <button
        type="button"
        className={styles.orgAdd}
        onClick={() => setRows((current) => [...current, blank(`${id}-${current.length}-${Date.now()}`)])}
      >
        <Plus size={16} aria-hidden />
        Add Managing Organisation
      </button>
    </div>
  );
}
