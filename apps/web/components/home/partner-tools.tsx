import { ExternalLink } from "@/components/external-link";
import type { ExternalServices } from "@/lib/site-settings";
import styles from "./partner-tools.module.css";

type Tool = {
  key: keyof ExternalServices;
  title: string;
  copy: string;
  cta: string;
};

const TOOLS: Tool[] = [
  {
    key: "youthGoBudget",
    title: "Youth Go Budget",
    copy: "Mobilize young people to take part in budgeting processes and push for pro-youth, gender-sensitive local decisions.",
    cta: "Open Youth Go Budget",
  },
  {
    key: "slogbaa",
    title: "SLOGBAA",
    copy: "Support stronger local governance and accountability so communities can shape decisions that affect them.",
    cta: "Open SLOGBAA",
  },
];

type Props = {
  services: ExternalServices;
};

export function PartnerToolsPromo({ services }: Props) {
  const tools = TOOLS.flatMap((tool) => {
    const href = services[tool.key].trim();
    return href ? [{ ...tool, href }] : [];
  });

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

        <ul
          className={
            tools.length > 1 ? styles.grid : styles.gridSingle
          }
        >
          {tools.map((tool) => (
            <li key={tool.key} className={styles.item}>
              <h3 className={styles.title}>{tool.title}</h3>
              <p className={styles.copy}>{tool.copy}</p>
              <ExternalLink href={tool.href} className={styles.cta}>
                {tool.cta}
              </ExternalLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
