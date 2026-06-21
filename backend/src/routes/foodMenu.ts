import { Router } from "express";
import { z } from "zod";
import { getOwnedEvent } from "../lib/eventAccess.js";
import { eventIdFrom } from "../lib/routeParams.js";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../middleware/auth.js";

const router = Router({ mergeParams: true });
router.use(authenticate);

const itemSchema = z.object({
  category: z
    .enum(["MONKS", "BREAKFAST", "LUNCH", "DINNER", "DESSERT", "DRINK", "SNACK", "OFFERING"])
    .optional(),
  name: z.string().min(1),
  nameKh: z.string().optional(),
  qtyPerGuest: z.number().nonnegative().optional(),
  quantity: z.number().nonnegative().optional(),
  unit: z.string().optional(),
  estimatedCost: z.number().nonnegative().optional(),
  notes: z.string().optional(),
  sortOrder: z.number().int().optional(),
});

router.get("/", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const items = await prisma.foodMenuItem.findMany({
    where: { eventId },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  const guestCount = event.guestLimit;
  const estimatedTotal = items.reduce((sum, item) => {
    const qty = item.quantity ?? (item.qtyPerGuest ? item.qtyPerGuest * guestCount : 1);
    return sum + qty * item.estimatedCost;
  }, 0);

  return res.json({
    data: {
      items,
      summary: { guestCount, itemCount: items.length, estimatedTotal },
    },
  });
});

router.post("/", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const parsed = itemSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const item = await prisma.foodMenuItem.create({
    data: { eventId, ...parsed.data },
  });
  return res.status(201).json({ data: item });
});

router.put("/:itemId", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const parsed = itemSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const existing = await prisma.foodMenuItem.findFirst({
    where: { id: req.params.itemId, eventId },
  });
  if (!existing) return res.status(404).json({ error: "Item not found" });

  const item = await prisma.foodMenuItem.update({
    where: { id: existing.id },
    data: parsed.data,
  });
  return res.json({ data: item });
});

router.delete("/:itemId", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const existing = await prisma.foodMenuItem.findFirst({
    where: { id: req.params.itemId, eventId },
  });
  if (!existing) return res.status(404).json({ error: "Item not found" });

  await prisma.foodMenuItem.delete({ where: { id: existing.id } });
  return res.json({ ok: true });
});

export default router;
