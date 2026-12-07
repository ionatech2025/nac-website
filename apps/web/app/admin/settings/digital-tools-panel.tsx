import type { listDigitalToolsAdmin } from "@repo/database";
import {
  Field,
  FormFooter,
  FormSection,
  formClass,
} from "../_components/form/form-fields";
import {
  createDigitalTool,
  deleteDigitalTool,
  updateDigitalTool,
} from "./digital-tool-actions";
import styles from "./settings.module.css";

type Tool = Awaited<ReturnType<typeof listDigitalToolsAdmin>>[number];

export function DigitalToolsPanel({ tools }: { tools: Tool[] }) {
  return (
    <div className={styles.digitalStack} id="digital-tools">
      <FormSection
        title="Digital Tools"
        description="Partner platforms listed in the footer, home page, Digital Tools page, and selected programmes. Add as many as you need."
      >
        {tools.length === 0 ? (
          <p className={styles.asideNote}>No digital tools yet. Add the first one below.</p>
        ) : (
          <ul className={styles.toolList}>
            {tools.map((tool) => (
              <li key={tool.id} className={styles.toolCard}>
                <form
                  action={updateDigitalTool.bind(null, tool.id)}
                  className={formClass}
                >
                  <Field label="Name">
                    <input name="name" required defaultValue={tool.name} maxLength={120} />
                  </Field>
                  <Field label="URL" full>
                    <input name="url" type="url" required defaultValue={tool.url} />
                  </Field>
                  <Field label="Short description" optional full>
                    <textarea
                      name="description"
                      defaultValue={tool.description ?? ""}
                      maxLength={500}
                      style={{ minHeight: 64 }}
                    />
                  </Field>
                  <Field label="Sort order">
                    <input
                      name="sortOrder"
                      type="number"
                      min={0}
                      max={9999}
                      defaultValue={tool.sortOrder}
                    />
                  </Field>
                  <label className={styles.check}>
                    <input
                      type="checkbox"
                      name="isPublished"
                      defaultChecked={tool.isPublished}
                    />
                    Published on the public site
                  </label>
                  <FormFooter
                    cancelHref="/admin/settings"
                    submitLabel="Save tool"
                    note={tool.isPublished ? "Live" : "Hidden"}
                  />
                </form>
                <form action={deleteDigitalTool.bind(null, tool.id)}>
                  <button type="submit" className={styles.deleteTool}>
                    Remove
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </FormSection>

      <form action={createDigitalTool} className={formClass}>
        <FormSection
          title="Add a Digital Tool"
          description="Name and https URL are required. New tools are published by default."
        >
          <Field label="Name">
            <input name="name" required maxLength={120} placeholder="Tool name" />
          </Field>
          <Field label="URL" full>
            <input name="url" type="url" required placeholder="https://…" />
          </Field>
          <Field label="Short description" optional full>
            <textarea name="description" maxLength={500} style={{ minHeight: 64 }} />
          </Field>
          <Field label="Sort order">
            <input name="sortOrder" type="number" min={0} max={9999} defaultValue={tools.length} />
          </Field>
          <label className={styles.check}>
            <input type="checkbox" name="isPublished" defaultChecked />
            Published on the public site
          </label>
        </FormSection>
        <FormFooter
          cancelHref="/admin/settings"
          submitLabel="Add Digital Tool"
          note="Changes go live as soon as you save."
        />
      </form>
    </div>
  );
}
