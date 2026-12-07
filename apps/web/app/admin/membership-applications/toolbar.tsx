import Link from "next/link";
import { Search } from "lucide-react";
import {
  type MembershipFilters,
  type MembershipView,
  hasActiveMembershipFilters,
  membershipListHref,
} from "../../../lib/membership-filters";
import styles from "../_components/inbox/toolbar.module.css";

const TAB_LABELS: Record<MembershipView, string> = {
  inbox: "Inbox",
  new: "New",
  read: "Read",
  archived: "Archived",
};

export function MembershipTabs({
  filters,
  counts,
}: {
  filters: MembershipFilters;
  counts: Record<MembershipView, number>;
}) {
  return (
    <nav className={styles.tabs} aria-label="Application views">
      {(Object.keys(TAB_LABELS) as MembershipView[]).map((view) => {
        const active = filters.view === view;
        return (
          <Link
            key={view}
            href={membershipListHref(filters, { view, page: 1 })}
            className={active ? `${styles.tab} ${styles.tabActive}` : styles.tab}
            aria-current={active ? "page" : undefined}
          >
            {TAB_LABELS[view]}
            <span className={styles.count}>{counts[view]}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function MembershipFiltersBar({
  filters,
}: {
  filters: MembershipFilters;
}) {
  return (
    <form method="get" className={styles.filters} role="search">
      {filters.view !== "inbox" ? (
        <input type="hidden" name="view" value={filters.view} />
      ) : null}
      <label className={`${styles.field} ${styles.search}`}>
        Search
        <Search size={15} className={styles.searchIcon} aria-hidden />
        <input
          name="q"
          type="search"
          defaultValue={filters.q}
          placeholder="Organisation, contact or email"
        />
      </label>
      <button type="submit" className={styles.apply}>
        Apply
      </button>
      {hasActiveMembershipFilters(filters) ? (
        <Link
          href={membershipListHref(filters, { q: "", page: 1 })}
          className={styles.clear}
        >
          Clear
        </Link>
      ) : null}
    </form>
  );
}
