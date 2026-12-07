# ISSUE-010 — Complaint vs Feedback kind + admin filter

| | |
| --- | --- |
| **Area** | Admin — Complaints inbox + public submit API |
| **Priority** | P1 |
| **Related** | B05, E13; **pairs with** [ISSUE-006](../frontface/ISSUE-006-complaint-feedback-form.md) |
| **Status** | Done |

## Problem

Submissions are stored only as complaints. NAC needs anonymous **Complaint** and **Feedback** kinds, and staff must **filter the inbox by kind**.

## Current schema

`Complaint` already has optional `category String?` used as a free-text / subject chip — **do not reuse it** for Complaint vs Feedback without a careful rename, or existing subject values will be ambiguous.

## Desired behaviour

- Required field on submit: kind = `COMPLAINT` | `FEEDBACK`.
- Admin inbox: filter tabs or query (`?kind=COMPLAINT|FEEDBACK|ALL`); default ALL.
- List/detail UI labels distinguish Complaint vs Feedback.
- Privacy rules unchanged (no IP/UA/identity fields; 30-day retention still applies to both kinds unless NAC says otherwise).
- Public contract: extend `submitComplaintAction` / `POST /api/complaints` + shared Zod schema; document for Dev A.

## Migration (no data loss)

1. Add Prisma enum `ComplaintKind { COMPLAINT FEEDBACK }`.
2. Add nullable column `kind ComplaintKind?` (or `messageKind` if `kind` is awkward).
3. Backfill: `UPDATE "Complaint" SET kind = 'COMPLAINT' WHERE kind IS NULL;` (all existing rows are complaints).
4. Alter column to `NOT NULL` with default `COMPLAINT` for any race inserts.
5. Keep existing optional `category` (subject) as-is so historical subject strings remain.
6. Do **not** truncate or recreate the `Complaint` table.

Optional rename of admin nav label to “Complaints & feedback” without changing the DB table name.

## Acceptance criteria

- [x] Migration applies on Neon without wiping rows; existing complaints readable as `COMPLAINT`.
- [x] Submit requires kind; invalid/missing → 422.
- [x] Admin can filter by Complaint / Feedback / All.
- [x] B05 + E13 server contract updated for Dev A.
