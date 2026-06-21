import { getLunarMonthGrid } from "./khmerLunar.js";
import { getPlannerTemplate } from "./plannerTemplates.js";
import { WEDDING_EXPENSE_TEMPLATE } from "../../../packages/shared/src/data/budgetTemplates.js";

export function fallbackBudgetPredict(
  guestCount: number,
  province: string,
  eventType: string,
) {
  const templateTotal = WEDDING_EXPENSE_TEMPLATE.reduce((s, i) => s + i.estimated, 0);
  const scale = guestCount / 200;
  const factor = province.toLowerCase().includes("phnom") ? 1.1 : 0.85;
  const eventFactor = eventType === "WEDDING" || eventType === "ENGAGEMENT" ? 1 : 0.6;
  const total = Math.round(templateTotal * scale * factor * eventFactor);

  const food = Math.round(total * 0.38);
  const venue = Math.round(total * 0.18);
  const music = Math.round(total * 0.06);
  const flowers = Math.round(total * 0.04);
  const photography = Math.round(total * 0.08);
  const dress = Math.round(total * 0.1);
  const transport = Math.round(total * 0.04);
  const decoration = Math.round(total * 0.08);
  const invitations = Math.round(total * 0.02);
  const sum =
    food + venue + music + flowers + photography + dress + transport + decoration + invitations;

  return {
    food,
    venue,
    music,
    flowers,
    photography,
    dress,
    transport,
    decoration,
    invitations,
    total: sum,
    currency: "USD",
    notesKh: "ប៉ាន់តម្ល/value ពីទីផ្សារកម្ពុជា (offline — បន្ថែម GEMINI_API_KEY សម្រាប់ AI)",
    notesEn: "Estimated from Cambodia market templates (offline — add GEMINI_API_KEY for AI)",
  };
}

export function fallbackTasks(eventType: string) {
  const tpl = getPlannerTemplate(eventType as import("@prisma/client").EventType);
  return tpl.tasks.map((t, i) => ({
    title: t.title,
    titleKh: t.titleKh,
    dueWeeksBefore: Math.max(1, 12 - i),
    priority: t.priority,
  }));
}

export function fallbackSpeech(
  role: string,
  eventName: string,
  eventDate: string,
  language: "kh" | "en",
) {
  if (language === "kh") {
    return `សូមគោរពភ្ញៀវកិត្តិយសទាំងអស់គ្នា។

ថ្ងៃនេះ ${eventDate} យើងខ្ញុំជាអ្នក${role === "parent" ? "ឪពុកម្តាយ" : role} មានកិត្តិយសយ៉ាងខ្លាំងក្នុងការស្វាគមន៍អ្នកទាំងអស់គ្នាមកចូលរួមពិធី ${eventName}។ ពិធីខ្មែររបស់យើងមិនមែនគ្រាន់តែជាការប្រារព្ធទេ តែជាការស្វាគមន៍គ្រួសារទាំងពីរ និងការបន្តជំនឿនពីជំនាន់មួយទៅជំនាន់មួយ។

សូមអរគុណចំពោះការចូលរួម និងសូមជូនពរសុខភាពល្អ សេចក្តីសុខ និងសេចក្តីរុងរឿងដល់គ្រួសារទាំងអស់។`;
  }
  return `Dear honored guests,

On this special day, ${eventDate}, as ${role} of ${eventName}, it is our great honor to welcome you to this Khmer celebration. Our traditions unite two families and carry blessings forward to the next generation.

Thank you for being here. We wish you health, happiness, and prosperity.`;
}

export function fallbackInvitation(
  eventName: string,
  date: string,
  location: string,
  hostNames: string,
) {
  return {
    textKh: `សេចក្តីអញ្ជើញ

${hostNames} មានកិត្តិយសគោរពអញ្ជើញលោកអ្នកឧត្តម អ្នកឧត្តម លោក លោកស្រី អ្នកនាង អ្នកប្រុស និងភ្ញៀវកិត្តិយសទាំងអស់គ្នា មកចូលរួមពិធី ${eventName} នៅថ្ងៃ ${date} នៅ ${location}។

សូមអញ្ជើញអ្នកមកចូលរួមដោយក្តីសប្បាយរីករាយ ដើម្បីជូនពរពរពេញទាំងពីរគ្រួសារ។`,
    textEn: `You are cordially invited

${hostNames} request the honor of your presence at ${eventName} on ${date} at ${location}.

We warmly welcome you to celebrate with both families.`,
  };
}

export function fallbackLuckyDays(year: number, month: number, eventType: string) {
  const days = getLunarMonthGrid(year, month)
    .filter((d) => d.isAuspicious)
    .slice(0, 5);
  return days.map((d, i) => ({
    date: d.date,
    dayKh: `ថ្ងៃទី ${d.lunar.moonDay} ខែចន្ទ`,
    reasonKh: d.isSil ? "ថ្ងៃសីល" : "ថ្ងៃឆ្អើយតាមប្រពៃណីខ្មែរ",
    reasonEn: `Auspicious lunar day for ${eventType.toLowerCase()}`,
    score: 10 - i,
  }));
}
