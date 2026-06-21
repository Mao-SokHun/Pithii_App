-- AlterTable
ALTER TABLE "Event" ADD COLUMN "inviteConfig" JSONB;

-- AlterTable
ALTER TABLE "Guest" ADD COLUMN "isHonoredGuest" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Guest" ADD COLUMN "partnerName" TEXT;

-- AlterTable
ALTER TABLE "Task" ADD COLUMN "vendorCategory" TEXT;
