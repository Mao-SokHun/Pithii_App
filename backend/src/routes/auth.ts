import { Router } from "express";
import bcrypt from "bcryptjs";
import type { SignOptions } from "jsonwebtoken";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../middleware/auth.js";
import {
  createOtp,
  normalizeCambodiaPhone,
  phoneToEmail,
  verifyOtp,
} from "../lib/otp.js";
import { isTelegramConfigured, sendTelegramMessage } from "../lib/telegram.js";

const router = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
  nameKh: z.string().optional(),
  phone: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

function signToken(userId: string) {
  const expiresIn = (process.env.JWT_EXPIRES_IN ?? "30d") as SignOptions["expiresIn"];
  return jwt.sign({ userId }, process.env.JWT_SECRET!, { expiresIn });
}

function publicUser(user: {
  id: string;
  email: string;
  name: string;
  nameKh: string | null;
  phone: string | null;
  avatarUrl: string | null;
  role: string;
  createdAt: Date;
}) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    nameKh: user.nameKh,
    phone: user.phone,
    avatarUrl: user.avatarUrl,
    role: user.role,
    createdAt: user.createdAt,
  };
}

router.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  const { email, password, name, nameKh, phone } = parsed.data;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return res.status(409).json({ error: "Email already registered" });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { email, passwordHash, name, nameKh, phone },
  });

  const token = signToken(user.id);
  return res.status(201).json({ data: { user: publicUser(user), token } });
});

router.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const token = signToken(user.id);
  return res.json({ data: { user: publicUser(user), token } });
});

router.get("/me", authenticate, (req, res) => {
  return res.json({ data: publicUser(req.user!) });
});

router.put("/profile", authenticate, async (req, res) => {
  const schema = z.object({
    name: z.string().min(1).optional(),
    nameKh: z.string().optional(),
    phone: z.string().optional(),
    avatarUrl: z.string().url().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const user = await prisma.user.update({
    where: { id: req.user!.id },
    data: parsed.data,
  });
  return res.json({ data: publicUser(user) });
});

router.post("/phone/send-otp", async (req, res) => {
  const schema = z.object({
    phone: z.string().min(8),
    telegramChatId: z.string().min(1).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const normalized = normalizeCambodiaPhone(parsed.data.phone);
  const existing = await prisma.user.findFirst({ where: { phone: normalized } });
  const chatId = parsed.data.telegramChatId ?? existing?.telegramChatId;

  if (!chatId) {
    return res.status(400).json({
      error: "telegramChatId required — open Telegram bot and send /start to get your Chat ID",
    });
  }

  const { code } = createOtp(parsed.data.phone);

  if (isTelegramConfigured()) {
    try {
      await sendTelegramMessage(
        chatId,
        [
          "🔐 <b>Pithii OTP</b>",
          `Code: <code>${code}</code>`,
          "Valid 5 minutes · Free via Telegram",
          `Phone: ${normalized}`,
        ].join("\n"),
      );
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Telegram send failed";
      return res.status(502).json({ error: msg });
    }
  } else {
    console.log(`[OTP Telegram dev] chat=${chatId} phone=${normalized} code=${code}`);
  }

  return res.json({
    data: {
      phone: normalized,
      sent: true,
      channel: "telegram",
      ...(!isTelegramConfigured()
        ? { devCode: code, hint: "Set TELEGRAM_BOT_TOKEN — or use devCode locally" }
        : {}),
    },
  });
});

router.post("/phone/verify", async (req, res) => {
  const schema = z.object({
    phone: z.string().min(8),
    code: z.string().length(6),
    name: z.string().min(1).optional(),
    nameKh: z.string().optional(),
    telegramChatId: z.string().min(1).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  if (!verifyOtp(parsed.data.phone, parsed.data.code)) {
    return res.status(401).json({ error: "Invalid or expired OTP" });
  }

  const normalized = normalizeCambodiaPhone(parsed.data.phone);
  const chatId = parsed.data.telegramChatId;
  let user = await prisma.user.findFirst({ where: { phone: normalized } });
  if (!user) {
    const email = phoneToEmail(normalized);
    const passwordHash = await bcrypt.hash(normalized + process.env.JWT_SECRET!, 10);
    user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        phone: normalized,
        telegramChatId: chatId,
        name: parsed.data.name ?? normalized,
        nameKh: parsed.data.nameKh,
      },
    });
  } else if (chatId && user.telegramChatId !== chatId) {
    user = await prisma.user.update({
      where: { id: user.id },
      data: { telegramChatId: chatId },
    });
  }

  const token = signToken(user.id);
  return res.json({ data: { user: publicUser(user), token } });
});

export default router;
