import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();
router.use(authenticate);

router.get("/", async (req, res) => {
  const status = req.query.status as string | undefined;
  const entries = await prisma.reciprocityEntry.findMany({
    where: {
      ownerUserId: req.user!.id,
      ...(status === "OWED" || status === "REPAID" ? { status } : {}),
    },
    orderBy: { createdAt: "desc" },
  });

  const owedTotal = entries
    .filter((e) => e.status === "OWED")
    .reduce((s, e) => s + e.amountReceived, 0);

  return res.json({ data: { entries, owedTotal } });
});

router.post("/", async (req, res) => {
  const parsed = z.object({
    counterpartyName: z.string().min(1),
    counterpartyPhone: z.string().optional(),
    amountReceived: z.number().positive(),
    currency: z.string().optional(),
    eventDate: z.string().datetime().optional(),
    eventType: z.string().optional(),
    note: z.string().optional(),
  }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const entry = await prisma.reciprocityEntry.create({
    data: {
      ownerUserId: req.user!.id,
      counterpartyName: parsed.data.counterpartyName,
      counterpartyPhone: parsed.data.counterpartyPhone,
      amountReceived: parsed.data.amountReceived,
      currency: parsed.data.currency ?? "USD",
      eventDate: parsed.data.eventDate ? new Date(parsed.data.eventDate) : undefined,
      eventType: parsed.data.eventType,
      note: parsed.data.note,
      status: "OWED",
    },
  });
  return res.status(201).json({ data: entry });
});

router.put("/:entryId/repay", async (req, res) => {
  const entry = await prisma.reciprocityEntry.findFirst({
    where: { id: req.params.entryId, ownerUserId: req.user!.id },
  });
  if (!entry) return res.status(404).json({ error: "Entry not found" });

  const parsed = z.object({ note: z.string().optional() }).safeParse(req.body);

  const updated = await prisma.reciprocityEntry.update({
    where: { id: entry.id },
    data: {
      status: "REPAID",
      repaidAt: new Date(),
      note: parsed.success ? parsed.data.note ?? entry.note : entry.note,
    },
  });
  return res.json({ data: updated });
});

export default router;
