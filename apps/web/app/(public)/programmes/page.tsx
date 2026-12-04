import type { Metadata } from "next";
import { ProgrammeList } from "@/components/programmes/programme-list";
import { ProgrammesHero } from "@/components/programmes/programmes-hero";
import { publicPageMetadata } from "@/lib/page-metadata";
import { listProgrammes } from "@/lib/programmes-data";
import styles from "./programmes.module.css";

export const metadata: Metadata = publicPageMetadata({
  title: "Programmes",
  description:
    "Explore NAC’s programme areas — governance, climate resilience, community journalism, and youth organizing.",
  path: "/programmes",
});

export default async function ProgrammesPage() {
  const programmes = await listProgrammes();
  const heroImage = programmes[0]?.cover ?? null;

  return (
    <div className={styles.page}>
      <ProgrammesHero image={heroImage} />
      <div className={styles.body}>
        <ProgrammeList programmes={programmes} />
      </div>
    </div>
  );
}
