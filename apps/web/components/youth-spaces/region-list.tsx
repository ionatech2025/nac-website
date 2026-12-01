import Link from "next/link";
import { EmptyState } from "@/components/content-states";
import {
  regionSectionId,
  type YouthHubGroup,
} from "@/lib/youth-spaces-data";
import { SpaceCard } from "./space-card";
import styles from "./region-list.module.css";

type Props = {
  regions: YouthHubGroup[];
};

export function RegionList({ regions }: Props) {
  if (regions.length === 0) {
    return (
      <EmptyState
        title="No youth hubs published yet"
        message="Hubs and their spaces will appear here when they are published."
      />
    );
  }

  return (
    <div className={styles.wrap}>
      {regions.length > 1 ? (
        <nav className={styles.jumps} aria-label="Jump to hub">
          <p className={styles.jumpsLabel}>Hubs</p>
          <ul className={styles.jumpsList}>
            {regions.map((hub) => (
              <li key={hub.id}>
                <a href={`#${regionSectionId(hub.name)}`}>{hub.name}</a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      {regions.map((hub) => (
        <section
          key={hub.id}
          id={regionSectionId(hub.name)}
          className={styles.region}
          aria-labelledby={`${regionSectionId(hub.name)}-heading`}
        >
          <div className={styles.regionHead}>
            <h2
              id={`${regionSectionId(hub.name)}-heading`}
              className={styles.regionTitle}
            >
              {hub.name}
            </h2>
            <Link href={`/youth-hubs/${hub.slug}`} className={styles.hubLink}>
              View hub
            </Link>
          </div>
          {hub.summary?.trim() ? (
            <p className={styles.hubSummary}>{hub.summary.trim()}</p>
          ) : null}
          <ul className={styles.spaces}>
            {hub.spaces.map((space) => (
              <SpaceCard key={space.id} space={space} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
