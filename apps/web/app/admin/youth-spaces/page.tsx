import Link from "next/link";
import { prisma, type Prisma } from "@repo/database";
import { isContentStatus } from "../../../lib/content-status";
import { requireAdmin } from "../../../lib/require-admin";
import { StatusBadge } from "../_components/status-badge";
import adminStyles from "../admin.module.css";
import styles from "../cms.module.css";
import { loadStarterSpaces } from "./actions";
import own from "./youth-spaces.module.css";

type SearchParams = Promise<{ q?: string; hub?: string; status?: string; done?: string }>;

function flashCopy(done?: string): string | null {
  if (!done?.startsWith("starter-")) return null;
  const n = Number(done.slice("starter-".length));
  return n > 0
    ? `Loaded ${n} starter spaces as drafts. Assign each to a hub, then publish.`
    : "Starter spaces were already loaded — nothing new to add.";
}

export default async function YouthSpacesPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const status = params.status && isContentStatus(params.status) ? params.status : undefined;

  const hubs = await prisma.youthHub.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true },
  });
  const hubId = hubs.some((h) => h.id === params.hub) ? params.hub : undefined;

  const where: Prisma.YouthSpaceWhereInput = {
    ...(status ? { status } : {}),
    ...(hubId ? { hubId } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { location: { contains: q, mode: "insensitive" } },
            {
              organisations: {
                some: { name: { contains: q, mode: "insensitive" } },
              },
            },
          ],
        }
      : {}),
  };
  const [spaces, total] = await Promise.all([
    prisma.youthSpace.findMany({
      where,
      orderBy: [
        { hub: { sortOrder: "asc" } },
        { sortOrder: "asc" },
        { name: "asc" },
      ],
      include: {
        hub: { select: { name: true } },
        region: { select: { name: true } },
        organisations: { orderBy: { sortOrder: "asc" }, select: { name: true }, take: 3 },
        _count: { select: { organisations: true } },
      },
    }),
    prisma.youthSpace.count(),
  ]);
  const flash = flashCopy(params.done);

  return (
    <section className={adminStyles.panel}>
      <div className={styles.toolbar}>
        <div>
          <p className={adminStyles.eyebrow}>
            <Link href="/admin">← Dashboard</Link>
          </p>
          <h1>Youth spaces</h1>
        </div>
        <div className={own.actions}>
          <Link href="/admin/youth-hubs" className={styles.ghostButton}>
            Hubs
          </Link>
          <Link href="/admin/youth-spaces/new" className={styles.primaryLink}>
            New space
          </Link>
        </div>
      </div>

      {flash ? <p className={own.flash}>{flash}</p> : null}

      {total === 0 ? (
        <div className={own.starter}>
          <h2>No youth spaces yet</h2>
          <p>
            Load the Appendix A starter list as drafts, or create a space after you have a hub and
            regions.
          </p>
          <form action={loadStarterSpaces}>
            <button type="submit" className={styles.button}>
              Load starter spaces
            </button>
          </form>
        </div>
      ) : (
        <>
          <form className={styles.filters} method="get">
            <label>
              Search
              <input name="q" defaultValue={q} placeholder="Name, location or organisation" />
            </label>
            <label>
              Hub
              <select name="hub" defaultValue={hubId ?? ""}>
                <option value="">All hubs</option>
                {hubs.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name}
                  </option>
                ))}
              </select>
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

          {spaces.length === 0 ? (
            <p className={styles.empty}>No youth spaces match.</p>
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Space</th>
                    <th>Hub</th>
                    <th>Region</th>
                    <th>Organisations</th>
                    <th>Status</th>
                    <th>Order</th>
                  </tr>
                </thead>
                <tbody>
                  {spaces.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <Link href={`/admin/youth-spaces/${s.id}`}>{s.name}</Link>
                        {s.location ? <span className={own.sub}>{s.location}</span> : null}
                      </td>
                      <td>{s.hub?.name ?? <span className={own.muted}>—</span>}</td>
                      <td>{s.region.name}</td>
                      <td>
                        {s._count.organisations === 0 ? (
                          <span className={own.muted}>—</span>
                        ) : (
                          s.organisations.map((o) => o.name).join(", ")
                        )}
                      </td>
                      <td>
                        <StatusBadge status={s.status} />
                      </td>
                      <td>{s.sortOrder}</td>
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
