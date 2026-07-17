import { prisma } from "./prisma.js";

export async function getOwnedEvent(userId: string, eventId: string) {
  return prisma.event.findFirst({
    where: { id: eventId, userId },
  });
}

export async function getAccessibleEvent(userId: string, userEmail: string, eventId: string) {
  const owned = await getOwnedEvent(userId, eventId);
  if (owned) return owned;

  const collab = await prisma.eventCollaborator.findFirst({
    where: {
      eventId,
      OR: [{ userId }, { email: userEmail }],
    },
  });
  if (!collab) return null;

  return prisma.event.findUnique({ where: { id: eventId } });
}

export async function getEventById(eventId: string) {
  return prisma.event.findUnique({ where: { id: eventId } });
}
