import { prisma } from "./prisma.js";

export async function getOwnedEvent(userId: string, eventId: string) {
  return prisma.event.findFirst({
    where: { id: eventId, userId },
  });
}

export async function getEventById(eventId: string) {
  return prisma.event.findUnique({ where: { id: eventId } });
}
