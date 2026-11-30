import Link from "next/link";
import { prisma } from "@repo/database";
import { isContentStatus } from "../../../lib/content-status";
import { requireAdmin } from "../../../lib/require-admin";
import { StatusBadge } from "../_components/status-badge";
import adminStyles from "../admin.module.css";
import styles from "../cms.module.css";
import { loadStarterHubs } from "./actions";
import own from "./youth-hubs.module.css";

type SearchParams = Promise<{ q?: string; status?: string; done?: string }>;

function flashCopy(done?: string): string | null {
  if (done === "deleted") return "Hub deleted.";
  if (!done?.startsWith("starter-")) return null;
  const n = Number(done.slice("starter-".length));
  return n > 0
    ? `Loaded ${n} starter hubs as drafts. Add 3–5 photos before publishing.`
    : "Starter hubs were already loaded — nothing new to add.";
}

export default async function YouthHubsPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const status = params.status && isContentStatus(params.status) ? params.status : undefined;

  const [hubs, total] = await Promise.all([
    prisma.youthHub.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
      },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { _count: { select: { images: true, spaces: true } } },
    }),
    prisma.youthHub.count(),
  ]);
  const flash = flashCopy(params.done);

  return (
    <section className={adminStyles.panel}>
      <div className={styles.toolbar}>
        <div>
          <p className={adminStyles.eyebrow}>
            <Link href="/admin">← Dashboard</Link>
          </p>
          <h1>Hubs</h1>
        </div>
        <Link href="/admin/youth-hubs/new" className={styles.primaryLink}>
          New hub
        </Link>
      </div>

      {flash ? <p className={own.flash}>{flash}</p> : null}

      {total === 0 ? (
        <div className={own.starter}>
          <h2>No hubs yet</h2>
          <p>
            Load Urban Farming Hub, Youth CSO Hub, Women CSO Hub, and Green Public Spaces as
            drafts. Add photos before publishing.
          </p>
          <form action={loadStarterHubs}>
            <button type="submit" className={styles.button}>
              Load starter hubs
            </button>
          </form>
        </div>
      ) : (
        <>
          <form className={styles.filters} method="get">
            <label>
              Search
              <input name="q" defaultValue={q} placeholder="Name" />
            </label>
            <label>
              Status
              <select name="status" defaultValue={status ?? ""}>
                <option value="">All</option>
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </label>
            <button type="submit" className={styles.ghostButton}>
              Filter
            </button>
          </form>

          {hubs.length === 0 ? (
            <p className={styles.empty}>No hubs match.</p>
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Status</th>
                    <th>Photos</th>
                    <th>Spaces</th>
                    <th>Order</th>
                  </tr>
                </thead>
                <tbody>
                  {hubs.map((hub) => (
                    <tr key={hub.id}>
                      <td>
                        <Link href={`/admin/youth-hubs/${hub.id}`}>{hub.name}</Link>
                      </td>
                      <td>
                        <StatusBadge status={hub.status} />
                      </td>
                      <td>{hub._count.images}</td>
                      <td>{hub._count.spaces}</td>
                      <td>{hub.sortOrder}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}
