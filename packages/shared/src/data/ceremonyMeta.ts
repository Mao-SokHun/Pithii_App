/** AI planner metadata — importance, cost bands, merge rules. */
export type CeremonyMeta = {
  importanceWeight: number;
  canSkip: boolean;
  canMergeWith: string[];
  estCostMinUsd: number;
  estCostMaxUsd: number;
  trayCountRequired: number;
  regionVariant: "phnom_penh" | "province" | "both";
};

export const CEREMONY_META: Record<string, CeremonyMeta> = {
  engagement: {
    importanceWeight: 9,
    canSkip: false,
    canMergeWith: [],
    estCostMinUsd: 800,
    estCostMaxUsd: 2500,
    trayCountRequired: 5,
    regionVariant: "both",
  },
  day1_evening: {
    importanceWeight: 7,
    canSkip: true,
    canMergeWith: ["monk_blessing"],
    estCostMinUsd: 300,
    estCostMaxUsd: 800,
    trayCountRequired: 0,
    regionVariant: "province",
  },
  hae_chumnoun: {
    importanceWeight: 10,
    canSkip: false,
    canMergeWith: [],
    estCostMinUsd: 500,
    estCostMaxUsd: 1500,
    trayCountRequired: 7,
    regionVariant: "both",
  },
  sun_salutation: {
    importanceWeight: 8,
    canSkip: false,
    canMergeWith: ["hair_cutting"],
    estCostMinUsd: 200,
    estCostMaxUsd: 600,
    trayCountRequired: 0,
    regionVariant: "both",
  },
  hair_cutting: {
    importanceWeight: 8,
    canSkip: false,
    canMergeWith: ["sun_salutation"],
    estCostMinUsd: 150,
    estCostMaxUsd: 400,
    trayCountRequired: 0,
    regionVariant: "both",
  },
  monk_blessing: {
    importanceWeight: 9,
    canSkip: false,
    canMergeWith: ["day1_evening", "day3_closing"],
    estCostMinUsd: 400,
    estCostMaxUsd: 1200,
    trayCountRequired: 0,
    regionVariant: "both",
  },
  candle_circling: {
    importanceWeight: 10,
    canSkip: false,
    canMergeWith: [],
    estCostMinUsd: 300,
    estCostMaxUsd: 800,
    trayCountRequired: 1,
    regionVariant: "both",
  },
  blessing_water: {
    importanceWeight: 9,
    canSkip: false,
    canMergeWith: [],
    estCostMinUsd: 200,
    estCostMaxUsd: 500,
    trayCountRequired: 0,
    regionVariant: "both",
  },
  reception: {
    importanceWeight: 10,
    canSkip: false,
    canMergeWith: [],
    estCostMinUsd: 3000,
    estCostMaxUsd: 15000,
    trayCountRequired: 0,
    regionVariant: "both",
  },
  day3_closing: {
    importanceWeight: 6,
    canSkip: true,
    canMergeWith: ["monk_blessing"],
    estCostMinUsd: 300,
    estCostMaxUsd: 900,
    trayCountRequired: 0,
    regionVariant: "province",
  },
  house_warming: {
    importanceWeight: 5,
    canSkip: true,
    canMergeWith: [],
    estCostMinUsd: 400,
    estCostMaxUsd: 1200,
    trayCountRequired: 0,
    regionVariant: "both",
  },
  baby_ceremony: {
    importanceWeight: 8,
    canSkip: false,
    canMergeWith: [],
    estCostMinUsd: 500,
    estCostMaxUsd: 2000,
    trayCountRequired: 0,
    regionVariant: "both",
  },
};

export function trayCountForGuests(guestCount: number): number {
  return Math.max(1, Math.ceil(guestCount / 25));
}

export function estimateCeremonyCost(
  ceremonyId: string,
  guestCount: number,
  region: string,
): number {
  const meta = CEREMONY_META[ceremonyId];
  if (!meta) return 500;
  const mid = (meta.estCostMinUsd + meta.estCostMaxUsd) / 2;
  const guestFactor = 1 + Math.min(guestCount, 500) / 500;
  const regionFactor = region === "phnom_penh" ? 1.2 : 1;
  return Math.round(mid * guestFactor * regionFactor);
}
