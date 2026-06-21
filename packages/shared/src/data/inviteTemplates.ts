import type { InviteConfig, InviteScheduleItem } from "../types.js";
import {
  INVITE_CEREMONY_TYPES,
  ceremonyTypeForEvent,
} from "./inviteCeremonyTypes.js";

export const INVITE_PLACEHOLDERS = [
  { key: "{{salutation}}", km: "ចំណងជើង", en: "Salutation" },
  { key: "{{groomParents}}", km: "ឳពុកម្តាយកូនប្រុស", en: "Groom's parents" },
  { key: "{{brideParents}}", km: "ឳពុកម្តាយកូនស្រី", en: "Bride's parents" },
  { key: "{{hostNames}}", km: "ឈ្មោះម្ចាស់ផ្ទះ", en: "Host names" },
  { key: "{{groomName}}", km: "ឈ្មោះកូនប្រុស", en: "Groom name" },
  { key: "{{brideName}}", km: "ឈ្មោះកូនស្រី", en: "Bride name" },
  { key: "{{ceremonyType}}", km: "ប្រភេទពិធី", en: "Ceremony type" },
  { key: "{{eventName}}", km: "ឈ្មោះពិធី", en: "Event name" },
  { key: "{{khmerDay}}", km: "ថ្ងៃចន្ទខ្មែរ", en: "Khmer lunar day" },
  { key: "{{date}}", km: "ថ្ងៃ (ខ្មែរ)", en: "Date (Khmer)" },
  { key: "{{dateEn}}", km: "ថ្ងៃ (English)", en: "Date (English)" },
  { key: "{{time}}", km: "ម៉ោង", en: "Time" },
  { key: "{{location}}", km: "ទីតាំង", en: "Location" },
  { key: "{{closing}}", km: "ពាក្យបិទ", en: "Closing" },
  { key: "{{contactPhone}}", km: "ទូរស័ព្ទ", en: "Contact phone" },
  { key: "{{dressCode}}", km: "Dress code", en: "Dress code" },
  { key: "{{hashtag}}", km: "Hashtag", en: "Hashtag" },
  { key: "{{inviteUrl}}", km: "Link RSVP", en: "RSVP link" },
] as const;

export const DEFAULT_CLOSING = {
  km: "សូមគោរពអញ្ជើញចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយស",
  en: "We respectfully invite you to attend as our honored guest",
};

export const DEFAULT_INVITE_MESSAGE = {
  km: `{{salutation}}

{{groomParents}}
{{brideParents}}
{{hostNames}}

សូមគោរពអញ្ជើញចូលរួម{{ceremonyType}} រវាង
{{groomName}} · {{brideName}}

{{khmerDay}}
📅 {{date}} ({{dateEn}}) · 🕐 {{time}}
📍 {{location}}

{{closing}}

📞 {{contactPhone}}
👔 {{dressCode}}
{{hashtag}}

RSVP: {{inviteUrl}}`,
  en: `{{salutation}}

{{hostNames}}

You are invited to our {{ceremonyType}}
{{groomName}} & {{brideName}}

{{khmerDay}}
📅 {{dateEn}} · 🕐 {{time}}
📍 {{location}}

{{closing}}

📞 {{contactPhone}}
👔 {{dressCode}}
{{hashtag}}

RSVP: {{inviteUrl}}`,
};

export type InviteTemplateVars = {
  salutation: string;
  groomParents: string;
  brideParents: string;
  hostNames: string;
  hostTitle: string;
  groomName: string;
  brideName: string;
  ceremonyType: string;
  ceremonyTypeEn: string;
  eventName: string;
  date: string;
  dateEn: string;
  time: string;
  timeEnd: string;
  location: string;
  khmerDay: string;
  closing: string;
  closingEn: string;
  contactPhone: string;
  dressCode: string;
  dressCodeEn: string;
  hashtag: string;
  inviteUrl: string;
  schedule: string;
};

function ceremonyLabels(config: InviteConfig | null | undefined, eventType?: string) {
  const id = config?.ceremonyTypeId ?? ceremonyTypeForEvent(eventType ?? "OTHER");
  const found = INVITE_CEREMONY_TYPES.find((c) => c.id === id);
  return {
    km: config?.ceremonyTypeKm ?? found?.km ?? "ពិធីការ",
    en: config?.ceremonyTypeEn ?? found?.en ?? "Ceremony",
  };
}

function formatSchedule(items: InviteScheduleItem[] | undefined, lang: "kh" | "en"): string {
  if (!items?.length) return "";
  return items
    .filter((i) => i.time && (i.labelKm || i.labelEn))
    .map((i) => `🕐 ${i.time} — ${lang === "kh" ? i.labelKm || i.labelEn : i.labelEn || i.labelKm}`)
    .join("\n");
}

