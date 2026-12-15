-- CreateEnum
CREATE TYPE "TeamMemberGroup" AS ENUM ('BOARD', 'SECRETARIAT');

-- AlterTable
ALTER TABLE "TeamMember" ADD COLUMN "group" "TeamMemberGroup" NOT NULL DEFAULT 'SECRETARIAT';

-- DropIndex
DROP INDEX IF EXISTS "TeamMember_status_sortOrder_idx";

-- CreateIndex
CREATE INDEX "TeamMember_status_group_sortOrder_idx" ON "TeamMember"("status", "group", "sortOrder");
