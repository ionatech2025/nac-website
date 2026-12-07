import { notFound } from "next/navigation";
import { Archive, ArchiveRestore, MailOpen, Reply } from "lucide-react";
import { membershipCategoryLabel, prisma } from "@repo/database";
import { requireAdmin } from "../../../../lib/require-admin";
import {
  formatInquiryTimestamp,
  initialsOf,
} from "../../../../lib/inquiry-format";
import { ConfirmDelete } from "../../_components/confirm-delete";
import { AsideCard, FormPage } from "../../_components/form/form-page";
import layout from "../../_components/form/form-layout.module.css";
import {
  archiveMembershipApplication,
  deleteMembershipApplication,
  markMembershipUnread,
  saveMembershipNotes,
  unarchiveMembershipApplication,
} from "../actions";
import styles from "../../_components/inbox/detail.module.css";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function MembershipApplicationDetailPage({
  params,
  searchParams,
}: Props) {
  await requireAdmin();
  const { id } = await params;
  const sp = await searchParams;
  if (!UUID_RE.test(id)) notFound();
  const found = await prisma.membershipApplication.findUnique({
    where: { id },
  });
  if (!found) notFound();

  const application =
    found.status === "NEW"
      ? await prisma.membershipApplication.update({
          where: { id },
          data: { status: "READ" },
        })
      : found;

  const received = formatInquiryTimestamp(application.createdAt);
  const replySubject = `Re: NAC membership — ${application.organisationName}`;

  return (
    <FormPage
      backHref="/admin/membership-applications"
      backLabel="Membership applications"
      title={application.organisationName}
      description={`Received ${received}${sp.saved ? " · Notes saved" : ""}`}
      aside={
        <>
          <AsideCard title="Actions">
            <a
              href={`mailto:${application.email}?subject=${encodeURIComponent(replySubject)}`}
              className={styles.reply}
            >
              <Reply size={15} aria-hidden />
              Reply by email
            </a>
            <div className={styles.stack}>
              {application.status !== "ARCHIVED" ? (
                <form action={markMembershipUnread.bind(null, application.id)}>
                  <button type="submit" className={styles.btn}>
                    <MailOpen size={14} aria-hidden />
                    Mark as new
                  </button>
                </form>
              ) : null}
              <form
                action={(
                  application.status === "ARCHIVED"
                    ? unarchiveMembershipApplication
                    : archiveMembershipApplication
                ).bind(null, application.id)}
              >
                <button type="submit" className={styles.btn}>
                  {application.status === "ARCHIVED" ? (
                    <ArchiveRestore size={14} aria-hidden />
                  ) : (
                    <Archive size={14} aria-hidden />
                  )}
                  {application.status === "ARCHIVED"
                    ? "Move to inbox"
                    : "Archive"}
                </button>
              </form>
            </div>
            <div className={layout.actions}>
              <ConfirmDelete
                action={deleteMembershipApplication.bind(null, application.id)}
                warning="The application will be removed for good."
              />
            </div>
          </AsideCard>
          <AsideCard title="Applicant">
            <dl className={layout.meta}>
              <div>
                <dt>Category</dt>
                <dd>{membershipCategoryLabel(application.category)}</dd>
              </div>
              <div>
                <dt>Contact</dt>
                <dd title={application.contactName}>{application.contactName}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd title={application.email}>{application.email}</dd>
              </div>
              {application.phone ? (
                <div>
                  <dt>Phone</dt>
                  <dd>{application.phone}</dd>
                </div>
              ) : null}
              <div>
                <dt>Status</dt>
                <dd>{application.status}</dd>
              </div>
            </dl>
          </AsideCard>
        </>
      }
    >
      <article className={styles.card}>
        <header className={styles.from}>
          <span className={styles.avatar} aria-hidden>
            {initialsOf(application.contactName)}
          </span>
          <span className={styles.who}>
            <span className={styles.name}>{application.contactName}</span>
            <a href={`mailto:${application.email}`} className={styles.email}>
              {application.email}
            </a>
          </span>
          {application.status === "ARCHIVED" ? (
            <span className={`${styles.badge} ${styles.badgeArchived}`}>
              Archived
            </span>
          ) : null}
          <time
            className={styles.when}
            dateTime={application.createdAt.toISOString()}
          >
            {received}
          </time>
        </header>
        <p className={styles.body}>{application.message}</p>
      </article>

      <form
        action={saveMembershipNotes.bind(null, application.id)}
        className={styles.card}
        style={{ marginTop: "1rem" }}
      >
        <label htmlFor="adminNotes">
          <strong>Admin notes</strong>
        </label>
        <textarea
          id="adminNotes"
          name="adminNotes"
          rows={4}
          defaultValue={application.adminNotes ?? ""}
          style={{ width: "100%", marginTop: "0.5rem" }}
        />
        <button type="submit" className={styles.btn} style={{ marginTop: "0.75rem" }}>
          Save notes
        </button>
      </form>
    </FormPage>
  );
}
