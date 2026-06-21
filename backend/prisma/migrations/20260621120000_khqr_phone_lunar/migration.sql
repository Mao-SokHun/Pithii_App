-- AlterTable
ALTER TABLE "Event" ADD COLUMN IF NOT EXISTS "khqrAccount" TEXT;
ALTER TABLE "Event" ADD COLUMN IF NOT EXISTS "khqrMerchantName" TEXT;
ALTER TABLE "Event" ADD COLUMN IF NOT EXISTS "khqrCurrency" TEXT NOT NULL DEFAULT 'USD';

-- CreateIndex (skip if exists)
CREATE UNIQUE INDEX IF NOT EXISTS "User_phone_key" ON "User"("phone");
