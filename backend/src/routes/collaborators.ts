import { Router } from "express";
import { z } from "zod";
import { getOwnedEvent } from "../lib/eventAccess.js";
import { eventIdFrom } from "../lib/routeParams.js";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../middleware/auth.js";

const router = Router({ mergeParams: true });
router.use(authenticate);

router.get("/", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const collaborators = await prisma.eventCollaborator.findMany({
    where: { eventId: event.id },
    orderBy: { invitedAt: "desc" },
    include: { user: { select: { id: true, name: true, nameKh: true, email: true } } },
  });
  return res.json({ data: collaborators });
});

router.post("/", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const parsed = z.object({
    email: z.string().email(),
    role: z.enum(["EDITOR", "VIEWER"]).optional(),
  }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const existingUser = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  });

  const duplicate = await prisma.eventCollaborator.findFirst({
    where: { eventId: event.id, email: parsed.data.email },
  });
  if (duplicate) return res.status(409).json({ error: "Collaborator already invited" });

  const collaborator = await prisma.eventCollaborator.create({
    data: {
      eventId: event.id,
      email: parsed.data.email,
      role: parsed.data.role ?? "EDITOR",
      userId: existingUser?.id,
      acceptedAt: existingUser ? new Date() : undefined,
    },
    include: { user: { select: { id: true, name: true, nameKh: true, email: true } } },
  });
  return res.status(201).json({ data: collaborator });
});

router.delete("/:collaboratorId", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const existing = await prisma.eventCollaborator.findFirst({
    where: { id: req.params.collaboratorId, eventId: event.id },
  });
  if (!existing) return res.status(404).json({ error: "Collaborator not found" });

  await prisma.eventCollaborator.delete({ where: { id: existing.id } });
  return res.json({ ok: true });
});

export default router;
