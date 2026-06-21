import { Router } from "express";
import { z } from "zod";
import { emitToEvent } from "../lib/socket.js";
import { getOwnedEvent } from "../lib/eventAccess.js";
import { eventIdFrom } from "../lib/routeParams.js";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../middleware/auth.js";

const router = Router({ mergeParams: true });
router.use(authenticate);

const photoSchema = z.object({
  storageUrl: z.string().url(),
  thumbnailUrl: z.string().url().optional(),
  uploaderName: z.string().optional(),
  uploaderPhone: z.string().optional(),
  approved: z.boolean().optional(),
});

router.get("/", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const photos = await prisma.photo.findMany({
    where: { eventId },
    orderBy: { createdAt: "desc" },
  });
  return res.json({ data: photos });
});

router.post("/", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const parsed = photoSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const photo = await prisma.photo.create({
    data: { eventId, ...parsed.data },
  });
  emitToEvent(eventId, "new-photo", photo);
  return res.status(201).json({ data: photo });
});

router.patch("/:photoId/approve", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const { approved } = req.body as { approved?: boolean };
  const existing = await prisma.photo.findFirst({
    where: { id: req.params.photoId, eventId },
  });
  if (!existing) return res.status(404).json({ error: "Photo not found" });

  const photo = await prisma.photo.update({
    where: { id: existing.id },
    data: { approved: approved ?? true },
  });
  return res.json({ data: photo });
});

router.delete("/:photoId", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const existing = await prisma.photo.findFirst({
    where: { id: req.params.photoId, eventId },
  });
  if (!existing) return res.status(404).json({ error: "Photo not found" });

  await prisma.photo.delete({ where: { id: existing.id } });
  return res.json({ ok: true });
});

export default router;
