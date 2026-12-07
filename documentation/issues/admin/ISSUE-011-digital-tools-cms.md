# ISSUE-011 — Digital Tools CMS (replace External services)

| | |
| --- | --- |
| **Area** | Admin — Site settings / Digital Tools |
| **Priority** | P1 |
| **Related** | B06, E14; **pairs with** [ISSUE-007](../frontface/ISSUE-007-resources-nav-and-digital-tools.md) |
| **Status** | Done |

## Problem

Site settings only support two hard-coded external links (**Youth Go Budget**, **SLOGBAA**) under “External services”. NAC needs a rename to **Digital Tools** and the ability to **add / edit / reorder / remove many tools**.

## Desired behaviour

- Admin UI section title: **Digital Tools** (replaces “External services”).
- CRUD list: name (required), URL (required, `http(s)`), optional short description, sort order, optional publish/hide (or treat all saved rows as live — match site-settings “save = live” unless draft is needed).
- Remove the two fixed URL fields from the External services form once the list UI ships.
- Public helper e.g. `listDigitalTools()` / `getPublicDigitalTools()` for footer, Digital Tools page, programme links.
- Revalidate `/`, `/digital-tools` (or chosen path), programme pages, layout on save.

## Suggested schema

```prisma
model DigitalTool {
  id          String   @id @default(uuid()) @db.Uuid
  name        String
  url         String
  description String?  // short plain or rich text — pick one and document
  sortOrder   Int      @default(0)
  isPublished Boolean  @default(true) // or ContentStatus if consistency preferred
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([isPublished, sortOrder])
}
```

## Migration (no data loss)

1. Create `DigitalTool` table (additive).
2. Data migration SQL/script: read `SiteSetting` row `key = 'external'` JSON (`youthGoBudget`, `slogbaa`). For each non-empty URL, insert a `DigitalTool` with the known display name and URL (idempotent: skip if a tool with same URL already exists).
3. Keep the `external` SiteSetting row temporarily so old deploys do not break; mark deprecated in code comments.
4. After Dev A cuts over to `listDigitalTools()`, stop writing `external` from admin; optional follow-up migration can leave the JSON in place unused (do **not** delete the `SiteSetting` row in v1 unless confirmed unused).
5. Never drop Youth Go Budget / SLOGBAA URLs during migrate — they must appear as the first two tools when present.

## Acceptance criteria

- [x] Admin can add more than two Digital Tools; rename visible in UI.
- [x] Existing Youth Go Budget + SLOGBAA URLs survive migration into the new table.
- [x] Public helper returns ordered published tools; documented in E14 / frontend overview.
- [x] Programme/footer consumers can drop hard-coded `youthGoBudget` / `slogbaa` keys after cutover.
