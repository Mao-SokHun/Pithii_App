import { Router } from "express";
import { z } from "zod";
import {
  fallbackBudgetPredict,
  fallbackInvitation,
  fallbackLuckyDays,
  fallbackSpeech,
  fallbackTasks,
} from "../lib/aiFallbacks.js";
import {
  generateTasks,
  getGeminiStatus,
  predictBudget,
  suggestLuckyDays,
  writeInvitation,
  writeSpeech,
} from "../lib/gemini.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();
router.use(authenticate);

router.get("/status", (_req, res) => {
  return res.json({ data: getGeminiStatus() });
});

router.post("/budget-predict", async (req, res) => {
  const schema = z.object({
    guestCount: z.number().int().positive(),
    province: z.string().min(1),
    eventType: z.string().min(1),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { guestCount, province, eventType } = parsed.data;
  try {
    const data = await predictBudget(guestCount, province, eventType);
    return res.json({ data, meta: { usedAi: true } });
  } catch {
    const data = fallbackBudgetPredict(guestCount, province, eventType);
    return res.json({ data, meta: { usedAi: false, source: "template" } });
  }
});

router.post("/write-speech", async (req, res) => {
  const schema = z.object({
    role: z.string().default("parent"),
    eventName: z.string().min(1),
    eventDate: z.string().min(1),
    language: z.enum(["kh", "en"]).default("kh"),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { role, eventName, eventDate, language } = parsed.data;
  try {
    const text = await writeSpeech(role, eventName, eventDate, language);
    return res.json({ data: { text }, meta: { usedAi: true } });
  } catch {
    const text = fallbackSpeech(role, eventName, eventDate, language);
    return res.json({ data: { text }, meta: { usedAi: false, source: "template" } });
  }
});

router.post("/generate-tasks", async (req, res) => {
  const schema = z.object({
    eventType: z.string().min(1),
    eventDate: z.string().min(1),
    guestCount: z.number().int().positive(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { eventType, eventDate, guestCount } = parsed.data;
  try {
    const tasks = await generateTasks(eventType, eventDate, guestCount);
    return res.json({ data: tasks, meta: { usedAi: true } });
  } catch {
    const tasks = fallbackTasks(eventType);
    return res.json({ data: tasks, meta: { usedAi: false, source: "template" } });
  }
});

router.post("/write-invitation", async (req, res) => {
  const schema = z.object({
    eventName: z.string().min(1),
    date: z.string().min(1),
    location: z.string().min(1),
    hostNames: z.string().min(1),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { eventName, date, location, hostNames } = parsed.data;
  try {
    const data = await writeInvitation(eventName, date, location, hostNames);
    return res.json({ data, meta: { usedAi: true } });
  } catch {
    const data = fallbackInvitation(eventName, date, location, hostNames);
    return res.json({ data, meta: { usedAi: false, source: "template" } });
  }
});

router.post("/lucky-day", async (req, res) => {
  const schema = z.object({
    year: z.number().int(),
    month: z.number().int().min(1).max(12),
    eventType: z.string().min(1),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { year, month, eventType } = parsed.data;
  try {
    const days = await suggestLuckyDays(year, month, eventType);
    return res.json({ data: days, meta: { usedAi: true } });
  } catch {
    const days = fallbackLuckyDays(year, month, eventType);
    return res.json({ data: days, meta: { usedAi: false, source: "lunar-calendar" } });
  }
});

export default router;
