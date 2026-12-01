-- Youth hubs: region slug + optional summary/video
ALTER TABLE "YouthRegion" ADD COLUMN "slug" TEXT;
ALTER TABLE "YouthRegion" ADD COLUMN "summary" TEXT;
ALTER TABLE "YouthRegion" ADD COLUMN "videoUrl" TEXT;

UPDATE "YouthRegion"
SET "slug" = trim(both '-' from regexp_replace(lower(regexp_replace("name", '[^a-zA-Z0-9]+', '-', 'g')), '-+', '-', 'g'))
WHERE "slug" IS NULL OR "slug" = '';

-- Disambiguate any collisions after slugify
WITH ranked AS (
  SELECT id, "slug", ROW_NUMBER() OVER (PARTITION BY "slug" ORDER BY "sortOrder", "name") AS rn
  FROM "YouthRegion"
)
UPDATE "YouthRegion" r
SET "slug" = r."slug" || '-' || ranked.rn
FROM ranked
WHERE r.id = ranked.id AND ranked.rn > 1;

ALTER TABLE "YouthRegion" ALTER COLUMN "slug" SET NOT NULL;
CREATE UNIQUE INDEX "YouthRegion_slug_key" ON "YouthRegion"("slug");