import Link from "next/link";
import { prisma } from "@repo/database";
import { requireAdmin } from "../../../../lib/require-admin";
import adminStyles from "../../admin.module.css";
import styles from "../../cms.module.css";
import { ConfirmDelete } from "../../_components/confirm-delete";
import { createRegion, deleteRegion, updateRegion } from "../region-actions";
import own from "../youth-spaces.module.css";

type SearchParams = Promise<{ done?: string; error?: string }>;

const DONE: Record<string, string> = {
  created: "Hub added.",
  saved: "Hub saved.",
  deleted: "Hub deleted.",
};

const ERRORS: Record<string, string> = {
  validation: "A hub needs a name (up to 80 characters).",
  duplicate: "A hub with that name already exists.",
  video: "Use a YouTube or Vimeo link only (or leave video blank).",
  "not-empty": "That hub still has spaces. Move them first.",
};

export default async function YouthRegionsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await requireAdmin();
  const { done, error } = await searchParams;
  const regions = await prisma.youthRegion.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { spaces: true } } },
  });
  const nextOrder = (regions.at(-1)?.sortOrder ?? -1) + 1;

  return (
    <section className={adminStyles.panel}>
      <div className={styles.toolbar}>
        <div>
          <p className={adminStyles.eyebrow}>
            <Link href="/admin/youth-spaces">← Youth spaces</Link>
          </p>
          <h1>Youth hubs</h1>
          <p className={own.sub}>
            Hubs group youth spaces and can include an optional YouTube/Vimeo
            video on the public hub page.
          </p>
        </div>
      </div>

      {done && DONE[done] ? <p className={own.flash}>{DONE[done]}</p> : null}
      {error && ERRORS[error] ? (
        <p className={own.flashError}>{ERRORS[error]}</p>
      ) : null}

      <div className={styles.filters}>
        <form action={createRegion} className={own.regionFormWide}>
          <input
            name="name"
            required
            maxLength={80}
            placeholder="New hub, e.g. Kampala"
            aria-label="Hub name"
          />
          <input
            name="sortOrder"
            type="number"
            min={0}
            defaultValue={nextOrder}
            aria-label="Order"
          />
          <input
            name="videoUrl"
            type="url"
            placeholder="Optional YouTube/Vimeo URL"
            aria-label="Hub video URL"
          />
          <textarea
            name="summary"
            rows={2}
            maxLength={2000}
            placeholder="Optional short hub summary"
            aria-label="Hub summary"
          />
          <button type="submit" className={`${styles.button} ${own.small}`}>
            Add hub
          </button>
        </form>
      </div>

      {regions.length === 0 ? (
        <p className={styles.empty}>No hubs yet.</p>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Hub details</th>
                <th>Spaces</th>
                <th aria-label="Delete" />
              </tr>
            </thead>
            <tbody>
              {regions.map((r) => (
                <tr key={r.id}>
                  <td>
                    <form
                      action={updateRegion.bind(null, r.id)}
                      className={own.regionFormWide}
                    >
                      <input
                        name="name"
                        required
                        maxLength={80}
                        defaultValue={r.name}
                        aria-label="Hub name"
                      />
                      <input
                        name="sortOrder"
                        type="number"
                        min={0}
                        defaultValue={r.sortOrder}
                        aria-label="Order"
                      />
                      <input
                        name="videoUrl"
                        type="url"
                        defaultValue={r.videoUrl ?? ""}
                        placeholder="YouTube/Vimeo URL"
                        aria-label="Hub video URL"
                      />
                      <textarea
                        name="summary"
                        rows={2}
                        maxLength={2000}
                        defaultValue={r.summary ?? ""}
                        placeholder="Short hub summary"
                        aria-label="Hub summary"
                      />
                      <p className={own.sub}>
                        Public: /youth-hubs/{r.slug}
                      </p>
                      <button
                        type="submit"
                        className={`${styles.ghostButton} ${own.small}`}
                      >
                        Save
                      </button>
                    </form>
                  </td>
                  <td>
                    <Link href={`/admin/youth-spaces?region=${r.id}`}>
                      {r._count.spaces}
                    </Link>
                  </td>
                  <td>
                    {r._count.spaces === 0 ? (
                      <ConfirmDelete
                        action={deleteRegion.bind(null, r.id)}
                        label="Delete"
                      />
                    ) : (
                      <span className={own.sub}>Has spaces</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
