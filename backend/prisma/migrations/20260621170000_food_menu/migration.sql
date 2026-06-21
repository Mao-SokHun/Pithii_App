-- CreateEnum
CREATE TYPE "FoodMenuCategory" AS ENUM ('MONKS', 'BREAKFAST', 'LUNCH', 'DINNER', 'DESSERT', 'DRINK', 'SNACK', 'OFFERING');

-- CreateTable
CREATE TABLE "FoodMenuItem" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "category" "FoodMenuCategory" NOT NULL DEFAULT 'DINNER',
    "name" TEXT NOT NULL,
    "nameKh" TEXT,
    "qtyPerGuest" DOUBLE PRECISION,
    "quantity" DOUBLE PRECISION,
    "unit" TEXT,
    "estimatedCost" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "notes" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FoodMenuItem_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "FoodMenuItem" ADD CONSTRAINT "FoodMenuItem_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;
