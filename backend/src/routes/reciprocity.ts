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
