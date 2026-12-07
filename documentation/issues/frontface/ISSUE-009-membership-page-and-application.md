# ISSUE-009 — Membership page: Why Join, categories, Become a Member

| | |
| --- | --- |
| **Area** | Frontface — Member organisations / membership |
| **Priority** | P1 |
| **Related** | E16 member organisations; **depends on** [ISSUE-013](../admin/ISSUE-013-membership-applications-inbox.md) for the application action |
| **Status** | Done |

## Problem

Public membership today is only a **directory** of member organisations. Client wants a fuller membership landing:

1. **Why Join NAC** (static)
2. **Membership categories & benefits** (static)
3. **Membership directory** (existing published organisations)
4. **Become a Member** CTA → application form (category required) → admin inbox

## Desired behaviour

### Page structure (`/member-organisations`)

Extended the existing membership route so nav (“Member organisations”) lands on one coherent page.

Order:

1. Why Join NAC — static sections (`membership-copy.ts`).
2. Categories & benefits — `MEMBERSHIP_CATEGORIES` from `@repo/database` (Full / Associate / Youth).
3. Directory — current list/detail behaviour unchanged (published helpers only).
4. CTA **Become a Member** — same-page form `#become-a-member` via `submitMembershipAction`.

### Application form

- Required: membership category (`FULL` | `ASSOCIATE` | `YOUTH`).
- Fields: organisation name, contact name, email, optional phone, message.
- Honeypot `website` + rate limit (same pattern as inquiries).
- Success confirmation; no auto-email.

## Acceptance criteria

- [x] Why Join + categories/benefits + directory + Become a Member CTA on the membership surface.
- [x] Form requires a category and posts to the admin-backed action.
- [x] Directory still uses `listPublished…` helpers only; static blocks do not invent Prisma calls.
- [x] E16 story + data contract updated.
