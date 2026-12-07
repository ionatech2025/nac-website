import { Landmark, Megaphone, Network } from "lucide-react";
import { WHY_JOIN_POINTS } from "@/lib/membership-copy";
import styles from "./membership-why-join.module.css";

const WHY_ICONS = {
  network: Network,
  voice: Megaphone,
  hubs: Landmark,
} as const;

export function MembershipWhyJoin() {
  return (
    <section className={styles.block} aria-labelledby="why-join-heading">
      <p className={styles.kicker}>Why join</p>
      <h1 id="why-join-heading" className={styles.title}>
        Built for organisations that organise
      </h1>
      <p className={styles.lead}>
        Membership connects your organisation to a living network of active
        citizens — programmes, hubs and collective voice.
      </p>
      <ul className={styles.grid}>
        {WHY_JOIN_POINTS.map((point) => {
          const Icon = WHY_ICONS[point.id];
          return (
            <li key={point.id} className={styles.card}>
              <span className={styles.iconWrap} aria-hidden>
                <Icon size={20} strokeWidth={1.75} />
              </span>
              <h2 className={styles.cardTitle}>{point.title}</h2>
              <p className={styles.cardBody}>{point.body}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
