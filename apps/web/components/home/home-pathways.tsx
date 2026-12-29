import Link from "next/link";
import { SectionShell } from "./section-shell";
import styles from "./home-pathways.module.css";

export function HomePathways() {
  return (
    <SectionShell
      id="pathways"
      eyebrow="Pathways"
      title="Where to start"
      lead="Programmes and themes visitors ask about most."
      tone="band"
    >
      <div className={styles.links}>
        <Link href="/programmes" className={styles.link}>
          All Programmes
        </Link>
        <Link href="/youth-spaces" className={styles.link}>
          All Hubs
        </Link>
      </div>
    </SectionShell>
  );
}
