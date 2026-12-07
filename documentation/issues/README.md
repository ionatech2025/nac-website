# Issues

Client and platform change tickets. Grouped by owner:

| Folder | Owner |
| --- | --- |
| [`admin/`](./admin/) | Dev B — schema, migrations, admin UI, public helpers / server actions |
| [`frontface/`](./frontface/) | Dev A — public UI, nav, forms (uses `@repo/database` contract only) |

Cross-links: each ticket lists its paired issue under **Related**.

## Completed (legacy flat files)

| ID | Title | Priority | Status |
| --- | --- | --- | --- |
| [ISSUE-001](./ISSUE-001-programme-images.md) | Programme gallery images (max 3) | P1 | Done |
| [ISSUE-002](./ISSUE-002-about-us-structured-content.md) | About Us structured content | P1 | Done |
| [ISSUE-003](./ISSUE-003-server-action-upload-body-limit.md) | Server Action upload body limit | P0 | Done |
| [ISSUE-004](./ISSUE-004-about-hero-intro.md) | About Us hero / intro | P1 | Done |

## Open — admin

| ID | Title | Priority | Status | Pairs with |
| --- | --- | --- | --- | --- |
| [ISSUE-010](./admin/ISSUE-010-complaint-feedback-kind.md) | Complaint vs Feedback kind + inbox filter | P1 | Done | [ISSUE-006](./frontface/ISSUE-006-complaint-feedback-form.md) |
| [ISSUE-011](./admin/ISSUE-011-digital-tools-cms.md) | Digital Tools CMS (replace External services) | P1 | Done | [ISSUE-007](./frontface/ISSUE-007-resources-nav-and-digital-tools.md) |
| [ISSUE-012](./admin/ISSUE-012-opportunity-categories-required.md) | Required opportunity categories + Other | P1 | Done | [ISSUE-008](./frontface/ISSUE-008-get-involved-nav.md) |
| [ISSUE-013](./admin/ISSUE-013-membership-applications-inbox.md) | Membership applications inbox | P1 | Open | [ISSUE-009](./frontface/ISSUE-009-membership-page-and-application.md) |

## Open — frontface

| ID | Title | Priority | Status | Pairs with |
| --- | --- | --- | --- | --- |
| [ISSUE-005](./frontface/ISSUE-005-contact-map-and-faqs.md) | Contact: Google Map pin + FAQs on inquiry & complaint | P1 | Done | — (static / site settings address) |
| [ISSUE-006](./frontface/ISSUE-006-complaint-feedback-form.md) | Complaint / Feedback category on anonymous form | P1 | Done | [ISSUE-010](./admin/ISSUE-010-complaint-feedback-kind.md) |
| [ISSUE-007](./frontface/ISSUE-007-resources-nav-and-digital-tools.md) | Resources nav + Digital Tools page | P1 | Done | [ISSUE-011](./admin/ISSUE-011-digital-tools-cms.md) |
| [ISSUE-008](./frontface/ISSUE-008-get-involved-nav.md) | Get Involved nav; Opportunities under it | P1 | Done | [ISSUE-012](./admin/ISSUE-012-opportunity-categories-required.md) |
| [ISSUE-009](./frontface/ISSUE-009-membership-page-and-application.md) | Membership: Why Join, categories, Become a Member | P1 | Open | [ISSUE-013](./admin/ISSUE-013-membership-applications-inbox.md) |

## Migration rule (all schema work)

Migrations **must not drop or wipe live content**. Prefer additive columns/tables, backfill, then tighten constraints (`NOT NULL`, enums) in the same or a follow-up migration after data is safe. Never reset Neon / production DB to “fix” schema changes.
