import { Router } from "express";
import { z } from "zod";
import { getOwnedEvent } from "../lib/eventAccess.js";
import { eventIdFrom } from "../lib/routeParams.js";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../middleware/auth.js";

const router = Router({ mergeParams: true });
router.use(authenticate);

const taskSchema = z.object({
  title: z.string().min(1),
  titleKh: z.string().optional(),
  assignedTo: z.string().optional(),
  dueDate: z.string().datetime().optional(),
  priority: z.enum(["HIGH", "MEDIUM", "LOW"]).optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]).optional(),
  sortOrder: z.number().int().optional(),
});

router.get("/", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const tasks = await prisma.task.findMany({
    where: { eventId },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return res.json({ data: tasks });
});

router.post("/", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const parsed = taskSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const count = await prisma.task.count({ where: { eventId } });
  const task = await prisma.task.create({
    data: {
      eventId,
      ...parsed.data,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : undefined,
      sortOrder: parsed.data.sortOrder ?? count,
      completedAt: parsed.data.status === "DONE" ? new Date() : undefined,
    },
  });
  return res.status(201).json({ data: task });
});

router.put("/:taskId", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const parsed = taskSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const existing = await prisma.task.findFirst({
    where: { id: req.params.taskId, eventId },
  });
  if (!existing) return res.status(404).json({ error: "Task not found" });

  const status = parsed.data.status ?? existing.status;
  const task = await prisma.task.update({
    where: { id: existing.id },
    data: {
      ...parsed.data,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : undefined,
      completedAt: status === "DONE" ? (existing.completedAt ?? new Date()) : null,
    },
  });
  return res.json({ data: task });
});

router.delete("/:taskId", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const existing = await prisma.task.findFirst({
    where: { id: req.params.taskId, eventId },
  });
  if (!existing) return res.status(404).json({ error: "Task not found" });

  await prisma.task.delete({ where: { id: existing.id } });
  return res.json({ ok: true });
});

router.patch("/reorder", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const { order } = req.body as { order?: string[] };
  if (!order?.length) return res.status(400).json({ error: "order array required" });

  await Promise.all(
    order.map((id, i) =>
      prisma.task.updateMany({ where: { id, eventId }, data: { sortOrder: i } }),
    ),
  );
  const tasks = await prisma.task.findMany({
    where: { eventId },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return res.json({ data: tasks });
});

export default router;
