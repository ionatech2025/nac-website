import Link from "next/link";
import { ChevronLeft, ChevronRight, Inbox } from "lucide-react";
import {
  membershipCategoryLabel,
  type MembershipApplication,
} from "@repo/database";
import {
  MEMBERSHIP_PAGE_SIZE,
  type MembershipFilters,
  hasActiveMembershipFilters,
  membershipListHref,
} from "../../../lib/membership-filters";
import {
  formatInboxDate,
  initialsOf,
  inquirySnippet,
} from "../../../lib/inquiry-format";
import styles from "../_components/inbox/inbox.module.css";

export function MembershipApplicationList({
  items,
}: {
  items: MembershipApplication[];
}) {
  return (
    <ul className={styles.list}>
      {items.map((item) => {
        const unread = item.status === "NEW";
        return (
          <li key={item.id}>
            <Link
              href={`/admin/membership-applications/${item.id}`}
              className={unread ? `${styles.row} ${styles.unread}` : styles.row}
            >
              <span
                className={unread ? styles.dot : `${styles.dot} ${styles.dotRead}`}
                aria-label={unread ? "New" : undefined}
              />
              <span className={styles.avatar} aria-hidden>
                {initialsOf(item.contactName)}
              </span>
              <span className={styles.sender}>
                <span className={styles.name}>{item.organisationName}</span>
                <span className={styles.email}>{item.contactName}</span>
              </span>
              <span className={styles.subjectLine}>
                <span className={styles.subject}>
                  {membershipCategoryLabel(item.category)}
                </span>
                {" — "}
                {inquirySnippet(item.message)}
              </span>
              <time
                className={styles.date}
                dateTime={item.createdAt.toISOString()}
              >
                {formatInboxDate(item.createdAt)}
              </time>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function MembershipEmpty({ filters }: { filters: MembershipFilters }) {
  const filtered = hasActiveMembershipFilters(filters);
  return (
    <div className={styles.empty}>
      <span className={styles.emptyIcon}>
        <Inbox size={22} aria-hidden />
      </span>
      <p className={styles.emptyTitle}>
        {filtered ? "No applications match" : "Nothing here"}
      </p>
      {filtered
        ? "Try a different search or tab."
        : filters.view === "archived"
          ? "Archived applications will appear here."
          : "New membership applications will appear here."}
    </div>
  );
}

export function MembershipPager({
  filters,
  total,
}: {
  filters: MembershipFilters;
  total: number;
}) {
  const pages = Math.max(1, Math.ceil(total / MEMBERSHIP_PAGE_SIZE));
  const start = (filters.page - 1) * MEMBERSHIP_PAGE_SIZE + 1;
  const end = Math.min(total, filters.page * MEMBERSHIP_PAGE_SIZE);
  const prev = filters.page > 1;
  const next = filters.page < pages;

  return (
    <div className={styles.pager}>
      <span>
        {start}–{end} of {total}
      </span>
      <div className={styles.pagerLinks}>
        <Link
          href={membershipListHref(filters, { page: filters.page - 1 })}
          className={
            prev ? styles.pagerBtn : `${styles.pagerBtn} ${styles.pagerDisabled}`
          }
          aria-disabled={!prev}
        >
          <ChevronLeft size={14} aria-hidden /> Newer
        </Link>
        <Link
          href={membershipListHref(filters, { page: filters.page + 1 })}
          className={
            next ? styles.pagerBtn : `${styles.pagerBtn} ${styles.pagerDisabled}`
          }
          aria-disabled={!next}
        >
          Older <ChevronRight size={14} aria-hidden />
        </Link>
      </div>
    </div>
  );
}
