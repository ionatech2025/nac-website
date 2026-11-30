-- Youth space remodel (AD-B11-08): cover image + managing orgs (name + link).
-- Region and location are kept.

ALTER TABLE "YouthSpace" ADD COLUMN "imageId" UUID;

ALTER TABLE "YouthSpace" ADD CONSTRAINT "YouthSpace_imageId_fkey" FOREIGN KEY ("imageId") REFERENCES "MediaAsset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Prefer the first gallery photo as the cover when present.
UPDATE "YouthSpace" AS ys
SET "imageId" = first_img."mediaId"
FROM (
  SELECT DISTINCT ON ("spaceId") "spaceId", "mediaId"
  FROM "YouthSpaceImage"
  ORDER BY "spaceId", "sortOrder" ASC, "id" ASC
) AS first_img
WHERE ys."id" = first_img."spaceId"
  AND ys."imageId" IS NULL;

CREATE TABLE "YouthSpaceOrganisation" (
    "id" UUID NOT NULL,
    "spaceId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "websiteUrl" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "YouthSpaceOrganisation_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "YouthSpaceOrganisation_spaceId_sortOrder_idx" ON "YouthSpaceOrganisation"("spaceId", "sortOrder");

ALTER TABLE "YouthSpaceOrganisation" ADD CONSTRAINT "YouthSpaceOrganisation_spaceId_fkey" FOREIGN KEY ("spaceId") REFERENCES "YouthSpace"("id") ON DELETE CASCADE ON UPDATE CASCADE;
