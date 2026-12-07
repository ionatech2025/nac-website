import { ExternalLink } from "@/components/external-link";
import type { DigitalToolLink } from "@/lib/site-settings";
import styles from "./partner-tools.module.css";

type Props = {
  tools: DigitalToolLink[];
};

export function PartnerToolsPromo({ tools }: Props) {
  if (tools.length === 0) return null;

  return (
    <section className={styles.section} aria-labelledby="partner-tools-heading">
      <div className={styles.inner}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>Digital tools</p>
          <h2 id="partner-tools-heading" className={styles.heading}>
            Platforms that extend the work
          </h2>
        </header>

        <ul className={tools.length > 1 ? styles.grid : styles.gridSingle}>
          {tools.map((tool) => (
            <li key={tool.id} className={styles.item}>
              <h3 className={styles.title}>{tool.name}</h3>
              {tool.description ? (
                <p className={styles.copy}>{tool.description}</p>
              ) : null}
              <ExternalLink href={tool.url} className={styles.cta}>
                Open {tool.name}
              </ExternalLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
