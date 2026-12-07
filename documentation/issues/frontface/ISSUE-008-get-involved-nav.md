# ISSUE-008 — Get Involved nav (houses Opportunities)

| | |
| --- | --- |
| **Area** | Frontface — Navigation & Opportunities |
| **Priority** | P1 |
| **Related** | E01, E08; **pairs with** [ISSUE-012](../admin/ISSUE-012-opportunity-categories-required.md) |
| **Status** | Open |

## Problem

**Opportunities** is a top-level nav item. Client wants a **Get Involved** group that includes Opportunities plus static entry points for partnering, donate/support, jobs & internships, and volunteer.

## Desired behaviour

### Navigation

```
Get Involved
  ├── Partner with Us
  ├── Donate / Support Us
  ├── Jobs & Internships
  ├── Volunteer
  └── Opportunities          (existing /opportunities list + detail)
```

- Replace the standalone Opportunities link with this group.
- First four children may be **static pages** or in-page anchors under `/get-involved` for v1 (copy placeholders until NAC supplies content). Prefer one hub page with sections + a clear link to Opportunities, **or** separate lightweight routes under `/get-involved/*`.
- Jobs & Internships / Volunteer may deep-link to `/opportunities` filtered by type once ISSUE-012 makes types required and seeded — if filters are not ready, link to the full Opportunities list with a note.

### Opportunities UI

- Opportunity cards/detail show the **required** type label (Job, Internship, Volunteering, Consultancy, or custom Other).
- List filters (optional enhancement): filter chips by type using `listOpportunityTypesInUse()` (already exists) once types are always set.

### Redirects

- Keep `/opportunities` and `/opportunities/[slug]` working.
- If a new hub URL is introduced, add redirects only as needed.

## Acceptance criteria

- [ ] Primary nav shows **Get Involved** with the four client options + Opportunities.
- [ ] Opportunities remain reachable and listed/detailed as today.
- [ ] Type label visible on public opportunity surfaces once admin enforces type.
- [ ] E01 + E08 stories updated.
