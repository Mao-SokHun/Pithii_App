import { prisma } from "./prisma.js";

/** Create reciprocity ledger row when Ang Pav gift is confirmed. */
export async function createReciprocityFromGift(giftId: string, ownerUserId: string) {
  const gift = await prisma.moneyGift.findUnique({ where: { id: giftId } });
  if (!gift || !gift.confirmed) return null;

  const existing = await prisma.reciprocityEntry.findFirst({
    where: { linkedGiftId: giftId },
  });
  if (existing) return existing;

  const event = await prisma.event.findUnique({ where: { id: gift.eventId } });

  return prisma.reciprocityEntry.create({
    data: {
      ownerUserId,
      counterpartyName: gift.senderName,
      counterpartyPhone: gift.giverPhone,
      amountReceived: gift.amount,
      currency: gift.currency,
      eventDate: event?.date ?? gift.receivedAt ?? gift.createdAt,
      eventType: event?.eventType ?? "WEDDING",
      sourceEventId: gift.eventId,
      linkedGiftId: gift.id,
      status: "OWED",
      note: gift.message,
    },
  });
}
