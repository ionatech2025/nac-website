import Link from "next/link";
import { notFound } from "next/navigation";
import { Archive, ArchiveRestore, MailOpen, MessageCircle } from "lucide-react";
import {
  getPublicSiteSettings,
  membershipCategoryLabel,
  prisma,
} from "@repo/database";
import { requireAdmin } from "../../../../lib/require-admin";
import {
  formatInquiryTimestamp,
  initialsOf,
} from "../../../../lib/inquiry-format";
import { membershipApplicationWhatsAppHref } from "../../../../lib/membership-whatsapp";
import { ConfirmDelete } from "../../_components/confirm-delete";
import { AsideCard, FormPage } from "../../_components/form/form-page";
import layout from "../../_components/form/form-layout.module.css";
import {
  archiveMembershipApplication,
  deleteMembershipApplication,
  markMembershipUnread,
  unarchiveMembershipApplication,
} from "../actions";
import { MembershipNotesForm } from "../notes-form";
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

  const settings = await getPublicSiteSettings();
  const received = formatInquiryTimestamp(application.createdAt);
  const whatsappHref = membershipApplicationWhatsAppHref(
    settings.contact.membershipCoordinatorWhatsapp,
    {
      organisationName: application.organisationName,
      category: application.category,
      contactName: application.contactName,
      email: application.email,
      phone: application.phone,
      message: application.message,
      receivedLabel: received,
    },
  );

  return (
    <FormPage
      backHref="/admin/membership-applications"
      backLabel="Membership applications"
      title={application.organisationName}
      description={`Received ${received}${sp.saved ? " · Notes saved" : ""}`}
      aside={
        <>
          <AsideCard title="Actions">
            {whatsappHref ? (
              <a
                href={whatsappHref}
                className={styles.reply}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={15} aria-hidden />
                Share on WhatsApp
              </a>
            ) : (
              <p className={styles.mutedNote}>
                Set the Membership Coordinator WhatsApp number in{" "}
                <Link href="/admin/settings#contact">Site settings</Link> to
                share applications.
              </p>
            )}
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

      <MembershipNotesForm
        id={application.id}
        adminNotes={application.adminNotes}
      />
    </FormPage>
  );
}
