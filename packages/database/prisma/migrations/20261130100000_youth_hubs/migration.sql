-- Youth hubs (AD-B11-06). Existing spaces go back to draft and stay unassigned.

CREATE TABLE "YouthHub" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "context" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "YouthHub_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "YouthHubImage" (
    "id" UUID NOT NULL,
    "hubId" UUID NOT NULL,
    "mediaId" UUID NOT NULL,
    "caption" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "YouthHubImage_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "YouthHub_slug_key" ON "YouthHub"("slug");
CREATE INDEX "YouthHub_status_sortOrder_idx" ON "YouthHub"("status", "sortOrder");
CREATE INDEX "YouthHubImage_hubId_sortOrder_idx" ON "YouthHubImage"("hubId", "sortOrder");

ALTER TABLE "YouthHubImage" ADD CONSTRAINT "YouthHubImage_hubId_fkey" FOREIGN KEY ("hubId") REFERENCES "YouthHub"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "YouthHubImage" ADD CONSTRAINT "YouthHubImage_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "MediaAsset"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "YouthSpace" ADD COLUMN "hubId" UUID;
CREATE INDEX "YouthSpace_hubId_idx" ON "YouthSpace"("hubId");
ALTER TABLE "YouthSpace" ADD CONSTRAINT "YouthSpace_hubId_fkey" FOREIGN KEY ("hubId") REFERENCES "YouthHub"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "VideoLink" ADD COLUMN "hubId" UUID;
CREATE INDEX "VideoLink_hubId_idx" ON "VideoLink"("hubId");
ALTER TABLE "VideoLink" ADD CONSTRAINT "VideoLink_hubId_fkey" FOREIGN KEY ("hubId") REFERENCES "YouthHub"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

UPDATE "YouthSpace" SET "status" = 'DRAFT';
