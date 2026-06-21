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
    .enum([
      "FOOD", "VENUE", "MUSIC", "FLOWERS", "PHOTOGRAPHY",
      "DRESS", "TRANSPORT", "DECORATION", "INVITATIONS", "OTHER",
    ])
    .optional(),
  name: z.string().min(1),
  vendorName: z.string().optional(),
  vendorPhone: z.string().optional(),
  estimated: z.number().nonnegative().optional(),
  actual: z.number().nonnegative().optional(),
  depositPaid: z.number().nonnegative().optional(),
  fullyPaid: z.boolean().optional(),
  dueDate: z.string().datetime().optional(),
  notes: z.string().optional(),
});

router.get("/", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const items = await prisma.budgetItem.findMany({
    where: { eventId },
    orderBy: { createdAt: "desc" },
  });
  const agg = await prisma.budgetItem.aggregate({
    where: { eventId },
    _sum: { estimated: true, actual: true, depositPaid: true },
  });
  return res.json({
    data: {
      items,
      summary: {
        estimated: agg._sum.estimated ?? 0,
        actual: agg._sum.actual ?? 0,
        depositPaid: agg._sum.depositPaid ?? 0,
        budgetTotal: event.budgetTotal,
      },
    },
  });
});

router.post("/", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const parsed = itemSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const item = await prisma.budgetItem.create({
    data: {
      eventId,
      ...parsed.data,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : undefined,
    },
  });
  return res.status(201).json({ data: item });
});

router.put("/:itemId", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const parsed = itemSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const existing = await prisma.budgetItem.findFirst({
    where: { id: req.params.itemId, eventId },
  });
  if (!existing) return res.status(404).json({ error: "Item not found" });

  const item = await prisma.budgetItem.update({
    where: { id: existing.id },
    data: {
      ...parsed.data,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : undefined,
    },
  });
  return res.json({ data: item });
});

router.delete("/:itemId", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const existing = await prisma.budgetItem.findFirst({
    where: { id: req.params.itemId, eventId },
  });
  if (!existing) return res.status(404).json({ error: "Item not found" });

  await prisma.budgetItem.delete({ where: { id: existing.id } });
  return res.json({ ok: true });
});

export default router;
