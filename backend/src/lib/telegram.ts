const API = "https://api.telegram.org/bot";

export function isTelegramConfigured(): boolean {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN);
}

export function getTelegramBotUsername(): string | null {
  return process.env.TELEGRAM_BOT_USERNAME ?? null;
}

export async function sendTelegramMessage(chatId: string | number, text: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN is not configured");

  const res = await fetch(`${API}${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
    }),
  });

  const body = (await res.json()) as { ok: boolean; description?: string };
  if (!body.ok) {
    throw new Error(body.description ?? "Failed to send Telegram message");
  }
}

export async function answerTelegramWebhook(update: TelegramUpdate): Promise<void> {
  const message = update.message;
  if (!message?.chat?.id) return;

  const chatId = message.chat.id;
  const text = (message.text ?? "").trim();
  const botName = getTelegramBotUsername() ?? "PithiiBot";

  if (text.startsWith("/start")) {
    await sendTelegramMessage(
      chatId,
      [
        "🎊 <b>សូមស្វាគមន៍ទៅ Pithii / Welcome to Pithii</b>",
        "",
        `Your Chat ID: <code>${chatId}</code>`,
        "",
        "Copy Chat ID ហើយបិទភ្ជាប់នៅទំព័រ Login / Paste this on the login page.",
        `Bot: @${botName}`,
      ].join("\n"),
    );
    return;
  }

  if (text.startsWith("/help")) {
    await sendTelegramMessage(
      chatId,
      "1. Send /start to get your Chat ID\n2. Enter phone + Chat ID on Pithii login\n3. Receive OTP here (free, no SMS)",
    );
  }
}

export type TelegramUpdate = {
  message?: {
    chat: { id: number };
    text?: string;
  };
};
