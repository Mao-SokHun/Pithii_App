-- AlterTable Event
ALTER TABLE "Event" ADD COLUMN "region" TEXT;
ALTER TABLE "Event" ADD COLUMN "groomBirthDate" TIMESTAMP(3);
ALTER TABLE "Event" ADD COLUMN "brideBirthDate" TIMESTAMP(3);

-- AlterTable MoneyGift (Ang Pav ledger)
ALTER TABLE "MoneyGift" ADD COLUMN "guestId" TEXT;
ALTER TABLE "MoneyGift" ADD COLUMN "giverPhone" TEXT;
ALTER TABLE "MoneyGift" ADD COLUMN "khqrTxnRef" TEXT;
ALTER TABLE "MoneyGift" ADD COLUMN "recordedBy" TEXT;
ALTER TABLE "MoneyGift" ADD COLUMN "receivedAt" TIMESTAMP(3);

-- CreateEnum
CREATE TYPE "ReciprocityStatus" AS ENUM ('OWED', 'REPAID');
CREATE TYPE "LiveStreamStatus" AS ENUM ('SCHEDULED', 'LIVE', 'ENDED');

-- CreateTable AiCeremonyPlan
CREATE TABLE "AiCeremonyPlan" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "inputBudget" DOUBLE PRECISION NOT NULL,
    "inputMaxDays" INTEGER NOT NULL,
    "inputRegion" TEXT NOT NULL,
    "inputGuestCount" INTEGER NOT NULL,
    "inputCurrency" TEXT NOT NULL DEFAULT 'USD',
    "aiOutput" JSONB NOT NULL,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "accepted" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "AiCeremonyPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable AiPlanItem
CREATE TABLE "AiPlanItem" (
    "id" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "ceremonyId" TEXT NOT NULL,
    "included" BOOLEAN NOT NULL DEFAULT true,
    "mergedIntoDay" INTEGER,
    "reasonKm" TEXT,
    "reasonEn" TEXT,
    "estimatedCost" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "estimatedTrayCount" INTEGER NOT NULL DEFAULT 0,
    "estimatedTrayCarriers" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "AiPlanItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable ReciprocityEntry
CREATE TABLE "ReciprocityEntry" (
    "id" TEXT NOT NULL,
    "ownerUserId" TEXT NOT NULL,
    "counterpartyName" TEXT NOT NULL,
    "counterpartyPhone" TEXT,
    "amountReceived" DOUBLE PRECISION NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "eventDate" TIMESTAMP(3),
    "eventType" TEXT,
    "sourceEventId" TEXT,
    "linkedGiftId" TEXT,
    "status" "ReciprocityStatus" NOT NULL DEFAULT 'OWED',
    "repaidAt" TIMESTAMP(3),
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ReciprocityEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable LiveStream
CREATE TABLE "LiveStream" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "playbackUrl" TEXT,
    "embedUrl" TEXT,
    "scheduledAt" TIMESTAMP(3),
    "status" "LiveStreamStatus" NOT NULL DEFAULT 'SCHEDULED',
    "isPublic" BOOLEAN NOT NULL DEFAULT true,
    "accessCode" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "LiveStream_pkey" PRIMARY KEY ("id")
);

-- CreateTable StreamMessage
CREATE TABLE "StreamMessage" (
    "id" TEXT NOT NULL,
    "streamId" TEXT NOT NULL,
    "viewerName" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "country" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "StreamMessage_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "AiCeremonyPlan" ADD CONSTRAINT "AiCeremonyPlan_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AiPlanItem" ADD CONSTRAINT "AiPlanItem_planId_fkey" FOREIGN KEY ("planId") REFERENCES "AiCeremonyPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ReciprocityEntry" ADD CONSTRAINT "ReciprocityEntry_ownerUserId_fkey" FOREIGN KEY ("ownerUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LiveStream" ADD CONSTRAINT "LiveStream_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "StreamMessage" ADD CONSTRAINT "StreamMessage_streamId_fkey" FOREIGN KEY ("streamId") REFERENCES "LiveStream"("id") ON DELETE CASCADE ON UPDATE CASCADE;
