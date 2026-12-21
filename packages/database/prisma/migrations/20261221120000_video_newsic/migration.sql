-- AlterTable
ALTER TABLE "VideoLink" ADD COLUMN "isNewsic" BOOLEAN NOT NULL DEFAULT false;

-- DropIndex
DROP INDEX IF EXISTS "VideoLink_status_sortOrder_idx";

-- CreateIndex
CREATE INDEX "VideoLink_status_isNewsic_sortOrder_idx" ON "VideoLink"("status", "isNewsic", "sortOrder");
