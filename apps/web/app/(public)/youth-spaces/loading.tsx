import { LoadingState } from "@/components/content-states";
import styles from "./youth-spaces.module.css";

export default function YouthSpacesLoading() {
  return (
    <div className={styles.page}>
      <LoadingState
        title="Loading youth hubs"
        message="Fetching published hubs…"
      />
    </div>
  );
}
