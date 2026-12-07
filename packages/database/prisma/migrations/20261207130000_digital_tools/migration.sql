-- Digital Tools table + seed from SiteSetting.external (ISSUE-011). Additive; no row loss.

CREATE TABLE "DigitalTool" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DigitalTool_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "DigitalTool_isPublished_sortOrder_idx" ON "DigitalTool"("isPublished", "sortOrder");

-- Copy Youth Go Budget from legacy external settings when present and not already migrated.
INSERT INTO "DigitalTool" ("id", "name", "url", "description", "sortOrder", "isPublished", "createdAt", "updatedAt")
SELECT
  'b1000000-0000-4000-8000-000000000001'::uuid,
  'Youth Go Budget',
  trim(value->>'youthGoBudget'),
  'Mobilize young people to take part in budgeting processes and push for pro-youth, gender-sensitive local decisions.',
  0,
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM "SiteSetting"
WHERE key = 'external'
  AND coalesce(trim(value->>'youthGoBudget'), '') <> ''
  AND NOT EXISTS (
    SELECT 1 FROM "DigitalTool" t
    WHERE t.url = trim(("SiteSetting".value->>'youthGoBudget'))
  );

-- Copy SLOGBAA.
INSERT INTO "DigitalTool" ("id", "name", "url", "description", "sortOrder", "isPublished", "createdAt", "updatedAt")
SELECT
  'b1000000-0000-4000-8000-000000000002'::uuid,
  'SLOGBAA',
  trim(value->>'slogbaa'),
  'Support stronger local governance and accountability so communities can shape decisions that affect them.',
  1,
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM "SiteSetting"
WHERE key = 'external'
  AND coalesce(trim(value->>'slogbaa'), '') <> ''
  AND NOT EXISTS (
    SELECT 1 FROM "DigitalTool" t
    WHERE t.url = trim(("SiteSetting".value->>'slogbaa'))
  );
