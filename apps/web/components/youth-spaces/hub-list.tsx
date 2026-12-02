import { EmptyState } from "@/components/content-states";
import type { YouthHubCard } from "@/lib/youth-spaces-data";
import { HubCard } from "./hub-card";
import styles from "./hub-list.module.css";

type Props = {
  hubs: YouthHubCard[];
};

export function HubList({ hubs }: Props) {
  if (hubs.length === 0) {
    return (
      <EmptyState
        title="No youth hubs published yet"
        message="Publish hubs in admin to list them here for visitors."
      />
    );
  }

  return (
    <ul className={styles.list}>
      {hubs.map((hub) => (
        <HubCard key={hub.id} hub={hub} />
      ))}
    </ul>
  );
}
