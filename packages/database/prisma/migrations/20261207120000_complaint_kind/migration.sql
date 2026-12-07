-- Complaint vs Feedback kind (ISSUE-010). Additive + backfill; no row loss.

CREATE TYPE "ComplaintKind" AS ENUM ('COMPLAINT', 'FEEDBACK');

ALTER TABLE "Complaint" ADD COLUMN "kind" "ComplaintKind";

UPDATE "Complaint" SET "kind" = 'COMPLAINT' WHERE "kind" IS NULL;

ALTER TABLE "Complaint" ALTER COLUMN "kind" SET NOT NULL;
ALTER TABLE "Complaint" ALTER COLUMN "kind" SET DEFAULT 'COMPLAINT'::"ComplaintKind";

CREATE INDEX "Complaint_kind_status_submittedOn_idx" ON "Complaint"("kind", "status", "submittedOn");
