import {
  CEREMONY_META,
  estimateCeremonyCost,
  trayCountForGuests,
} from "../../../packages/shared/src/data/ceremonyMeta.js";
import {
  CEREMONY_TEMPLATES,
  getCeremoniesForEventType,
} from "../../../packages/shared/src/data/ceremonies.js";
import { generateCeremonyPlanWithAi, isGeminiConfigured } from "./gemini.js";

export type PlanItemInput = {
  ceremonyId: string;
  included: boolean;
  mergedIntoDay?: number | null;
  reasonKm?: string;
  reasonEn?: string;
  estimatedCost: number;
  estimatedTrayCount: number;
  estimatedTrayCarriers: number;
};

export type GeneratePlanInput = {
  eventType: string;
  budget: number;
  maxDays: number;
  region: string;
  guestCount: number;
  currency?: string;
};

function filterByRegion(ceremonyIds: string[], region: string): string[] {
  return ceremonyIds.filter((id) => {
    const meta = CEREMONY_META[id];
    if (!meta) return true;
    if (meta.regionVariant === "both") return true;
    if (region === "phnom_penh") return meta.regionVariant !== "province";
    return meta.regionVariant !== "phnom_penh";
  });
}

function buildFallbackPlan(input: GeneratePlanInput): PlanItemInput[] {
  const available = filterByRegion(
    getCeremoniesForEventType(input.eventType)
      .filter((c) => c.phase !== "baby" && c.id !== "house_warming" && c.id !== "baby_ceremony")
      .map((c) => c.id),
    input.region,
  );

  const trayBase = trayCountForGuests(input.guestCount);
  let totalCost = 0;
  const items: PlanItemInput[] = [];

  for (const id of available) {
    const meta = CEREMONY_META[id];
    const tmpl = CEREMONY_TEMPLATES.find((c) => c.id === id);
    if (!meta || !tmpl) continue;

    const cost = estimateCeremonyCost(id, input.guestCount, input.region);
    const trays = meta.trayCountRequired > 0 ? Math.max(meta.trayCountRequired, trayBase) : 0;

    let included = true;
    let mergedIntoDay: number | null = null;
    let reasonKm = "រួមបញ្ចូលក្នុងផែនការពេញ";
    let reasonEn = "Included in full plan";

    if (meta.importanceWeight < 8 && meta.canSkip && totalCost + cost > input.budget) {
      included = false;
      reasonKm = "ថវិកាមិនគ្រប់ — អាចរំលងបាន";
      reasonEn = "Budget limit — optional ceremony skipped";
    } else if (meta.canMergeWith.length && input.maxDays < 3) {
      mergedIntoDay = tmpl.day ?? 2;
      reasonKm = `បញ្ចូលថ្ងៃទី ${mergedIntoDay} ដើម្បីសន្សំពេល`;
      reasonEn = `Merged into day ${mergedIntoDay} to save days`;
    }

    if (included) totalCost += cost;

    items.push({
      ceremonyId: id,
      included,
      mergedIntoDay,
      reasonKm,
      reasonEn,
      estimatedCost: included ? cost : 0,
      estimatedTrayCount: included ? trays : 0,
      estimatedTrayCarriers: included ? trays : 0,
    });
  }

  return items;
}

export async function generateCeremonyPlan(input: GeneratePlanInput): Promise<{
  items: PlanItemInput[];
  aiOutput: Record<string, unknown>;
  usedAi: boolean;
}> {
  const catalog = getCeremoniesForEventType(input.eventType).map((c) => ({
    id: c.id,
    nameKm: c.nameKm,
    nameEn: c.nameEn,
    phase: c.phase,
    day: c.day,
    meta: CEREMONY_META[c.id],
  }));

  try {
    if (!isGeminiConfigured()) throw new Error("Gemini not configured");
    const aiResult = await generateCeremonyPlanWithAi(input, catalog);
    const validIds = new Set(catalog.map((c) => c.id));
    const trayBase = trayCountForGuests(input.guestCount);
    const items: PlanItemInput[] = aiResult.items
      .filter((i) => validIds.has(i.ceremonyId))
      .map((i) => {
        const meta = CEREMONY_META[i.ceremonyId];
        const trays =
          i.included && meta && meta.trayCountRequired > 0
            ? Math.max(meta.trayCountRequired, trayBase)
            : 0;
        return {
          ceremonyId: i.ceremonyId,
          included: i.included,
          mergedIntoDay: i.mergedIntoDay ?? null,
          reasonKm: i.reasonKm,
          reasonEn: i.reasonEn,
          estimatedCost: i.included
            ? i.estimatedCost ?? estimateCeremonyCost(i.ceremonyId, input.guestCount, input.region)
            : 0,
          estimatedTrayCount: trays,
          estimatedTrayCarriers: trays,
        };
      });

    if (items.length) {
      return { items, aiOutput: aiResult as unknown as Record<string, unknown>, usedAi: true };
    }
  } catch {
    /* fallback below */
  }

  const items = buildFallbackPlan(input);
  return {
    items,
    aiOutput: { fallback: true, note: "Rule-based plan (AI unavailable)" },
    usedAi: false,
  };
}
