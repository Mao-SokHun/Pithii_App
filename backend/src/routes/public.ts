import QRCode from "qrcode";
import { Router } from "express";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { getEventById } from "../lib/eventAccess.js";
import { checkinUrl } from "../lib/qr.js";
import { generateKhqrDataUrl } from "../lib/khqr.js";
import { emitToEvent } from "../lib/socket.js";
import { fileExt, saveImage, uploadMiddleware } from "../lib/upload.js";
import { prisma } from "../lib/prisma.js";

const router = Router();

router.get("/invite/:eventId", async (req, res) => {
  const event = await getEventById(String(req.params.eventId));
  if (!event) return res.status(404).json({ error: "Event not found" });

  await prisma.inviteView.create({
    data: { eventId: event.id, userAgent: req.headers["user-agent"] ?? undefined },
  });

  const confirmed = await prisma.guest.count({
    where: { eventId: event.id, rsvpStatus: "CONFIRMED" },
  });

  const base = process.env.PLATFORM_URL ?? "http://localhost:5173";
  const inviteUrl = `${base}/invite/${event.id}`;
  const qrImage = await QRCode.toDataURL(inviteUrl, { width: 200, margin: 1 });

  return res.json({
    data: {
      id: event.id,
      name: event.name,
      nameKh: event.nameKh,
      eventType: event.eventType,
      date: event.date,
      timeStart: event.timeStart,
      timeEnd: event.timeEnd,
      location: event.location,
      locationLat: event.locationLat,
      locationLng: event.locationLng,
      coverImageUrl: event.coverImageUrl,
      khmerDay: event.khmerDay,
      confirmedGuests: confirmed,
      inviteConfig: event.inviteConfig,
      inviteUrl,
      qrImage,
    },
  });
});