export function buildInviteVars(
  event: {
    name: string;
    nameKh?: string | null;
    eventType?: string;
    date?: string | null;
    timeStart?: string | null;
    timeEnd?: string | null;
    location?: string | null;
    khmerDay?: string | null;
  },
  config: InviteConfig | null | undefined,
  inviteUrl?: string,
): InviteTemplateVars {
  const ceremony = ceremonyLabels(config, event.eventType);
  const dateObj = event.date ? new Date(event.date) : null;

  return {
    salutation: config?.salutationKm ?? "សេចក្តីគោរពអញ្ជើញ",
    groomParents: config?.groomParents ?? "",
    brideParents: config?.brideParents ?? "",
    hostNames: config?.hostNames ?? "",
    hostTitle: config?.hostTitle ?? "",
    groomName: config?.groomName ?? "",
    brideName: config?.brideName ?? "",
    ceremonyType: ceremony.km,
    ceremonyTypeEn: ceremony.en,
    eventName: event.nameKh || event.name,
    date: dateObj
      ? dateObj.toLocaleDateString("km-KH", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
      : "",
    dateEn: dateObj
      ? dateObj.toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
      : "",
    time: event.timeStart ?? "",
    timeEnd: event.timeEnd ?? "",
    location: event.location ?? "",
    khmerDay: event.khmerDay ? `🌙 ${event.khmerDay}` : "",
    closing: config?.closingKm ?? DEFAULT_CLOSING.km,
    closingEn: config?.closingEn ?? DEFAULT_CLOSING.en,
    contactPhone: config?.contactPhone ?? "",
    dressCode: config?.dressCode ?? "",
    dressCodeEn: config?.dressCodeEn ?? config?.dressCode ?? "",
    hashtag: config?.hashtag ? (config.hashtag.startsWith("#") ? config.hashtag : `#${config.hashtag}`) : "",
    inviteUrl: inviteUrl ?? "",
    schedule: formatSchedule(config?.schedule, "kh"),
  };
}

export function renderInvitationText(template: string, vars: InviteTemplateVars): string {
  let out = template;
  for (const [key, value] of Object.entries(vars)) {
    out = out.replaceAll(`{{${key}}}`, value ?? "");
  }
  return out
    .replace(/^[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function resolveInviteMessage(
  lang: "kh" | "en",
  config: InviteConfig | null | undefined,
  vars: InviteTemplateVars,
): string {
  const custom = lang === "kh" ? config?.customMessageKh : config?.customMessageEn;
  const template = custom?.trim() || (lang === "kh" ? DEFAULT_INVITE_MESSAGE.km : DEFAULT_INVITE_MESSAGE.en);
  let text = renderInvitationText(template, vars);

  if (config?.showSchedule !== false && config?.schedule?.length) {
    const sched = formatSchedule(config.schedule, lang);
    if (sched && !custom?.trim()) {
      text += `\n\n${lang === "kh" ? "កម្មវិធី" : "Schedule"}\n${sched}`;
    }
  }
  return text;
}

export type DigitalInviteView = {
  salutationKm: string;
  salutationEn: string;
  hostsBlock: string[];
  coupleLine: string | null;
  ceremonyLabel: string;
  bodyKm: string;
  bodyEn: string;
  schedule: InviteScheduleItem[];
  contactPhone?: string;
  dressCode?: string;
  hashtag?: string;
  mapUrl?: string;
  showQr: boolean;
  bilingual: boolean;
  couplePhotoUrl?: string;
  templateId: string;
  theme: string;
};

export function buildDigitalInviteView(
  event: {
    name: string;
    nameKh?: string | null;
    eventType?: string;
    date?: string | null;
    timeStart?: string | null;
    timeEnd?: string | null;
    location?: string | null;
    khmerDay?: string | null;
    coverImageUrl?: string | null;
    locationLat?: number | null;
    locationLng?: number | null;
  },
  config: InviteConfig | null | undefined,
  inviteUrl?: string,
): DigitalInviteView {
  const vars = buildInviteVars(event, config, inviteUrl);
  const hostsBlock: string[] = [];
  if (vars.hostTitle) hostsBlock.push(vars.hostTitle);
  if (vars.groomParents) hostsBlock.push(vars.groomParents);
  if (vars.brideParents) hostsBlock.push(vars.brideParents);
  if (vars.hostNames && !vars.groomParents && !vars.brideParents) hostsBlock.push(vars.hostNames);

  let coupleLine: string | null = null;
  if (vars.groomName && vars.brideName) coupleLine = `${vars.groomName} · ${vars.brideName}`;
  else if (vars.groomName || vars.brideName) coupleLine = vars.groomName || vars.brideName;

  const mapUrl =
    config?.mapUrl ??
    (event.locationLat != null && event.locationLng != null
      ? `https://www.google.com/maps?q=${event.locationLat},${event.locationLng}`
      : event.location
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.location)}`
        : undefined);

  return {
    salutationKm: config?.salutationKm ?? vars.salutation,
    salutationEn: config?.salutationEn ?? "You are cordially invited",
    hostsBlock,
    coupleLine,
    ceremonyLabel: vars.ceremonyType,
    bodyKm: resolveInviteMessage("kh", config, vars),
    bodyEn: resolveInviteMessage("en", config, vars),
    schedule: config?.schedule ?? [],
    contactPhone: config?.contactPhone,
    dressCode: config?.dressCode,
    hashtag: config?.hashtag,
    mapUrl,
    showQr: config?.showQr !== false,
    bilingual: config?.bilingual !== false,
    couplePhotoUrl: config?.couplePhotoUrl ?? event.coverImageUrl ?? undefined,
    templateId: config?.templateId ?? "gold",
    theme: config?.theme ?? "traditional",
  };
}

export function mapsLinkFromLocation(location: string, lat?: number | null, lng?: number | null): string | undefined {
  if (lat != null && lng != null) return `https://www.google.com/maps?q=${lat},${lng}`;
  if (location) return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
  return undefined;
}
