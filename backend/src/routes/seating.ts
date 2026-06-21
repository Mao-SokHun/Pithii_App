import { Router } from "express";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { getOwnedEvent } from "../lib/eventAccess.js";
import { eventIdFrom } from "../lib/routeParams.js";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../middleware/auth.js";

const router = Router({ mergeParams: true });
router.use(authenticate);

const defaultLayout = {
  tables: [] as Array<{
    id: string;
    x: number;
    y: number;
    label: string;
    seats: number;
    guestIds: string[];
  }>,
};

router.get("/", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const layout = await prisma.seatingLayout.findUnique({ where: { eventId } });
  return res.json({ data: layout?.layoutJson ?? defaultLayout });
});

router.put("/", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const layoutJson = req.body.layoutJson ?? req.body;
  const layout = await prisma.seatingLayout.upsert({
    where: { eventId },
    create: { eventId, layoutJson },
    update: { layoutJson, updatedAt: new Date() },
  });
  return res.json({ data: layout.layoutJson });
});

router.post("/tables", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const tableSchema = z.object({
    label: z.string().min(1),
    seats: z.number().int().min(1).default(8),
    x: z.number().default(0),
    y: z.number().default(0),
  });
  const parsed = tableSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  let layout = await prisma.seatingLayout.findUnique({ where: { eventId } });
  const current = (layout?.layoutJson as typeof defaultLayout) ?? defaultLayout;
  const newTable = {
    id: randomUUID(),
    ...parsed.data,
    guestIds: [] as string[],
  };
  const next = { tables: [...current.tables, newTable] };

  layout = await prisma.seatingLayout.upsert({
    where: { eventId },
    create: { eventId, layoutJson: next },
    update: { layoutJson: next, updatedAt: new Date() },
  });
  return res.status(201).json({ data: next });
});

export default router;
