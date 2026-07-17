import { Router } from "express";
import { z } from "zod";
import { generateKhqrDataUrl } from "../lib/khqr.js";
import { formatLunar } from "../lib/khmerLunar.js";
import { getPlannerTemplate } from "../lib/plannerTemplates.js";
import { generateInvitePdf } from "../lib/invitePdf.js";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.use(authenticate);

const createEventSchema = z.object({
  name: z.string().min(1),
  nameKh: z.string().optional(),
  eventType: z
    .enum(["WEDDING", "BIRTHDAY", "BODA", "ENGAGEMENT", "OTHER"])
    .default("WEDDING"),
  date: z.string().datetime().optional(),
  timeStart: z.string().optional(),
  timeEnd: z.string().optional(),
  location: z.string().optional(),
  locationLat: z.number().optional(),
  locationLng: z.number().optional(),
  guestLimit: z.number().int().positive().optional(),
  budgetTotal: z.number().nonnegative().optional(),
  status: z.enum(["PLANNING", "CONFIRMED", "DONE", "CANCELLED"]).optional(),
  khqrAccount: z.string().optional(),
  khqrMerchantName: z.string().optional(),
  khqrCurrency: z.enum(["USD", "KHR"]).optional(),
});

router.get("/", async (req, res) => {
  const events = await prisma.event.findMany({
    where: { userId: req.user!.id },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { guests: true, tasks: true } },
    },
  });
  return res.json({ data: events });
});

router.post("/", async (req, res) => {
  const parsed = createEventSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  const data = parsed.data;
  const khmerDay = data.date ? formatLunar(new Date(data.date), "km") : undefined;
  const event = await prisma.event.create({
    data: {
      userId: req.user!.id,
      name: data.name,
      nameKh: data.nameKh,
      eventType: data.eventType,
      date: data.date ? new Date(data.date) : undefined,
      timeStart: data.timeStart,
      timeEnd: data.timeEnd,
      location: data.location,
      guestLimit: data.guestLimit,
      budgetTotal: data.budgetTotal,
      khmerDay,
    },
  });

  return res.status(201).json({ data: event });
});

