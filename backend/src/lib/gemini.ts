import { GoogleGenerativeAI } from "@google/generative-ai";

const MODEL = process.env.GEMINI_MODEL ?? "gemini-2.0-flash";
const TIMEOUT_MS = 25_000;

/** Google AI Studio keys usually start with AIza */
export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key.length < 20) return false;
  if (key.startsWith("your-") || key.includes("api-key")) return false;
  return key.startsWith("AIza") || key.startsWith("AI");
}

function client() {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!isGeminiConfigured()) {
    throw new Error("GEMINI_API_KEY is not configured — get one at https://aistudio.google.com/apikey");
  }
  return new GoogleGenerativeAI(key!);
}

async function generate(prompt: string): Promise<string> {
  const model = client().getGenerativeModel({ model: MODEL });
  const work = model.generateContent(prompt).then((r) => r.response.text());
  const timeout = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error("Gemini request timed out")), TIMEOUT_MS);
  });
  return Promise.race([work, timeout]);
}

export function getGeminiStatus() {
  return {
    configured: isGeminiConfigured(),
    model: MODEL,
    hint: isGeminiConfigured()
      ? undefined
      : "Add GEMINI_API_KEY from https://aistudio.google.com/apikey (starts with AIzaSy)",
  };
}

function parseJson<T>(text: string): T {
  const cleaned = text.replace(/```json|```/g, "").trim();
  const start = cleaned.indexOf("{");
  const arrStart = cleaned.indexOf("[");
  const useArr = arrStart >= 0 && (start < 0 || arrStart < start);
  if (useArr) {
    const end = cleaned.lastIndexOf("]");
    return JSON.parse(cleaned.slice(arrStart, end + 1)) as T;
  }
  const end = cleaned.lastIndexOf("}");
  return JSON.parse(cleaned.slice(start, end + 1)) as T;
}

export async function predictBudget(
  guestCount: number,
  province: string,
  eventType: string,
) {
  const text = await generate(
    `You are a Cambodia wedding/event budget expert with 2025 local market prices.
Event: ${eventType}, Guests: ${guestCount}, Province: ${province}.
Return ONLY valid JSON (no markdown):
{"food":number,"venue":number,"music":number,"flowers":number,"photography":number,"dress":number,"transport":number,"decoration":number,"invitations":number,"total":number,"currency":"USD","notesKh":"short Khmer note","notesEn":"short English note"}`,
  );
  return parseJson<Record<string, unknown>>(text);
}

export async function writeSpeech(
  role: string,
  eventName: string,
  eventDate: string,
  language: "kh" | "en",
) {
  return generate(
    `Write a heartfelt ${role} speech for a Cambodia wedding ceremony.
Event: ${eventName}, Date: ${eventDate}.
Language: ${language === "kh" ? "Khmer (ភាសាខ្មែរ)" : "English"}.
Style: warm, traditional Cambodian, 3 paragraphs, ~1.5 minutes reading time.
Return ONLY the speech text, no labels.`,
  );
}

export async function generateTasks(
  eventType: string,
  eventDate: string,
  guestCount: number,
) {
  const text = await generate(
    `Generate a complete Cambodia ${eventType} planning checklist.
Event date: ${eventDate}. Guest count: ${guestCount}.
Return ONLY valid JSON array (no markdown):
[{"title":"English","titleKh":"ភាសាខ្មែរ","dueWeeksBefore":number,"priority":"HIGH|MEDIUM|LOW"}]
Include 20 tasks. Cambodia-specific. Sort by dueWeeksBefore descending.`,
  );
  return parseJson<Array<Record<string, unknown>>>(text);
}

export async function writeInvitation(
  eventName: string,
  date: string,
  location: string,
  hostNames: string,
) {
  const text = await generate(
    `Write a beautiful Cambodia wedding invitation.
Couple/Host: ${hostNames}. Event: ${eventName}. Date: ${date}. Location: ${location}.
Return JSON only: {"textKh":"full Khmer invitation","textEn":"full English invitation"}`,
  );
  return parseJson<{ textKh: string; textEn: string }>(text);
}

export async function suggestLuckyDays(
  year: number,
  month: number,
  eventType: string,
) {
  const text = await generate(
    `You are an expert in Khmer traditional calendar (ហោរាសាស្ត្រខ្មែរ).
Suggest 5 auspicious dates for a ${eventType} in ${month}/${year}.
Return ONLY JSON: [{"date":"YYYY-MM-DD","dayKh":"ថ្ងៃ...","reasonKh":"Khmer","reasonEn":"English","score":1-10}]`,
  );
  return parseJson<Array<Record<string, unknown>>>(text);
}

export type AiCeremonyPlanItem = {
  ceremonyId: string;
  included: boolean;
  mergedIntoDay?: number | null;
  reasonKm: string;
  reasonEn: string;
  estimatedCost?: number;
};

export async function generateCeremonyPlanWithAi(
  input: {
    budget: number;
    maxDays: number;
    region: string;
    guestCount: number;
    currency?: string;
    eventType: string;
  },
  catalog: Array<{
    id: string;
    nameKm: string;
    nameEn: string;
    phase: string;
    day?: number;
    meta?: { importanceWeight: number; canSkip: boolean; canMergeWith: string[] };
  }>,
): Promise<{ items: AiCeremonyPlanItem[]; summaryKm: string; summaryEn: string }> {
  const text = await generate(
    `You are a Cambodia Khmer wedding ceremony planner expert.
Budget: ${input.budget} ${input.currency ?? "USD"}. Max days: ${input.maxDays}. Region: ${input.region}. Guests: ${input.guestCount}.
RULES:
- NEVER skip ceremonies with importanceWeight >= 8 (merge days or downgrade scale instead).
- Tray count for tray ceremonies ≈ ceil(guests/25). One carrier per tray.
- Prefer merging optional days (importanceWeight < 8) when budget or days are tight.
- Write reasonKm in natural Khmer.

Ceremonies catalog (JSON):
${JSON.stringify(catalog)}

Return ONLY valid JSON (no markdown):
{"summaryKm":"...","summaryEn":"...","items":[{"ceremonyId":"id","included":true,"mergedIntoDay":null,"reasonKm":"...","reasonEn":"...","estimatedCost":number}]}
Include every catalog ceremony id once.`,
  );
  return parseJson<{ items: AiCeremonyPlanItem[]; summaryKm: string; summaryEn: string }>(text);
}
