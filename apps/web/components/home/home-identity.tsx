import Link from "next/link";
import type { HomeIdentity } from "@/lib/home-data";
import styles from "./home-identity.module.css";

type Props = {
  identity: HomeIdentity;
};

export function HomeIdentitySection({ identity }: Props) {
  const mission = identity.mission.trim();
  const vision = identity.vision.trim();
  if (!mission && !vision) return null;

  return (
    <section className={styles.section} aria-labelledby="identity-heading">
      <div className={styles.inner}>
        <div className={styles.intro}>
          <p className={styles.eyebrow}>Who we are</p>
          <h2 id="identity-heading" className={styles.title}>
            Purpose that guides the network
          </h2>
        </div>
        <div className={styles.grid}>
          {mission ? (
            <article className={styles.panel}>
              <h3 className={styles.label}>Our mission</h3>
              <p className={styles.copy}>{mission}</p>
            </article>
          ) : null}
          {vision ? (
            <article className={styles.panel}>
              <h3 className={styles.label}>Our vision</h3>
              <p className={styles.copy}>{vision}</p>
            </article>
          ) : null}
        </div>
        <p className={styles.more}>
          <Link href="/about">Learn more about NAC</Link>
        </p>
      </div>
    </section>
  );
}
