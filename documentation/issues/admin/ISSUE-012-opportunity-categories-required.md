# ISSUE-012 — Required opportunity categories (+ Other creates type)

| | |
| --- | --- |
| **Area** | Admin — Opportunities |
| **Priority** | P1 |
| **Related** | B06-02 (types), E08; **pairs with** [ISSUE-008](../frontface/ISSUE-008-get-involved-nav.md) |
| **Status** | Done |

## Problem

`Opportunity.typeId` is **optional** today. Client requires a category on every opportunity:

- Job  
- Internship  
- Volunteering  
- Consultancy  
- **Other** — admin enters a custom type name; that type is **created** (or reused) among `OpportunityType` rows and attached to the opportunity.

## Desired behaviour

- Create/edit opportunity: type is **required** (no empty selection).
- Seed / ensure the four standard types (stable slugs: `job`, `internship`, `volunteering`, `consultancy`).
- UI flow for Other: select Other → show “Specify type” text field → on save, `upsert` `OpportunityType` by slugified name (or find-or-create) and set `typeId`.
- Do not allow publishing (or saving) without a resolved `typeId`.
- Admin list can show type; optional filter by type (nice-to-have).

## Migration (no data loss)

1. Ensure seed rows for the four standard `OpportunityType`s (idempotent `upsert` by slug) — **do not delete** any existing custom types staff may have created.
2. For opportunities with `typeId IS NULL`, assign a fallback type (prefer a seeded **Other** / `other` type, or the first available type — document the choice). Goal: zero nulls before the constraint.
3. Alter `Opportunity.typeId` from optional to **required** (`String` + relation without `?`).
4. Do not drop the `Opportunity` or `OpportunityType` tables; no truncate.

```sql
-- Conceptual order (Prisma migrate will own the SQL)
-- 1) INSERT … ON CONFLICT for standard types
-- 2) UPDATE "Opportunity" SET "typeId" = '<other-uuid>' WHERE "typeId" IS NULL
-- 3) ALTER COLUMN "typeId" SET NOT NULL
```

## Acceptance criteria

- [x] New/updated opportunities always have a type; admin validation errors are clear.
- [x] Other creates/reuses an `OpportunityType` and links it.
- [x] Existing opportunities remain published/visible after migrate; previously typeless rows get the fallback type.
- [x] Public helpers still return type; E08 contract notes type is always present.
