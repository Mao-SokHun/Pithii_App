import { Router } from "express";
import {
  answerTelegramWebhook,
  getTelegramBotUsername,
  isTelegramConfigured,
  type TelegramUpdate,
} from "../lib/telegram.js";

const router = Router();

router.get("/bot-info", (_req, res) => {
  const username = getTelegramBotUsername();
  return res.json({
    data: {
      configured: isTelegramConfigured(),
      username,
      botUrl: username ? `https://t.me/${username}` : null,
    },
  });
});

router.post("/webhook", async (req, res) => {
  try {
    await answerTelegramWebhook(req.body as TelegramUpdate);
  } catch (e) {
    console.error("[Telegram webhook]", e);
  }
  return res.json({ ok: true });
});

export default router;
