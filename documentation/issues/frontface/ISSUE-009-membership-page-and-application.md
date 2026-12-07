# ISSUE-009 — Membership page: Why Join, categories, Become a Member

| | |
| --- | --- |
| **Area** | Frontface — Member organisations / membership |
| **Priority** | P1 |
| **Related** | E16 member organisations; **depends on** [ISSUE-013](../admin/ISSUE-013-membership-applications-inbox.md) for the application action |
| **Status** | Open |

## Problem

Public membership today is only a **directory** of member organisations. Client wants a fuller membership landing:

1. **Why Join NAC** (static)
2. **Membership categories & benefits** (static)
3. **Membership directory** (existing published organisations)
4. **Become a Member** CTA → application form (category required) → admin inbox

## Desired behaviour

### Page structure (`/member-organisations` or dedicated `/membership`)

Prefer extending the existing membership route so nav (“Member organisations”) still lands on one coherent page, unless NAC prefers a separate `/membership` URL (then redirect or dual-link).

Order:

1. Why Join NAC — static sections/copy (placeholders OK).
2. Categories & benefits — static cards; category **ids/slugs** must match the form select and ISSUE-013 enum/seed list (agree names with NAC; e.g. Full / Associate / Youth — confirm before coding).
3. Directory — current list/detail behaviour unchanged (published helpers only).
4. CTA **Become a Member** — opens form (same page section, modal, or `/member-organisations/apply`).

### Application form

- Required: selected membership category (one of the published static categories).
- Collect identity fields appropriate for an application (name, organisation, email, phone, message, etc.) — **this is not anonymous**; honeypot + rate limit like inquiries.
- Submit via documented server action from ISSUE-013.
- Success confirmation; no assumption of auto-email unless already in platform scope.

## Acceptance criteria

- [ ] Why Join + categories/benefits + directory + Become a Member CTA on the membership surface.
- [ ] Form requires a category and posts to the admin-backed action.
- [ ] Directory still uses `listPublished…` helpers only; static blocks do not invent Prisma calls.
- [ ] E16 story + data contract updated.