router.get("/:id/stats", async (req, res) => {
  const event = await prisma.event.findFirst({
    where: { id: req.params.id, userId: req.user!.id },
  });
  if (!event) {
    return res.status(404).json({ error: "Event not found" });
  }

  const [guestStats, taskStats, budgetAgg] = await Promise.all([
    prisma.guest.groupBy({
      by: ["rsvpStatus"],
      where: { eventId: event.id },
      _count: true,
    }),
    prisma.task.groupBy({
      by: ["status"],
      where: { eventId: event.id },
      _count: true,
    }),
    prisma.budgetItem.aggregate({
      where: { eventId: event.id },
      _sum: { estimated: true, actual: true },
    }),
  ]);

  const daysLeft = event.date
    ? Math.ceil((event.date.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null;

  return res.json({
    data: {
      daysLeft,
      guestStats,
      taskStats,
      budgetEstimated: budgetAgg._sum.estimated ?? 0,
      budgetActual: budgetAgg._sum.actual ?? 0,
      budgetTotal: event.budgetTotal,
    },
  });
});

router.get("/:id/invite-link", async (req, res) => {
  const event = await prisma.event.findFirst({
    where: { id: req.params.id, userId: req.user!.id },
  });
  if (!event) return res.status(404).json({ error: "Event not found" });

  const base = process.env.PLATFORM_URL ?? "http://localhost:5173";
  return res.json({
    data: {
      inviteUrl: `${base}/invite/${event.id}`,
      photoWallUrl: `${base}/photos/${event.id}`,
      liveUrl: `${base}/live/${event.id}`,
      giftUrl: `${base}/gifts/${event.id}`,
      timelineUrl: `${base}/timeline/${event.id}`,
    },
  });
});

router.get("/:id/invite-stats", async (req, res) => {
  const event = await prisma.event.findFirst({
    where: { id: req.params.id, userId: req.user!.id },
  });
  if (!event) return res.status(404).json({ error: "Event not found" });

  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [views, viewsLast7Days, rsvpGroups] = await Promise.all([
    prisma.inviteView.count({ where: { eventId: event.id } }),
    prisma.inviteView.count({ where: { eventId: event.id, viewedAt: { gte: weekAgo } } }),
    prisma.guest.groupBy({
      by: ["rsvpStatus"],
      where: { eventId: event.id },
      _count: true,
    }),
  ]);

  const count = (status: string) =>
    rsvpGroups.find((g) => g.rsvpStatus === status)?._count ?? 0;

  return res.json({
    data: {
      views,
      viewsLast7Days,
      rsvpTotal: rsvpGroups.reduce((s, g) => s + g._count, 0),
      rsvpConfirmed: count("CONFIRMED"),
      rsvpPending: count("PENDING"),
      rsvpDeclined: count("DECLINED"),
    },
  });
});

router.get("/:id", async (req, res) => {
  const event = await prisma.event.findFirst({
    where: { id: req.params.id, userId: req.user!.id },
    include: {
      _count: { select: { guests: true, tasks: true, budgetItems: true, photos: true, moneyGifts: true } },
    },
  });
  if (!event) return res.status(404).json({ error: "Event not found" });
  return res.json({ data: event });
});

router.put("/:id", async (req, res) => {
  const parsed = createEventSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const existing = await prisma.event.findFirst({
    where: { id: req.params.id, userId: req.user!.id },
  });
  if (!existing) return res.status(404).json({ error: "Event not found" });

  const data = parsed.data;
  const khmerDay = data.date ? formatLunar(new Date(data.date), "km") : undefined;
  const event = await prisma.event.update({
    where: { id: existing.id },
    data: {
      ...data,
      date: data.date ? new Date(data.date) : undefined,
      ...(khmerDay ? { khmerDay } : {}),
    },
  });
  return res.json({ data: event });
});

router.put("/:id/invite-config", async (req, res) => {
  const existing = await prisma.event.findFirst({
    where: { id: req.params.id, userId: req.user!.id },
  });
  if (!existing) return res.status(404).json({ error: "Event not found" });

  const inviteConfig = req.body;
  const event = await prisma.event.update({
    where: { id: existing.id },
    data: { inviteConfig },
  });
  return res.json({ data: event.inviteConfig });
});

router.get("/:id/invite-pdf", async (req, res) => {
  const existing = await prisma.event.findFirst({
    where: { id: req.params.id, userId: req.user!.id },
  });
  if (!existing) return res.status(404).json({ error: "Event not found" });

  const base = process.env.PLATFORM_URL ?? "http://localhost:5173";
  const inviteUrl = `${base}/invite/${existing.id}`;
  const pdf = await generateInvitePdf(
    existing,
    existing.inviteConfig as import("../../../packages/shared/src/types.js").InviteConfig | null,
    inviteUrl,
  );

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="invite-${existing.id.slice(0, 8)}.pdf"`,
  );
  return res.send(pdf);
});

router.put("/:id/khqr", async (req, res) => {
  const schema = z.object({
    khqrAccount: z.string().min(3),
    khqrMerchantName: z.string().min(1),
    khqrCurrency: z.enum(["USD", "KHR"]).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const existing = await prisma.event.findFirst({
    where: { id: req.params.id, userId: req.user!.id },
  });
  if (!existing) return res.status(404).json({ error: "Event not found" });

  const event = await prisma.event.update({
    where: { id: existing.id },
    data: parsed.data,
  });
  return res.json({ data: event });
});

router.get("/:id/khqr", async (req, res) => {
  const existing = await prisma.event.findFirst({
    where: { id: req.params.id, userId: req.user!.id },
  });
  if (!existing) return res.status(404).json({ error: "Event not found" });
  if (!existing.khqrAccount || !existing.khqrMerchantName) {
    return res.status(400).json({ error: "KHQR not configured for this event" });
  }

  const amount = req.query.amount ? Number(req.query.amount) : undefined;
  const data = await generateKhqrDataUrl({
    account: existing.khqrAccount,
    merchantName: existing.khqrMerchantName,
    currency: (existing.khqrCurrency as "USD" | "KHR") ?? "USD",
    amount,
    purpose: existing.nameKh ?? existing.name,
  });
  return res.json({ data });
});

router.post("/:id/apply-planner", async (req, res) => {
  const existing = await prisma.event.findFirst({
    where: { id: req.params.id, userId: req.user!.id },
  });
  if (!existing) return res.status(404).json({ error: "Event not found" });

  const existingTasks = await prisma.task.count({ where: { eventId: existing.id } });
  if (existingTasks > 0) {
    return res.status(409).json({ error: "Starter plan already applied for this event" });
  }

  const tpl = getPlannerTemplate(existing.eventType);
  await prisma.task.createMany({
    data: tpl.tasks.map((t, i) => ({
      eventId: existing.id,
      title: t.title,
      titleKh: t.titleKh,
      priority: t.priority,
      sortOrder: i,
    })),
  });
  await prisma.budgetItem.createMany({
    data: tpl.budgetItems.map((b) => ({
      eventId: existing.id,
      name: b.name,
      category: b.category as never,
      estimated: b.estimated,
    })),
  });
  if (tpl.timeline.length) {
    await prisma.timelineItem.createMany({
      data: tpl.timeline.map((t, i) => ({
        eventId: existing.id,
        title: t.title,
        titleKh: t.titleKh,
        startTime: t.startTime,
        durationMin: t.durationMin,
        sortOrder: i,
      })),
    });
  }
  return res.json({
    data: {
      tasks: tpl.tasks.length,
      budgetItems: tpl.budgetItems.length,
      timeline: tpl.timeline.length,
    },
  });
});

router.post("/:id/cover", async (req, res) => {
  const { coverImageUrl } = req.body as { coverImageUrl?: string };
  if (!coverImageUrl) return res.status(400).json({ error: "coverImageUrl required" });

  const existing = await prisma.event.findFirst({
    where: { id: req.params.id, userId: req.user!.id },
  });
  if (!existing) return res.status(404).json({ error: "Event not found" });

  const event = await prisma.event.update({
    where: { id: existing.id },
    data: { coverImageUrl },
  });
  return res.json({ data: event });
});

router.delete("/:id", async (req, res) => {
  const existing = await prisma.event.findFirst({
    where: { id: req.params.id, userId: req.user!.id },
  });
  if (!existing) return res.status(404).json({ error: "Event not found" });

  await prisma.event.delete({ where: { id: existing.id } });
  return res.json({ ok: true });
});

export default router;
