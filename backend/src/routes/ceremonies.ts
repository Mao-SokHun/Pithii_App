import { Router } from "express";
import {
  CEREMONY_PLANS,
  CEREMONY_TEMPLATES,
  buildPlannerFromCeremonies,
  getCeremoniesForEventType,
} from "../../../packages/shared/src/data/ceremonies.js";
import type { CeremonyConfig } from "../../../packages/shared/src/types.js";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../middleware/auth.js";
import { eventIdFrom } from "../lib/routeParams.js";

const router = Router({ mergeParams: true });
router.use(authenticate);

router.get("/", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await prisma.event.findFirst({
    where: { id: eventId, userId: req.user!.id },
  });
  if (!event) return res.status(404).json({ error: "Event not found" });

  const config = (event.ceremonyConfig as CeremonyConfig | null) ?? { selectedIds: [] };
  const available = getCeremoniesForEventType(event.eventType);

  return res.json({
    data: {
      config,
      available,
      plans: CEREMONY_PLANS.filter((p) =>
        p.eventTypes.includes(event.eventType as "WEDDING" | "ENGAGEMENT" | "BIRTHDAY"),
      ),
    },
  });
});

router.put("/", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await prisma.event.findFirst({
    where: { id: eventId, userId: req.user!.id },
  });
  if (!event) return res.status(404).json({ error: "Event not found" });

  const { planId, selectedIds, ceremonyOrder, stepOrder } = req.body as CeremonyConfig & {
    selectedIds: string[];
  };
  if (!Array.isArray(selectedIds)) {
    return res.status(400).json({ error: "selectedIds array required" });
  }

  const validIds = new Set(getCeremoniesForEventType(event.eventType).map((c) => c.id));
  const filtered = selectedIds.filter((id) => validIds.has(id));

  const config: CeremonyConfig = {
    planId,
    selectedIds: filtered,
    ceremonyOrder: ceremonyOrder?.filter((id) => validIds.has(id)),
    stepOrder,
  };
  const updated = await prisma.event.update({
    where: { id: event.id },
    data: { ceremonyConfig: config },
  });

  return res.json({ data: updated.ceremonyConfig });
});

router.post("/apply", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await prisma.event.findFirst({
    where: { id: eventId, userId: req.user!.id },
  });
  if (!event) return res.status(404).json({ error: "Event not found" });

  const config = (event.ceremonyConfig as CeremonyConfig | null) ?? { selectedIds: [] };
  const selectedIds = (req.body as { selectedIds?: string[] }).selectedIds ?? config.selectedIds;

  if (!selectedIds.length) {
    return res.status(400).json({ error: "No ceremonies selected" });
  }

  const existingTasks = await prisma.task.count({ where: { eventId: event.id } });
  const existingTimeline = await prisma.timelineItem.count({ where: { eventId: event.id } });
  if (existingTasks > 0 || existingTimeline > 0) {
    return res.status(409).json({
      error: "Tasks or timeline already exist — clear them first or use a new event",
    });
  }

  const built = buildPlannerFromCeremonies(selectedIds, {
    ceremonyOrder: config.ceremonyOrder,
    stepOrder: config.stepOrder,
  });

  await prisma.task.createMany({
    data: built.tasks.map((t, i) => ({
      eventId: event.id,
      title: t.title,
      titleKh: t.titleKh,
      priority: t.priority,
      vendorCategory: t.vendorCategory ?? null,
      sortOrder: i,
    })),
  });

  if (built.timeline.length) {
    await prisma.timelineItem.createMany({
      data: built.timeline.map((t, i) => ({
        eventId: event.id,
        title: t.title,
        titleKh: t.titleKh,
        startTime: t.startTime,
        durationMin: t.durationMin,
        sortOrder: i,
      })),
    });
  }

  const newConfig: CeremonyConfig = {
    ...config,
    selectedIds,
    appliedAt: new Date().toISOString(),
  };
  await prisma.event.update({
    where: { id: event.id },
    data: { ceremonyConfig: newConfig },
  });

  return res.json({
    data: {
      tasks: built.tasks.length,
      timeline: built.timeline.length,
      config: newConfig,
    },
  });
});

export default router;
