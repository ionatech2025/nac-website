# ISSUE-013 — Membership applications inbox

| | |
| --- | --- |
| **Area** | Admin — Membership applications |
| **Priority** | P1 |
| **Related** | B12 member orgs, E16; **pairs with** [ISSUE-009](../frontface/ISSUE-009-membership-page-and-application.md) |
| **Status** | Open |

## Problem

There is no way for visitors to apply for membership, or for staff to see applications. Directory CMS (`MemberOrganisation`) stays as-is; applications are a **new inbox**, similar to inquiries.

## Desired behaviour

- New model for applications (separate from published `MemberOrganisation` rows).
- Public server action + validation (honeypot, rate limit, generic errors).
- Required **membership category** matching the static frontface list (shared enum or shared const in `@repo/database` / validation package — single source of truth).
- Admin: list (unread/archived), detail, mark read, archive; optional admin notes.
- Sidebar entry under Content or Inbox (e.g. next to Inquiries).
- Do **not** auto-create a `MemberOrganisation` from an application in v1 (staff review offline / manually publish orgs).

## Suggested schema

```prisma
enum MembershipApplicationStatus {
  NEW
  READ
  ARCHIVED
}

/// Confirm category labels with NAC before locking the enum.
enum MembershipCategory {
  FULL          // example — replace with NAC’s real set
  ASSOCIATE
  YOUTH
  // …
}

model MembershipApplication {
  id           String                       @id @default(uuid()) @db.Uuid
  category     MembershipCategory
  /// If NAC needs free-text “Other” later, add optional categoryOther String?
  organisationName String
  contactName  String
  email        String
  phone        String?
  message      String
  status       MembershipApplicationStatus  @default(NEW)
  adminNotes   String?
  createdAt    DateTime                     @default(now())

  @@index([status, createdAt])
}
```

Exact applicant fields: align with ISSUE-009 form; adjust before implement if NAC supplies a field list.

## Migration (no data loss)

1. Additive only: create enum(s) + `MembershipApplication` table.
2. No changes to `MemberOrganisation` / images — directory content untouched.
3. No backfill required (empty inbox).

## Public contract (for Dev A)

Document in E16 / frontend overview:

- Server action name + fields + honeypot.
- Category enum values (must match static “categories & benefits” cards).
- Success / validation / rate-limit error shapes (follow inquiry pattern).

## Acceptance criteria

- [ ] Migration adds application table without touching member org data.
- [ ] Admin can view/filter applications and update status.
- [ ] Public submit path rate-limited and validated; category required.
- [ ] B12/E16 stories + data contract updated.
