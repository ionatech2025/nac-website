# ISSUE-008 — Get Involved nav (houses Opportunities)

| | |
| --- | --- |
| **Area** | Frontface — Navigation & Opportunities |
| **Priority** | P1 |
| **Related** | E01, E08; **pairs with** [ISSUE-012](../admin/ISSUE-012-opportunity-categories-required.md) |
| **Status** | Done |

## Problem

**Opportunities** is a top-level nav item. Client wants a **Get Involved** group that includes Opportunities plus static entry points for partnering, donate/support, jobs & internships, and volunteer.

## Desired behaviour

### Navigation

```
Get Involved
  ├── Partner with Us
  ├── Donate / Support Us
  └── Opportunities          (existing /opportunities list + detail)
```

- Replace the standalone Opportunities link with this group.
- Hub page `/get-involved` covers partner / donate / opportunities. Job, internship, volunteering, etc. are **not** separate nav items — use the Type filter on `/opportunities`.

### Opportunities UI

- Opportunity cards/detail show the **required** type label (Job, Internship, Volunteering, Consultancy, or custom Other).
- List Type filter uses `listPublicOpportunityTypes()` (full catalog, excludes seed `other`).

### Redirects

- Keep `/opportunities` and `/opportunities/[slug]` working.
- If a new hub URL is introduced, add redirects only as needed.

## Acceptance criteria

- [x] Primary nav shows **Get Involved** with Partner, Donate/Support, and Opportunities (types filter on the list page).
- [x] Opportunities remain reachable and listed/detailed as today.
- [x] Type label visible on public opportunity surfaces once admin enforces type.
- [x] E01 + E08 stories updated.
