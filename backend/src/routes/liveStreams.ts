import { Router } from "express";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { getOwnedEvent } from "../lib/eventAccess.js";
import { eventIdFrom } from "../lib/routeParams.js";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../middleware/auth.js";

const router = Router({ mergeParams: true });
router.use(authenticate);

const streamSchema = z.object({
  title: z.string().min(1),
  playbackUrl: z.string().url().optional(),
  embedUrl: z.string().url().optional(),
  scheduledAt: z.string().datetime().optional(),
  isPublic: z.boolean().optional(),
  status: z.enum(["SCHEDULED", "LIVE", "ENDED"]).optional(),
});

router.get("/", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const streams = await prisma.liveStream.findMany({
    where: { eventId },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { messages: true } } },
  });
  return res.json({ data: streams });
});

router.post("/", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const parsed = streamSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const accessCode = randomBytes(3).toString("hex").toUpperCase();
  const stream = await prisma.liveStream.create({
    data: {
      eventId,
      title: parsed.data.title,
      playbackUrl: parsed.data.playbackUrl,
      embedUrl: parsed.data.embedUrl,
      scheduledAt: parsed.data.scheduledAt ? new Date(parsed.data.scheduledAt) : undefined,
      isPublic: parsed.data.isPublic ?? true,
      accessCode,
    },
  });
  return res.status(201).json({ data: stream });
});

router.put("/:streamId", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const parsed = streamSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const existing = await prisma.liveStream.findFirst({
    where: { id: req.params.streamId, eventId },
  });
  if (!existing) return res.status(404).json({ error: "Stream not found" });

  const stream = await prisma.liveStream.update({
    where: { id: existing.id },
    data: {
      ...parsed.data,
      scheduledAt: parsed.data.scheduledAt ? new Date(parsed.data.scheduledAt) : undefined,
    },
  });
  return res.json({ data: stream });
});

router.delete("/:streamId", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const existing = await prisma.liveStream.findFirst({
    where: { id: req.params.streamId, eventId },
  });
  if (!existing) return res.status(404).json({ error: "Stream not found" });

  await prisma.liveStream.delete({ where: { id: existing.id } });
  return res.json({ ok: true });
});

export default router;
