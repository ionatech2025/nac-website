import { CheckCheck, CircleCheck } from "lucide-react";
import { prisma } from "@repo/database";
import { requireAdmin } from "../../../lib/require-admin";
import {
  MEMBERSHIP_PAGE_SIZE,
  type MembershipSearchParams,
  membershipWhere,
  parseMembershipFilters,
} from "../../../lib/membership-filters";
import { markAllMembershipRead } from "./actions";
import {
  MembershipEmpty,
  MembershipApplicationList,
  MembershipPager,
} from "./application-list";
import { MembershipFiltersBar, MembershipTabs } from "./toolbar";
import styles from "../_components/inbox/inbox.module.css";
import toolbar from "../_components/inbox/toolbar.module.css";

const DONE_COPY: Record<string, string> = {
  archived: "Application archived.",
  deleted: "Application deleted permanently.",
  unread: "Marked as new.",
};

type Props = {
  searchParams: Promise<MembershipSearchParams & { done?: string }>;
};

export default async function MembershipApplicationsPage({
  searchParams,
}: Props) {
  await requireAdmin();
  const sp = await searchParams;
  const filters = parseMembershipFilters(sp);
  const where = membershipWhere(filters);

  const [items, total, inbox, newCount, read, archived] = await Promise.all([
    prisma.membershipApplication.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (filters.page - 1) * MEMBERSHIP_PAGE_SIZE,
      take: MEMBERSHIP_PAGE_SIZE,
    }),
    prisma.membershipApplication.count({ where }),
    prisma.membershipApplication.count({
      where: { status: { in: ["NEW", "READ"] } },
    }),
    prisma.membershipApplication.count({ where: { status: "NEW" } }),
    prisma.membershipApplication.count({ where: { status: "READ" } }),
    prisma.membershipApplication.count({ where: { status: "ARCHIVED" } }),
  ]);
  const done = sp.done ? DONE_COPY[sp.done] : undefined;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Membership applications</h1>
          <p className={styles.description}>
            Applications from the public Become a Member form.
            {newCount > 0 ? ` ${newCount} new.` : " You're all caught up."}
          </p>
        </div>
        {newCount > 0 ? (
          <form action={markAllMembershipRead}>
            <button type="submit" className={toolbar.markAll}>
              <CheckCheck size={15} aria-hidden />
              Mark all as read
            </button>
          </form>
        ) : null}
      </header>

      {done ? (
        <div className={toolbar.flash} role="status">
          <CircleCheck size={16} aria-hidden />
          {done}
        </div>
      ) : null}

      <MembershipTabs
        filters={filters}
        counts={{ inbox, new: newCount, read, archived }}
      />

      <section className={styles.card} aria-label="Membership applications">
        <MembershipFiltersBar filters={filters} />
        {items.length === 0 ? (
          <MembershipEmpty filters={filters} />
        ) : (
          <>
            <MembershipApplicationList items={items} />
            <MembershipPager filters={filters} total={total} />
          </>
        )}
      </section>
    </div>
  );
}
