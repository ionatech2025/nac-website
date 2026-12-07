# ISSUE-013 — Membership applications inbox

| | |
| --- | --- |
| **Area** | Admin — Membership applications |
| **Priority** | P1 |
| **Related** | B12 member orgs, E16; **pairs with** [ISSUE-009](../frontface/ISSUE-009-membership-page-and-application.md) |
| **Status** | Done |

## Problem

There is no way for visitors to apply for membership, or for staff to see applications. Directory CMS (`MemberOrganisation`) stays as-is; applications are a **new inbox**, similar to inquiries.

## Desired behaviour

- Model `MembershipApplication` with `MembershipCategory` + `MembershipApplicationStatus`.
- Public `submitMembershipAction` (honeypot, rate limit, generic errors).
- Categories: Full / Associate / Youth (`MEMBERSHIP_CATEGORIES` in `@repo/database`).
- Admin: `/admin/membership-applications` — list (inbox/new/read/archived), detail, mark new, archive, notes, delete.
- Share on WhatsApp uses Site settings `membershipCoordinatorWhatsapp` (separate from public `whatsapp`).
- Sidebar under Inbox.
- Does **not** auto-create a `MemberOrganisation` in v1.
- Home/About key figures include live Membership Requests + Inquiries totals.

## Migration (no data loss)

1. Additive only: enums + `MembershipApplication` table (`20261207150000_membership_applications`).
2. No changes to `MemberOrganisation` / images.
3. No backfill required.

## Acceptance criteria

- [x] Migration adds application table without touching member org data.
- [x] Admin can view/filter applications and update status.
- [x] Public submit path rate-limited and validated; category required.
- [x] E16 / data contract updated.
