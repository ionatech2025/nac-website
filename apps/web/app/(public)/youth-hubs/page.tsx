import type { Metadata } from "next";
import { RegionList } from "@/components/youth-spaces/region-list";
import {
  listYouthHubs,
  YOUTH_SPACES_INTRO,
} from "@/lib/youth-spaces-data";
import { publicPageMetadata } from "@/lib/page-metadata";
import styles from "../youth-spaces/youth-spaces.module.css";

export const metadata: Metadata = publicPageMetadata({
  title: "Youth Hubs",
  description: YOUTH_SPACES_INTRO,
  path: "/youth-hubs",
});

export default async function YouthHubsPage() {
  const hubs = await listYouthHubs();

  return (
    <section className={styles.page} aria-labelledby="youth-hubs-heading">
      <p className={styles.eyebrow}>Network for Active Citizens</p>
      <h1 id="youth-hubs-heading" className={styles.title}>
        Youth Hubs
      </h1>
      <p className={styles.lead}>{YOUTH_SPACES_INTRO}</p>
      <RegionList regions={hubs} />
    </section>
  );
}
