import Link from "next/link";
import { prisma } from "@repo/database";
import { requireAdmin } from "../../../../lib/require-admin";
import adminStyles from "../../admin.module.css";
import styles from "../../cms.module.css";
import { SpaceForm } from "../space-form";

type Props = { searchParams: Promise<{ error?: string }> };

export default async function NewYouthSpacePage({ searchParams }: Props) {
  await requireAdmin();
  const { error } = await searchParams;
  const [hubs, regions] = await Promise.all([
    prisma.youthHub.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true, status: true },
    }),
    prisma.youthRegion.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
  ]);

  if (hubs.length === 0) {
    return (
      <section className={adminStyles.panel}>
        <h1>New youth space</h1>
        <p className={styles.empty}>
          Every space belongs to a hub. <Link href="/admin/youth-hubs/new">Create a hub</Link> first.
        </p>
      </section>
    );
  }

  if (regions.length === 0) {
    return (
      <section className={adminStyles.panel}>
        <h1>New youth space</h1>
        <p className={styles.empty}>
          Load starter spaces from the <Link href="/admin/youth-spaces">Youth spaces</Link> page to
          create the regions, or add regions in the database seed.
        </p>
      </section>
    );
  }

  return <SpaceForm hubs={hubs} regions={regions} error={error} />;
}
