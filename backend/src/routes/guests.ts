import { Router } from "express";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { checkinUrl, qrDataUrl } from "../lib/qr.js";
import { getAccessibleEvent, getOwnedEvent } from "../lib/eventAccess.js";
import { eventIdFrom } from "../lib/routeParams.js";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../middleware/auth.js";

const router = Router({ mergeParams: true });

router.use(authenticate);

const guestSchema = z.object({
  name: z.string().min(1),
  nameKh: z.string().optional(),
  phone: z.string().optional(),
  side: z.enum(["BRIDE", "GROOM", "BOTH"]).optional(),
  rsvpStatus: z.enum(["CONFIRMED", "DECLINED", "PENDING", "MAYBE"]).optional(),
  mealPreference: z.string().optional(),
  plusOnes: z.number().int().min(0).optional(),
  notes: z.string().optional(),
  isHonoredGuest: z.boolean().optional(),
  partnerName: z.string().optional(),
  tableNumber: z.number().int().optional(),
  seatNumber: z.number().int().optional(),
});

async function requireEventAccess(req: import("express").Request, eventId: string) {
  return getAccessibleEvent(req.user!.id, req.user!.email, eventId);
}

router.get("/", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await requireEventAccess(req, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const { search, status } = req.query;
  const guests = await prisma.guest.findMany({
    where: {
      eventId,
      ...(status ? { rsvpStatus: status as never } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: String(search), mode: "insensitive" } },
              { nameKh: { contains: String(search), mode: "insensitive" } },
              { phone: { contains: String(search), mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
  });
  return res.json({ data: guests });
});

router.get("/export", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await requireEventAccess(req, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const guests = await prisma.guest.findMany({ where: { eventId }, orderBy: { name: "asc" } });
  const header = "name,nameKh,phone,rsvpStatus,side,plusOnes,mealPreference,isHonoredGuest,partnerName,checkedIn";
  const rows = guests.map((g) =>
    [g.name, g.nameKh ?? "", g.phone ?? "", g.rsvpStatus, g.side, g.plusOnes, g.mealPreference ?? "", g.isHonoredGuest, g.partnerName ?? "", g.checkedIn]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(","),
  );
  const csv = [header, ...rows].join("\n");
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", `attachment; filename="guests-${eventId}.csv"`);
  return res.send(csv);
});

router.post("/import", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await requireEventAccess(req, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const { csv } = req.body as { csv?: string };
  if (!csv) return res.status(400).json({ error: "csv field required" });

  const lines = csv.trim().split(/\r?\n/).slice(1);
  const created = [];
  for (const line of lines) {
    const cols = line.match(/("([^"]|"")*"|[^,]+)/g)?.map((c) =>
      c.replace(/^"|"$/g, "").replace(/""/g, '"'),
    ) ?? [];
    const [name, nameKh, phone, rsvpStatus] = cols;
    if (!name) continue;
    const guest = await prisma.guest.create({
      data: {
        eventId,
        name,
        nameKh: nameKh || undefined,
        phone: phone || undefined,
        rsvpStatus: (rsvpStatus as never) || "PENDING",
        qrCode: randomUUID(),
      },
    });
    created.push(guest);
  }
  return res.status(201).json({ data: { count: created.length, guests: created } });
});

router.get("/stats", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await requireEventAccess(req, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const groups = await prisma.guest.groupBy({
    by: ["rsvpStatus"],
    where: { eventId },
    _count: true,
  });
  const total = await prisma.guest.count({ where: { eventId } });
  const checkedIn = await prisma.guest.count({ where: { eventId, checkedIn: true } });
  return res.json({ data: { groups, total, checkedIn } });
});

router.post("/", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await requireEventAccess(req, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const parsed = guestSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const guest = await prisma.guest.create({
    data: { eventId, ...parsed.data, qrCode: randomUUID() },
  });
  return res.status(201).json({ data: guest });
});

router.post("/remind-pending", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await requireEventAccess(req, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const { sendTelegramMessage, isTelegramConfigured } = await import("../lib/telegram.js");
  const base = process.env.PLATFORM_URL ?? "http://localhost:5173";
  const inviteUrl = `${base}/invite/${event.id}`;
  const eventTitle = event.nameKh || event.name;

  const pending = await prisma.guest.findMany({
    where: { eventId, rsvpStatus: "PENDING" },
  });

  let sent = 0;
  let skipped = 0;

  for (const guest of pending) {
    if (!guest.phone) {
      skipped++;
      continue;
    }
    const user = await prisma.user.findFirst({
      where: { phone: guest.phone, telegramChatId: { not: null } },
    });
    if (!user?.telegramChatId || !isTelegramConfigured()) {
      skipped++;
      continue;
    }
    try {
      await sendTelegramMessage(
        user.telegramChatId,
        [
          `🎊 <b>អញ្ជើញពិធី / Event invitation</b>`,
          ``,
          `សូមអញ្ជើញ ${guest.nameKh || guest.name} ចូលរួម <b>${eventTitle}</b>`,
          `Please RSVP for <b>${eventTitle}</b>`,
          ``,
          inviteUrl,
        ].join("\n"),
      );
      await prisma.guest.update({
        where: { id: guest.id },
        data: { smsReminderSent: true },
      });
      sent++;
    } catch {
      skipped++;
    }
  }

  return res.json({ data: { sent, skipped, total: pending.length } });
});

router.get("/:guestId/qr", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await requireEventAccess(req, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const guest = await prisma.guest.findFirst({
    where: { id: req.params.guestId, eventId },
  });
  if (!guest?.qrCode) return res.status(404).json({ error: "Guest not found" });

  const url = checkinUrl(guest.qrCode);
  const qrImage = await qrDataUrl(url);
  return res.json({ data: { url, qrImage, guestName: guest.nameKh || guest.name } });
});

router.put("/:guestId", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await requireEventAccess(req, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const parsed = guestSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const existing = await prisma.guest.findFirst({
    where: { id: req.params.guestId, eventId },
  });
  if (!existing) return res.status(404).json({ error: "Guest not found" });

  const guest = await prisma.guest.update({
    where: { id: existing.id },
    data: parsed.data,
  });
  return res.json({ data: guest });
});

router.delete("/:guestId", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await requireEventAccess(req, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const existing = await prisma.guest.findFirst({
    where: { id: req.params.guestId, eventId },
  });
  if (!existing) return res.status(404).json({ error: "Guest not found" });

  await prisma.guest.delete({ where: { id: existing.id } });
  return res.json({ ok: true });
});

router.post("/:guestId/checkin", async (req, res) => {
  const eventId = eventIdFrom(req.params);
  const event = await requireEventAccess(req, eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  const result = await prisma.guest.updateMany({
    where: { id: req.params.guestId, eventId },
    data: { checkedIn: true, checkedInAt: new Date() },
  });
  if (result.count === 0) return res.status(404).json({ error: "Guest not found" });

  const updated = await prisma.guest.findUnique({ where: { id: req.params.guestId } });
  return res.json({ data: updated });
});

export default router;
