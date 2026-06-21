import { Router } from "express";
import { z } from "zod";
import {
  buildPlannerFromCeremonies,
  getCeremonyById,
} from "../../../packages/shared/src/data/ceremonies.js";
import type { CeremonyConfig } from "../../../packages/shared/src/types.js";
import { estimateCeremonyCost } from "../../../packages/shared/src/data/ceremonyMeta.js";
import { generateCeremonyPlan } from "../lib/aiCeremonyPlan.js";
import { getOwnedEvent } from "../lib/eventAccess.js";
import { eventIdFrom } from "../lib/routeParams.js";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../middleware/auth.js";

const router = Router({ mergeParams: true });
router.use(authenticate);

const generateSchema = z.object({
  budget: z.number().positive(),
  maxDays: z.number().int().min(1).max(7),
  region: z.enum(["phnom_penh", "province"]),
  guestCount: z.number().int().min(1),
  currency: z.enum(["USD", "KHR"]).optional(),
});

router.get("/", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const plan = await prisma.aiCeremonyPlan.findFirst({
    where: { eventId, accepted: false },
    include: { items: true },
    orderBy: { generatedAt: "desc" },
  });
  return res.json({ data: plan });
});

router.post("/generate", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const parsed = generateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { budget, maxDays, region, guestCount, currency } = parsed.data;
  const result = await generateCeremonyPlan({
    eventType: event.eventType,
    budget,
    maxDays,
    region,
    guestCount,
    currency,
  });

  const plan = await prisma.aiCeremonyPlan.create({
    data: {
      eventId,
      inputBudget: budget,
      inputMaxDays: maxDays,
      inputRegion: region,
      inputGuestCount: guestCount,
      inputCurrency: currency ?? "USD",
      aiOutput: result.aiOutput as object,
      items: {
        create: result.items.map((i) => ({
          ceremonyId: i.ceremonyId,
          included: i.included,
          mergedIntoDay: i.mergedIntoDay,
          reasonKm: i.reasonKm,
          reasonEn: i.reasonEn,
          estimatedCost: i.estimatedCost,
          estimatedTrayCount: i.estimatedTrayCount,
          estimatedTrayCarriers: i.estimatedTrayCarriers,
        })),
      },
    },
    include: { items: true },
  });

  await prisma.event.update({
    where: { id: eventId },
    data: { region, guestLimit: guestCount, budgetTotal: budget },
  });

  return res.status(201).json({ data: { plan, usedAi: result.usedAi } });
});

router.put("/:planId/items", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const schema = z.object({
    items: z.array(
      z.object({
        id: z.string(),
        included: z.boolean(),
        mergedIntoDay: z.number().int().nullable().optional(),
      }),
    ),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const plan = await prisma.aiCeremonyPlan.findFirst({
    where: { id: req.params.planId, eventId, accepted: false },
  });
  if (!plan) return res.status(404).json({ error: "Plan not found" });

  for (const item of parsed.data.items) {
    const existing = await prisma.aiPlanItem.findFirst({
      where: { id: item.id, planId: plan.id },
    });
    if (!existing) continue;

    const estimatedCost = item.included
      ? estimateCeremonyCost(existing.ceremonyId, plan.inputGuestCount, plan.inputRegion)
      : 0;

    await prisma.aiPlanItem.update({
      where: { id: existing.id },
      data: {
        included: item.included,
        mergedIntoDay: item.mergedIntoDay ?? null,
        estimatedCost,
        estimatedTrayCount: item.included ? existing.estimatedTrayCount : 0,
        estimatedTrayCarriers: item.included ? existing.estimatedTrayCarriers : 0,
      },
    });
  }

  const updated = await prisma.aiCeremonyPlan.findUnique({
    where: { id: plan.id },
    include: { items: true },
  });
  return res.json({ data: updated });
});

router.post("/:planId/accept", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await getOwnedEvent(req.user!.id, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const plan = await prisma.aiCeremonyPlan.findFirst({
    where: { id: req.params.planId, eventId },
    include: { items: true },
  });
  if (!plan) return res.status(404).json({ error: "Plan not found" });
  if (plan.accepted) return res.status(400).json({ error: "Plan already accepted" });

  const selectedIds = plan.items.filter((i) => i.included).map((i) => i.ceremonyId);
  if (!selectedIds.length) {
    return res.status(400).json({ error: "No ceremonies included in plan" });
  }

  const config: CeremonyConfig = { selectedIds, planId: "ai_custom" };
  await prisma.event.update({
    where: { id: eventId },
    data: { ceremonyConfig: config },
  });

  const built = buildPlannerFromCeremonies(selectedIds);

  const existingTasks = await prisma.task.count({ where: { eventId } });
  if (existingTasks === 0) {
    await prisma.task.createMany({
      data: built.tasks.map((t, i) => ({
        eventId,
        title: t.title,
        titleKh: t.titleKh,
        priority: t.priority,
        vendorCategory: t.vendorCategory ?? null,
        sortOrder: i,
      })),
    });
  }

  const existingTimeline = await prisma.timelineItem.count({ where: { eventId } });
  if (existingTimeline === 0 && built.timeline.length) {
    await prisma.timelineItem.createMany({
      data: built.timeline.map((t, i) => ({
        eventId,
        title: t.title,
        titleKh: t.titleKh,
        startTime: t.startTime,
        durationMin: t.durationMin,
        sortOrder: i,
      })),
    });
  }

  const existingBudget = await prisma.budgetItem.count({ where: { eventId } });
  if (existingBudget === 0) {
    await prisma.budgetItem.createMany({
      data: plan.items
        .filter((i) => i.included && i.estimatedCost > 0)
        .map((i) => {
          const tmpl = getCeremonyById(i.ceremonyId);
          return {
            eventId,
            name: tmpl?.nameEn ?? i.ceremonyId,
            category: "OTHER" as const,
            estimated: i.estimatedCost,
            notes: i.reasonEn ?? undefined,
          };
        }),
    });
  }

  await prisma.aiCeremonyPlan.update({
    where: { id: plan.id },
    data: { accepted: true },
  });

  return res.json({
    data: {
      selectedIds,
      tasksCreated: built.tasks.length,
      budgetItems: plan.items.filter((i) => i.included).length,
    },
  });
});

export default router;
