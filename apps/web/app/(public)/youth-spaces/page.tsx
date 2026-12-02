import type { Metadata } from "next";
import { HubList } from "@/components/youth-spaces/hub-list";
import {
  listYouthHubs,
  YOUTH_SPACES_INTRO,
} from "@/lib/youth-spaces-data";
import { publicPageMetadata } from "@/lib/page-metadata";
import styles from "./youth-spaces.module.css";

export const metadata: Metadata = publicPageMetadata({
  title: "Youth Hubs",
  description: YOUTH_SPACES_INTRO,
  path: "/youth-spaces",
});

export default async function YouthSpacesPage() {
  const hubs = await listYouthHubs();

  return (
    <section className={styles.page} aria-labelledby="youth-spaces-heading">
      <p className={styles.eyebrow}>Network for Active Citizens</p>
      <h1 id="youth-spaces-heading" className={styles.title}>
        Youth Hubs
      </h1>
      <p className={styles.lead}>{YOUTH_SPACES_INTRO}</p>
      <HubList hubs={hubs} />
    </section>
  );
}
