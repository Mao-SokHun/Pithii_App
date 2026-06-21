import { Router } from "express";
import { z } from "zod";
import { getOwnedEvent } from "../lib/eventAccess.js";
import { emitToEvent } from "../lib/socket.js";
import { eventIdFrom } from "../lib/routeParams.js";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../middleware/auth.js";

const router = Router({ mergeParams: true });
router.use(authenticate);

const itemSchema = z.object({
  title: z.string().min(1),
  titleKh: z.string().optional(),
  description: z.string().optional(),
  startTime: z.string().optional(),
  durationMin: z.number().int().optional(),
  isCurrent: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

router.get("/", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const items = await prisma.timelineItem.findMany({
    where: { eventId },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return res.json({ data: items });
});

router.post("/", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const parsed = itemSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const count = await prisma.timelineItem.count({ where: { eventId } });
  const item = await prisma.timelineItem.create({
    data: { eventId, ...parsed.data, sortOrder: parsed.data.sortOrder ?? count },
  });
  return res.status(201).json({ data: item });
});

router.put("/:itemId", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const parsed = itemSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const existing = await prisma.timelineItem.findFirst({
    where: { id: req.params.itemId, eventId },
  });
  if (!existing) return res.status(404).json({ error: "Item not found" });

  if (parsed.data.isCurrent) {
    await prisma.timelineItem.updateMany({
      where: { eventId },
      data: { isCurrent: false },
    });
  }

  const item = await prisma.timelineItem.update({
    where: { id: existing.id },
    data: parsed.data,
  });
  return res.json({ data: item });
});

router.delete("/:itemId", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const existing = await prisma.timelineItem.findFirst({
    where: { id: req.params.itemId, eventId },
  });
  if (!existing) return res.status(404).json({ error: "Item not found" });

  await prisma.timelineItem.delete({ where: { id: existing.id } });
  return res.json({ ok: true });
});

router.patch("/:itemId/activate", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const existing = await prisma.timelineItem.findFirst({
    where: { id: req.params.itemId, eventId },
  });
  if (!existing) return res.status(404).json({ error: "Item not found" });

  await prisma.timelineItem.updateMany({
    where: { eventId },
    data: { isCurrent: false },
  });
  const item = await prisma.timelineItem.update({
    where: { id: existing.id },
    data: { isCurrent: true },
  });
  emitToEvent(eventId, "timeline-update", item.id);
  return res.json({ data: item });
});

export default router;
