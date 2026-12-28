-- AlterTable
ALTER TABLE "MemberOrganisation" ADD COLUMN "logoId" UUID;
ALTER TABLE "MemberOrganisation" ADD COLUMN "socialUrl" TEXT;

-- Backfill logo from the first gallery photo, when one exists.
UPDATE "MemberOrganisation" AS org
SET "logoId" = img."mediaId"
FROM (
  SELECT DISTINCT ON ("organisationId") "organisationId", "mediaId"
  FROM "MemberOrganisationImage"
  ORDER BY "organisationId", "sortOrder" ASC, "id" ASC
) AS img
WHERE org.id = img."organisationId";

-- AddForeignKey
ALTER TABLE "MemberOrganisation" ADD CONSTRAINT "MemberOrganisation_logoId_fkey" FOREIGN KEY ("logoId") REFERENCES "MediaAsset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Drop gallery table and unused bio column.
DROP TABLE "MemberOrganisationImage";
ALTER TABLE "MemberOrganisation" DROP COLUMN "bio";
