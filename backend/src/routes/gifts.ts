import { Router } from "express";
import { z } from "zod";
import { createReciprocityFromGift } from "../lib/reciprocity.js";
import { getOwnedEvent } from "../lib/eventAccess.js";
import { eventIdFrom } from "../lib/routeParams.js";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../middleware/auth.js";

const router = Router({ mergeParams: true });
router.use(authenticate);

const giftCreateSchema = z.object({
  senderName: z.string().min(1),
  giverPhone: z.string().optional(),
  amount: z.number().positive(),
  currency: z.string().optional(),
  paymentMethod: z.string().optional(),
  message: z.string().optional(),
  confirmed: z.boolean().optional(),
  guestId: z.string().optional(),
  khqrTxnRef: z.string().optional(),
});

const giftUpdateSchema = giftCreateSchema.partial();

router.get("/", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const gifts = await prisma.moneyGift.findMany({
    where: { eventId },
    orderBy: { createdAt: "desc" },
  });
  const total = gifts.reduce((s, g) => s + g.amount, 0);
  return res.json({ data: { gifts, total } });
});

router.post("/", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const parsed = giftCreateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const gift = await prisma.moneyGift.create({
    data: { eventId, ...parsed.data },
  });
  return res.status(201).json({ data: gift });
});

router.put("/:giftId", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const parsed = giftUpdateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const existing = await prisma.moneyGift.findFirst({
    where: { id: req.params.giftId, eventId },
  });
  if (!existing) return res.status(404).json({ error: "Gift not found" });

  const gift = await prisma.moneyGift.update({
    where: { id: existing.id },
    data: {
      ...parsed.data,
      receivedAt: parsed.data.confirmed ? new Date() : existing.receivedAt,
    },
  });

  if (parsed.data.confirmed && !existing.confirmed) {
    await createReciprocityFromGift(gift.id, req.user!.id);
  }

  return res.json({ data: gift });
});

router.delete("/:giftId", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const existing = await prisma.moneyGift.findFirst({
    where: { id: req.params.giftId, eventId },
  });
  if (!existing) return res.status(404).json({ error: "Gift not found" });

  await prisma.moneyGift.delete({ where: { id: existing.id } });
  return res.json({ ok: true });
});

export default router;
