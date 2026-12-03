-- DropForeignKey
ALTER TABLE "VideoLink" DROP CONSTRAINT "VideoLink_hubId_fkey";

-- DropForeignKey
ALTER TABLE "YouthSpace" DROP CONSTRAINT "YouthSpace_hubId_fkey";

-- AddForeignKey
ALTER TABLE "YouthSpace" ADD CONSTRAINT "YouthSpace_hubId_fkey" FOREIGN KEY ("hubId") REFERENCES "YouthHub"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VideoLink" ADD CONSTRAINT "VideoLink_hubId_fkey" FOREIGN KEY ("hubId") REFERENCES "YouthHub"("id") ON DELETE SET NULL ON UPDATE CASCADE;