router.post("/rsvp/:eventId", async (req, res) => {
  const schema = z.object({
    name: z.string().min(1),
    phone: z.string().optional(),
    rsvpStatus: z.enum(["CONFIRMED", "DECLINED", "MAYBE"]),
    plusOnes: z.number().int().min(0).optional(),
    mealPreference: z.string().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const event = await getEventById(String(req.params.eventId));
  if (!event) return res.status(404).json({ error: "Event not found" });

  if (parsed.data.rsvpStatus === "CONFIRMED" && event.guestLimit > 0) {
    const confirmed = await prisma.guest.findMany({
      where: { eventId: event.id, rsvpStatus: "CONFIRMED" },
      select: { plusOnes: true },
    });
    const headcount = confirmed.reduce((s, g) => s + 1 + (g.plusOnes ?? 0), 0);
    const incoming = 1 + (parsed.data.plusOnes ?? 0);
    if (headcount + incoming > event.guestLimit) {
      return res.status(409).json({ error: "Guest limit reached for this event" });
    }
  }

  const existing = parsed.data.phone
    ? await prisma.guest.findFirst({
        where: { eventId: event.id, phone: parsed.data.phone },
      })
    : await prisma.guest.findFirst({
        where: {
          eventId: event.id,
          name: { equals: parsed.data.name, mode: "insensitive" },
          phone: null,
        },
      });

  const guest = existing
    ? await prisma.guest.update({
        where: { id: existing.id },
        data: {
          name: parsed.data.name,
          phone: parsed.data.phone,
          rsvpStatus: parsed.data.rsvpStatus,
          plusOnes: parsed.data.plusOnes ?? existing.plusOnes,
          mealPreference: parsed.data.mealPreference ?? existing.mealPreference,
          qrCode: existing.qrCode ?? randomUUID(),
        },
      })
    : await prisma.guest.create({
        data: {
          eventId: event.id,
          name: parsed.data.name,
          phone: parsed.data.phone,
          rsvpStatus: parsed.data.rsvpStatus,
          plusOnes: parsed.data.plusOnes ?? 0,
          mealPreference: parsed.data.mealPreference,
          qrCode: randomUUID(),
        },
      });

  return res.status(existing ? 200 : 201).json({
    data: {
      ...guest,
      checkinUrl: guest.qrCode ? checkinUrl(guest.qrCode) : null,
      updated: Boolean(existing),
    },
  });
});

router.get("/photos/:eventId", async (req, res) => {
  const event = await getEventById(String(req.params.eventId));
  if (!event) return res.status(404).json({ error: "Event not found" });

  const photos = await prisma.photo.findMany({
    where: { eventId: event.id, approved: true },
    orderBy: { createdAt: "desc" },
  });
  return res.json({ data: { event: { name: event.name, nameKh: event.nameKh }, photos } });
});

router.post("/photos/:eventId", async (req, res) => {
  const schema = z.object({
    storageUrl: z.string().url(),
    uploaderName: z.string().optional(),
    uploaderPhone: z.string().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const event = await getEventById(String(req.params.eventId));
  if (!event) return res.status(404).json({ error: "Event not found" });

  const photo = await prisma.photo.create({
    data: { eventId: event.id, ...parsed.data, approved: false },
  });
  emitToEvent(event.id, "new-photo", photo);
  return res.status(201).json({ data: photo });
});

router.post("/photos/:eventId/upload", uploadMiddleware.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });

  const event = await getEventById(String(req.params.eventId));
  if (!event) return res.status(404).json({ error: "Event not found" });

  try {
    const url = await saveImage(req.file.buffer, fileExt(req.file.mimetype));
    const uploaderName = (req.body as { uploaderName?: string }).uploaderName ?? "Guest";
    const photo = await prisma.photo.create({
      data: { eventId: event.id, storageUrl: url, uploaderName, approved: false },
    });
    emitToEvent(event.id, "new-photo", photo);
    return res.status(201).json({ data: photo });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Upload failed";
    return res.status(500).json({ error: msg });
  }
});

router.get("/live/:eventId", async (req, res) => {
  const event = await getEventById(String(req.params.eventId));
  if (!event) return res.status(404).json({ error: "Event not found" });

  const code = typeof req.query.code === "string" ? req.query.code : undefined;
  const stream = await prisma.liveStream.findFirst({
    where: {
      eventId: event.id,
      status: { in: ["SCHEDULED", "LIVE"] },
    },
    orderBy: { createdAt: "desc" },
  });

  if (stream && !stream.isPublic && stream.accessCode !== code) {
    return res.status(403).json({ error: "Access code required" });
  }

  const items = await prisma.timelineItem.findMany({
    where: { eventId: event.id },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  const current = items.find((i) => i.isCurrent) ?? null;

  return res.json({
    data: {
      event: { name: event.name, nameKh: event.nameKh },
      stream: stream
        ? {
            id: stream.id,
            title: stream.title,
            playbackUrl: stream.playbackUrl,
            embedUrl: stream.embedUrl,
            status: stream.status,
            scheduledAt: stream.scheduledAt,
          }
        : null,
      items,
      current,
    },
  });
});

router.post("/live/:streamId/messages", async (req, res) => {
  const schema = z.object({
    viewerName: z.string().min(1),
    message: z.string().min(1).max(500),
    country: z.string().optional(),
    accessCode: z.string().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const stream = await prisma.liveStream.findUnique({ where: { id: req.params.streamId } });
  if (!stream) return res.status(404).json({ error: "Stream not found" });
  if (!stream.isPublic && stream.accessCode !== parsed.data.accessCode) {
    return res.status(403).json({ error: "Invalid access code" });
  }

  const msg = await prisma.streamMessage.create({
    data: {
      streamId: stream.id,
      viewerName: parsed.data.viewerName,
      message: parsed.data.message,
      country: parsed.data.country,
    },
  });
  return res.status(201).json({ data: msg });
});

router.get("/timeline/:eventId", async (req, res) => {
  const event = await getEventById(String(req.params.eventId));
  if (!event) return res.status(404).json({ error: "Event not found" });

  const items = await prisma.timelineItem.findMany({
    where: { eventId: event.id },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  const current = items.find((i) => i.isCurrent) ?? null;
  return res.json({ data: { event: { name: event.name, nameKh: event.nameKh }, items, current } });
});

router.get("/gifts/:eventId/khqr", async (req, res) => {
  const event = await getEventById(String(req.params.eventId));
  if (!event) return res.status(404).json({ error: "Event not found" });
  if (!event.khqrAccount || !event.khqrMerchantName) {
    return res.status(404).json({ error: "KHQR not configured" });
  }
  const amount = req.query.amount ? Number(req.query.amount) : undefined;
  const data = await generateKhqrDataUrl({
    account: event.khqrAccount,
    merchantName: event.khqrMerchantName,
    currency: (event.khqrCurrency as "USD" | "KHR") ?? "USD",
    amount,
    purpose: event.nameKh ?? event.name,
  });
  return res.json({ data });
});

router.post("/gifts/:eventId", async (req, res) => {
  const schema = z.object({
    senderName: z.string().min(1),
    amount: z.number().positive(),
    currency: z.string().optional(),
    paymentMethod: z.string().optional(),
    message: z.string().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const event = await getEventById(String(req.params.eventId));
  if (!event) return res.status(404).json({ error: "Event not found" });

  const gift = await prisma.moneyGift.create({
    data: { eventId: event.id, ...parsed.data, confirmed: false },
  });
  return res.status(201).json({ data: gift });
});

router.get("/checkin/:token", async (req, res) => {
  const guest = await prisma.guest.findUnique({ where: { qrCode: req.params.token } });
  if (!guest) return res.status(404).json({ error: "Invalid check-in token" });

  const event = await getEventById(guest.eventId);
  if (!event) return res.status(404).json({ error: "Event not found" });

  return res.json({
    data: {
      guest: {
        id: guest.id,
        name: guest.name,
        nameKh: guest.nameKh,
        checkedIn: guest.checkedIn,
        mealPreference: guest.mealPreference,
        side: guest.side,
        tableNumber: guest.tableNumber,
        plusOnes: guest.plusOnes,
      },
      event: { name: event.name, nameKh: event.nameKh, date: event.date, location: event.location },
    },
  });
});

router.post("/checkin/:token", async (req, res) => {
  const guest = await prisma.guest.findUnique({ where: { qrCode: req.params.token } });
  if (!guest) return res.status(404).json({ error: "Invalid check-in token" });

  const updated = await prisma.guest.update({
    where: { id: guest.id },
    data: { checkedIn: true, checkedInAt: new Date() },
  });
  return res.json({ data: updated });
});

export default router;
