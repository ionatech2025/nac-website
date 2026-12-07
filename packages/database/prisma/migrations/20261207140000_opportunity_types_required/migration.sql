-- Required opportunity categories (ISSUE-012). Seed standards, backfill, then NOT NULL.

INSERT INTO "OpportunityType" ("id", "name", "slug", "sortOrder")
VALUES
  ('c1000000-0000-4000-8000-000000000001', 'Job', 'job', 0),
  ('c1000000-0000-4000-8000-000000000002', 'Internship', 'internship', 1),
  ('c1000000-0000-4000-8000-000000000003', 'Volunteering', 'volunteering', 2),
  ('c1000000-0000-4000-8000-000000000004', 'Consultancy', 'consultancy', 3),
  ('c1000000-0000-4000-8000-000000000005', 'Other', 'other', 99)
ON CONFLICT ("slug") DO NOTHING;

-- If standard rows already existed under different ids, ensure names stay correct for known slugs.
UPDATE "OpportunityType" SET "name" = 'Job', "sortOrder" = 0 WHERE "slug" = 'job';
UPDATE "OpportunityType" SET "name" = 'Internship', "sortOrder" = 1 WHERE "slug" = 'internship';
UPDATE "OpportunityType" SET "name" = 'Volunteering', "sortOrder" = 2 WHERE "slug" = 'volunteering';
UPDATE "OpportunityType" SET "name" = 'Consultancy', "sortOrder" = 3 WHERE "slug" = 'consultancy';
UPDATE "OpportunityType" SET "name" = 'Other', "sortOrder" = 99 WHERE "slug" = 'other';

-- Backfill typeless opportunities to Other (by slug lookup so pre-existing Other rows work).
UPDATE "Opportunity"
SET "typeId" = (SELECT "id" FROM "OpportunityType" WHERE "slug" = 'other' LIMIT 1)
WHERE "typeId" IS NULL;

ALTER TABLE "Opportunity" ALTER COLUMN "typeId" SET NOT NULL;
