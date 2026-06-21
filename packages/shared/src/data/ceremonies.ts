import type { VendorCategory, CeremonyConfig } from "../types.js";

export type CeremonyPhase = "engagement" | "day1" | "day2" | "day3" | "post" | "baby";

export type CeremonyStep = {
  order: number;
  titleKm: string;
  titleEn: string;
};

export type CeremonyChecklistItem = {
  id: string;
  labelKm: string;
  labelEn: string;
  vendorCategory?: VendorCategory;
};

export type CeremonyTemplate = {
  id: string;
  nameKm: string;
  nameEn: string;
  phase: CeremonyPhase;
  day?: number;
  time?: "morning" | "afternoon" | "evening";
  durationDays?: number;
  location?: "bride_house" | "groom_house" | "venue" | "temple";
  defaultStartTime?: string;
  defaultDurationMin?: number;
  steps: CeremonyStep[];
  checklist: CeremonyChecklistItem[];
  sortOrder: number;
};

export type CeremonyPlan = {
  id: string;
  nameKm: string;
  nameEn: string;
  descriptionKm: string;
  descriptionEn: string;
  ceremonyIds: string[];
  eventTypes: Array<"WEDDING" | "ENGAGEMENT" | "BIRTHDAY">;
};

/** Khmer wedding & related ceremony templates (from traditional spec). */
export const CEREMONY_TEMPLATES: CeremonyTemplate[] = [
  {
    id: "engagement",
    nameKm: "ភ្ជាប់ពាក្យ",
    nameEn: "Engagement",
    phase: "engagement",
    durationDays: 1,
    location: "bride_house",
    time: "morning",
    defaultStartTime: "08:00",
    defaultDurationMin: 180,
    sortOrder: 10,
    steps: [
      { order: 1, titleKm: "រៀបចំក្រុមកាដូ (ភ្ជាប់ពាក្យ)", titleEn: "Prepare gift trays" },
      { order: 2, titleKm: "ដង្ហែក្រុមកាដូទៅផ្ទះក្រមុំ", titleEn: "Gift procession to bride's house" },
      { order: 3, titleKm: "មេមាន់និយាយការភ្ជាប់ពាក្យ", titleEn: "Matchmaker speech & word-binding" },
      { order: 4, titleKm: "ប្តូរចិញ្ចៀន/កាដូភ្ជាប់ពាក្យ", titleEn: "Ring & gift exchange" },
      { order: 5, titleKm: "កំណត់ខែ-ឆ្នាំ ថ្ងៃរៀបការជាផ្លូវការ", titleEn: "Set official wedding date" },
      { order: 6, titleKm: "ពិសារភោជនាអាហារថ្ងៃត្រង់", titleEn: "Family lunch together" },
    ],
    checklist: [
      { id: "gift_trays", labelKm: "ពានកាដូ (ផ្លែឈើ, នំ, ស្រា, ស្រោម)", labelEn: "Gift trays (fruit, cake, wine, envelopes)", vendorCategory: "DECORATION" },
      { id: "engagement_rings", labelKm: "ចិញ្ចៀនភ្ជាប់ពាក្យ", labelEn: "Engagement rings", vendorCategory: "OTHER" },
      { id: "traditional_outfit_eng", labelKm: "សំលៀកបំពាក់ប្រពៃណី", labelEn: "Traditional outfits", vendorCategory: "DRESS" },
      { id: "auspicious_date", labelKm: "ថ្ងៃសមរម្យ (ចន្ទខ្មែរ)", labelEn: "Auspicious date (lunar calendar)", vendorCategory: "OTHER" },
      { id: "matchmaker", labelKm: "មេមាន់ (ប្រូកា)", labelEn: "Matchmaker / negotiator", vendorCategory: "MC" },
    ],
  },
  {
    id: "day1_evening",
    nameKm: "ល្ងាចសែនព្រះភូមិ / សូត្រមន្ត",
    nameEn: "Day 1 — Village blessing & monk chanting",
    phase: "day1",
    day: 1,
    time: "evening",
    location: "bride_house",
    defaultStartTime: "18:00",
    defaultDurationMin: 120,
    sortOrder: 20,
    steps: [
      { order: 1, titleKm: "សែនព្រះភូមិ", titleEn: "Village spirit offering" },
      { order: 2, titleKm: "ព្រះសង្ឃសូត្រមន្ត (5-9 អង្គ)", titleEn: "Monk chanting (5-9 monks)" },
      { order: 3, titleKm: "ប្រគេនអាហារដល់ព្រះសង្ឃ", titleEn: "Offer food to monks" },
      { order: 4, titleKm: "តុបតែងសិចសិនថ្ងៃបន្ទាប់", titleEn: "Prepare for next day's ceremony" },
    ],
    checklist: [
      { id: "monk_booking", labelKm: "កិច្ចសន្យាជាមួយវត្ត/ព្រះសង្ឃ", labelEn: "Book monks / temple", vendorCategory: "OTHER" },
      { id: "sien_phum_items", labelKm: "សម្ភារសែនព្រះភូមិ", labelEn: "Village offering items", vendorCategory: "OTHER" },
      { id: "guest_seating_day1", labelKm: "កៅអី/តុភ្ញៀវ", labelEn: "Chairs & tables", vendorCategory: "VENUE" },
      { id: "sound_system", labelKm: "ឧបករណ៍សំឡេង", labelEn: "Sound system", vendorCategory: "OTHER" },
    ],
  },
  {
    id: "hae_chumnoun",
    nameKm: "ហែជំនូន",
    nameEn: "Groom's procession (Hae Chumnoun)",
    phase: "day2",
    day: 2,
    time: "morning",
    location: "bride_house",
    defaultStartTime: "06:30",
    defaultDurationMin: 90,
    sortOrder: 30,
    steps: [
      { order: 1, titleKm: "ដង្ហែក្បួនពីផ្ទះកំលោះ", titleEn: "Procession from groom's house" },
      { order: 2, titleKm: "ភ្លេងពិធីការដឹកនាំ", titleEn: "Ceremonial music leads" },
      { order: 3, titleKm: "អ្នកកាន់ពាន (ផ្លែឈើ, ស្លា, ស្រា)", titleEn: "Tray bearers with offerings" },
      { order: 4, titleKm: "ល្បែងសុំចូលច្រកទ្វារ", titleEn: "Gate game at bride's door" },
    ],
    checklist: [
      { id: "gift_trays_7_or_9", labelKm: "ពានហែ ៧ ឬ ៩ ពាន", labelEn: "7 or 9 ceremonial trays", vendorCategory: "DECORATION" },
      { id: "tray_bearers", labelKm: "អ្នកកាន់ពាន", labelEn: "Tray bearers", vendorCategory: "DECORATION" },
      { id: "ceremonial_band", labelKm: "ភ្លេងពិធីការ/ស្គរ", labelEn: "Ceremonial band / drums", vendorCategory: "MUSIC" },
      { id: "procession_transport", labelKm: "រថយន្ត/ក្រុមដង្ហែ", labelEn: "Procession vehicles", vendorCategory: "TRANSPORT" },
    ],
  },
  {
    id: "sun_salutation",
    nameKm: "សំពះព្រះអាទិត្យ / ជូនពរ",
    nameEn: "Sun salutation & blessings",
    phase: "day2",
    day: 2,
    time: "morning",
    defaultStartTime: "08:30",
    defaultDurationMin: 30,
    sortOrder: 40,
    steps: [
      { order: 1, titleKm: "គូកំលោះ-ក្រមុំសំពះព្រះអាទិត្យ", titleEn: "Couple salute the sun together" },
      { order: 2, titleKm: "សុំពរជ័យពីឪពុកម្តាយ", titleEn: "Receive blessings from parents" },
    ],
    checklist: [
      { id: "morning_outfits", labelKm: "សំលៀកពេលព្រឹក", labelEn: "Morning ceremony outfits", vendorCategory: "DRESS" },
    ],
  },
  {
    id: "hair_cutting",
    nameKm: "ពិធីកាត់សក់",
    nameEn: "Hair cutting ceremony",
    phase: "day2",
    day: 2,
    time: "morning",
    defaultStartTime: "09:30",
    defaultDurationMin: 45,
    sortOrder: 50,
    steps: [
      { order: 1, titleKm: "មេមាន់ធ្វើកាយវិការកាត់សក់", titleEn: "Symbolic haircut by matchmaker" },
      { order: 2, titleKm: "ច្រៀងបទ «កាត់សក់»", titleEn: "Sing traditional haircut songs" },
      { order: 3, titleKm: "ប្រដាប់ប្រដា (ខាន់ស្លា, កន្ត្រៃ)", titleEn: "Ritual scissors & comb" },
    ],
    checklist: [
      { id: "hair_ritual_items", labelKm: "សម្ភារពិធីកាត់សក់", labelEn: "Hair ceremony props", vendorCategory: "DECORATION" },
      { id: "matchmaker_hair", labelKm: "មេមាន់ពិធី", labelEn: "Ceremony matchmaker", vendorCategory: "MC" },
    ],
  },
  {
    id: "monk_blessing",
    nameKm: "ពិធីសូត្រមន្តពរជ័យ",
    nameEn: "Monk blessing (Buong Suong)",
    phase: "day2",
    day: 2,
    time: "morning",
    defaultStartTime: "10:30",
    defaultDurationMin: 60,
    sortOrder: 60,
    steps: [
      { order: 1, titleKm: "ព្រះសង្ឃសូត្រមន្ត", titleEn: "Monks chant blessings" },
      { order: 2, titleKm: "ចងខ្សែដៃ (សុីរីសួស្តី)", titleEn: "Sacred thread ceremony" },
      { order: 3, titleKm: "ប្រគេនអាហារព្រះ", titleEn: "Offer food to monks" },
    ],
    checklist: [
      { id: "monk_booking_day2", labelKm: "ព្រះសង្ឃថ្ងៃទី២", labelEn: "Monks for day 2", vendorCategory: "OTHER" },
      { id: "monk_offerings", labelKm: "សម្ភារបង្វិលព្រះ", labelEn: "Monk offerings", vendorCategory: "OTHER" },
    ],
  },
  {
    id: "candle_circling",
    nameKm: "ពិធីបង្វិលពពិល",
    nameEn: "Candle circling (Bay Chrok Pram Both)",
    phase: "day2",
    day: 2,
    time: "morning",
    defaultStartTime: "11:30",
    defaultDurationMin: 45,
    sortOrder: 70,
    steps: [
      { order: 1, titleKm: "ភ្ញៀវកិត្តិយស ៧-៩ គូ អង្គុយរង្វង់", titleEn: "7-9 honored couples sit in circle" },
      { order: 2, titleKm: "បង្វិលពាន/ពពិលជុំវិញគូ", titleEn: "Pass candle tray around couple" },
      { order: 3, titleKm: "ច្រៀងបទ «បទពពិល»", titleEn: "Sing candle ceremony songs" },
    ],
    checklist: [
      { id: "candle_tray", labelKm: "ពាន/ពពិល (ចង្កៀង)", labelEn: "Candle tray with candles", vendorCategory: "DECORATION" },
      { id: "honored_guest_pairs", labelKm: "បញ្ជីភ្ញៀវកិត្តិយស ៧-៩ គូ", labelEn: "List 7-9 honored guest pairs", vendorCategory: "OTHER" },
    ],
  },
  {
    id: "blessing_water",
    nameKm: "ពិធីបាចទឹកមន្តអោយពរ",
    nameEn: "Blessing water ceremony",
    phase: "day2",
    day: 2,
    time: "morning",
    defaultStartTime: "12:30",
    defaultDurationMin: 30,
    sortOrder: 80,
    steps: [
      { order: 1, titleKm: "ឪពុកម្តាយ/សាច់ញាតិចាស់ៗ បាចទឹកអោយពរ", titleEn: "Elders sprinkle blessing water" },
      { order: 2, titleKm: "ទទួលពរពីគ្រួសារទាំងពីរភាគ", titleEn: "Receive blessings from both families" },
    ],
    checklist: [
      { id: "blessing_water_items", labelKm: "ធុងទឹកមន្ត & ផ្កា", labelEn: "Blessing water vessels & flowers", vendorCategory: "FLOWERS" },
    ],
  },
  {
    id: "reception",
    nameKm: "ពិធីជប់លៀង",
    nameEn: "Wedding reception",
    phase: "day2",
    day: 2,
    time: "evening",
    location: "venue",
    defaultStartTime: "17:00",
    defaultDurationMin: 240,
    sortOrder: 90,
    steps: [
      { order: 1, titleKm: "ភ្ញៀវចុះឈ្មោះ / ដាក់អង្ប៉ាវ", titleEn: "Guest check-in & Ang Pav" },
      { order: 2, titleKm: "ដើរចូលគូកំលោះក្រមុំ", titleEn: "Grand entrance" },
      { order: 3, titleKm: "តបអំណរគុណ / សុន្ទរកថា", titleEn: "Thank-you speeches" },
      { order: 4, titleKm: "កាត់នំ Wedding Cake", titleEn: "Cake cutting" },
      { order: 5, titleKm: "ផឹកស្រាជូនពរ", titleEn: "Champagne toast" },
      { order: 6, titleKm: "គោរពឪពុកម្តាយ (Tea ceremony)", titleEn: "Parents tea ceremony (optional)" },
      { order: 7, titleKm: "របាំជប់លៀង / តន្ត្រី", titleEn: "Reception dance & music" },
      { order: 8, titleKm: "ថតរូបជាមួយភ្ញៀវ", titleEn: "Photos with guests" },
    ],
    checklist: [
      { id: "guest_list", labelKm: "បញ្ជីភ្ញៀវ", labelEn: "Guest list", vendorCategory: "OTHER" },
      { id: "seating_chart", labelKm: "រៀបតុ (Seating chart)", labelEn: "Seating chart", vendorCategory: "OTHER" },
      { id: "catering_menu", labelKm: "Catering menu", labelEn: "Catering menu", vendorCategory: "CATERING" },
      { id: "wedding_cake", labelKm: "នំ Wedding cake", labelEn: "Wedding cake", vendorCategory: "CATERING" },
      { id: "mc_program", labelKm: "MC / Program flow", labelEn: "MC & program flow", vendorCategory: "MC" },
      { id: "music_dj", labelKm: "តន្ត្រី / DJ / Live band", labelEn: "Music / DJ / live band", vendorCategory: "MUSIC" },
      { id: "stage_decoration", labelKm: "តុបតែងឆាក", labelEn: "Stage decoration", vendorCategory: "DECORATION" },
      { id: "photographer", labelKm: "ថតរូប & Video", labelEn: "Photographer & video", vendorCategory: "PHOTOGRAPHY" },
    ],
  },
  {
    id: "day3_closing",
    nameKm: "ថ្ងៃទី៣ — ពិធីបញ្ចប់",
    nameEn: "Day 3 — Closing ceremony",
    phase: "day3",
    day: 3,
    time: "morning",
    location: "bride_house",
    defaultStartTime: "07:00",
    defaultDurationMin: 90,
    sortOrder: 100,
    steps: [
      { order: 1, titleKm: "ប្រគេនអាហារព្រឹកដល់ព្រះសង្ឃ", titleEn: "Morning alms to monks" },
      { order: 2, titleKm: "ពិធីជូនពរចុងក្រោយ", titleEn: "Final family blessings" },
      { order: 3, titleKm: "គូចេញរស់នៅផ្ទះថ្មី", titleEn: "Couple depart to new home" },
    ],
    checklist: [
      { id: "day3_monks", labelKm: "ព្រះសង្ឃព្រឹក", labelEn: "Morning monks", vendorCategory: "OTHER" },
      { id: "breakfast_catering", labelKm: "អាហារព្រឹក", labelEn: "Breakfast catering", vendorCategory: "CATERING" },
    ],
  },
  {
    id: "house_warming",
    nameKm: "ពិធីខួប/ផ្ទះថ្មី",
    nameEn: "House warming",
    phase: "post",
    durationDays: 1,
    time: "morning",
    defaultStartTime: "08:00",
    defaultDurationMin: 120,
    sortOrder: 110,
    steps: [
      { order: 1, titleKm: "សែនព្រះភូមិផ្ទះថ្មី", titleEn: "Bless new home" },
      { order: 2, titleKm: "អញ្ជើញភ្ញៀវមកជប់លៀង", titleEn: "Invite guests to celebration" },
    ],
    checklist: [
      { id: "house_decoration", labelKm: "តុបតែងផ្ទះ", labelEn: "Home decoration", vendorCategory: "DECORATION" },
      { id: "house_catering", labelKm: "អាហារ & ភេសជ្ជៈ", labelEn: "Food & drinks", vendorCategory: "CATERING" },
    ],
  },
  {
    id: "baby_ceremony",
    nameKm: "ពិធីកោកជី / ភ្ជួនទឹក",
    nameEn: "Baby hair-shaving & water ceremony",
    phase: "baby",
    durationDays: 1,
    time: "morning",
    location: "bride_house",
    defaultStartTime: "07:00",
    defaultDurationMin: 180,
    sortOrder: 120,
    steps: [
      { order: 1, titleKm: "រៀបចំសម្ភារពិធី (ធុងទឹក, ផ្កា, គ្រឿងបរិដ្ឋាន)", titleEn: "Prepare ceremony items (water, flowers, offerings)" },
      { order: 2, titleKm: "អញ្ជើញព្រះសង្ឃ", titleEn: "Invite monks" },
      { order: 3, titleKm: "ពិធីកោកក្បាល / ភ្ជួនទឹកអោយពរ", titleEn: "Hair shaving & water blessing" },
      { order: 4, titleKm: "ព្រះសង្ឃសូត្រមន្តពរជ័យ", titleEn: "Monk chanting blessing" },
      { order: 5, titleKm: "ប្រគេនអាហារព្រះ & ភ្ញៀវ", titleEn: "Offer food to monks & guests" },
      { order: 6, titleKm: "ថតរូបគ្រួសារ", titleEn: "Family photos" },
    ],
    checklist: [
      { id: "baby_monks", labelKm: "ព្រះសង្ឃ / វត្ត", labelEn: "Monks / temple booking", vendorCategory: "OTHER" },
      { id: "shaving_items", labelKm: "សម្ភារកោកជី & ធុងទឹក", labelEn: "Shaving & blessing water items", vendorCategory: "DECORATION" },
      { id: "baby_outfit", labelKm: "សំលៀកទារក", labelEn: "Baby outfit", vendorCategory: "DRESS" },
      { id: "baby_catering", labelKm: "អាហារភ្ញៀវ", labelEn: "Guest catering", vendorCategory: "CATERING" },
      { id: "baby_photographer", labelKm: "ថតរូប", labelEn: "Photographer", vendorCategory: "PHOTOGRAPHY" },
      { id: "auspicious_baby_date", labelKm: "ថ្ងៃល្អ (ចន្ទខ្មែរ)", labelEn: "Auspicious date (lunar)", vendorCategory: "OTHER" },
    ],
  },
];

export const CEREMONY_PLANS: CeremonyPlan[] = [
  {
    id: "full_traditional",
    nameKm: "ពិធីការពេញលេញ ៣ ថ្ងៃ",
    nameEn: "Full traditional wedding (3 days)",
    descriptionKm: "ភ្ជាប់ពាក្យ + ថ្ងៃទី១-៣ តាមប្រពៃណីពេញលេញ",
    descriptionEn: "Engagement + all 3 wedding days per Khmer tradition",
    ceremonyIds: [
      "engagement", "day1_evening", "hae_chumnoun", "sun_salutation",
      "hair_cutting", "monk_blessing", "candle_circling", "blessing_water",
      "reception", "day3_closing",
    ],
    eventTypes: ["WEDDING"],
  },
  {
    id: "modern_simplified",
    nameKm: "ពិធីការបង្រួម ១-២ ថ្ងៃ",
    nameEn: "Modern / simplified wedding",
    descriptionKm: "ហែជំនូន + ពិធីសំខាន់ + ជប់លៀង (គ្មានថ្ងៃទី១/៣)",
    descriptionEn: "Procession + key rituals + reception (skip day 1 & 3)",
    ceremonyIds: [
      "hae_chumnoun", "hair_cutting", "monk_blessing",
      "candle_circling", "blessing_water", "reception",
    ],
    eventTypes: ["WEDDING"],
  },
  {
    id: "engagement_only",
    nameKm: "ភ្ជាប់ពាក្យតែប៉ុណ្ណោះ",
    nameEn: "Engagement only",
    descriptionKm: "ពិធីភ្ជាប់ពាក្យ ១ ថ្ងៃ",
    descriptionEn: "One-day engagement ceremony",
    ceremonyIds: ["engagement"],
    eventTypes: ["WEDDING", "ENGAGEMENT"],
  },
  {
    id: "reception_only",
    nameKm: "ជប់លៀងតែប៉ុណ្ណោះ",
    nameEn: "Reception only",
    descriptionKm: "ពិធីជប់លៀងល្ងាច (ទំនើប)",
    descriptionEn: "Evening reception / banquet only",
    ceremonyIds: ["reception"],
    eventTypes: ["WEDDING"],
  },
  {
    id: "post_wedding",
    nameKm: "ផ្ទះថ្មី (ក្រោយការ)",
    nameEn: "House warming (post-wedding)",
    descriptionKm: "ពិធីខួបផ្ទះថ្មី",
    descriptionEn: "House warming after wedding",
    ceremonyIds: ["house_warming"],
    eventTypes: ["WEDDING"],
  },
  {
    id: "baby_full",
    nameKm: "ពិធីកោកជី / ភ្ជួនទឹក",
    nameEn: "Baby ceremony (full)",
    descriptionKm: "ពិធីបុណ្យកំណើតខ្មែរប្រពៃណី ១ ថ្ងៃ",
    descriptionEn: "Traditional Khmer baby blessing — 1 day",
    ceremonyIds: ["baby_ceremony"],
    eventTypes: ["BIRTHDAY"],
  },
];

export type { CeremonyConfig };

export type BuiltPlannerOutput = {
  tasks: Array<{ title: string; titleKh: string; priority: "HIGH" | "MEDIUM" | "LOW"; ceremonyId: string; vendorCategory?: VendorCategory }>;
  timeline: Array<{ title: string; titleKh: string; startTime: string; durationMin: number; ceremonyId: string }>;
};

export function getCeremonyById(id: string): CeremonyTemplate | undefined {
  return CEREMONY_TEMPLATES.find((c) => c.id === id);
}

export function getCeremonyPlanById(id: string): CeremonyPlan | undefined {
  return CEREMONY_PLANS.find((p) => p.id === id);
}

export function getCeremoniesForEventType(eventType: string): CeremonyTemplate[] {
  if (eventType === "ENGAGEMENT") {
    return CEREMONY_TEMPLATES.filter((c) => c.id === "engagement" || c.phase === "engagement");
  }
  if (eventType === "WEDDING") return CEREMONY_TEMPLATES;
  if (eventType === "BIRTHDAY") {
    return CEREMONY_TEMPLATES.filter((c) => c.phase === "baby" || c.id === "reception");
  }
  if (eventType === "BODA") {
    return CEREMONY_TEMPLATES.filter((c) =>
      ["monk_blessing", "day1_evening", "reception"].includes(c.id),
    );
  }
  return CEREMONY_TEMPLATES.filter((c) => ["reception", "house_warming"].includes(c.id));
}

export function buildPlannerFromCeremonies(
  selectedIds: string[],
  options?: Pick<CeremonyConfig, "ceremonyOrder" | "stepOrder">,
): BuiltPlannerOutput {
  const orderMap = new Map(
    (options?.ceremonyOrder?.length ? options.ceremonyOrder : selectedIds).map((id, i) => [id, i]),
  );
  const ceremonies = selectedIds
    .map(getCeremonyById)
    .filter((c): c is CeremonyTemplate => !!c)
    .sort((a, b) => (orderMap.get(a.id) ?? a.sortOrder) - (orderMap.get(b.id) ?? b.sortOrder));

  const taskSeen = new Set<string>();
  const tasks: BuiltPlannerOutput["tasks"] = [];

  for (const ceremony of ceremonies) {
    for (const item of ceremony.checklist) {
      if (taskSeen.has(item.id)) continue;
      taskSeen.add(item.id);
      tasks.push({
        title: `[${ceremony.nameEn}] ${item.labelEn}`,
        titleKh: `[${ceremony.nameKm}] ${item.labelKm}`,
        priority: item.vendorCategory === "CATERING" || item.vendorCategory === "MC" ? "HIGH" : "MEDIUM",
        ceremonyId: ceremony.id,
        vendorCategory: item.vendorCategory,
      });
    }
  }

  const timeline: BuiltPlannerOutput["timeline"] = [];

  for (const ceremony of ceremonies) {
    const baseTime = ceremony.defaultStartTime ?? "09:00";
    const customStepOrder = options?.stepOrder?.[ceremony.id];
    const steps = [...ceremony.steps].sort((a, b) => {
      if (!customStepOrder?.length) return a.order - b.order;
      const ai = customStepOrder.indexOf(a.order);
      const bi = customStepOrder.indexOf(b.order);
      return (ai === -1 ? a.order : ai) - (bi === -1 ? b.order : bi);
    });
    const stepDuration = steps.length
      ? Math.floor((ceremony.defaultDurationMin ?? 60) / steps.length)
      : 30;

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      const [h, m] = baseTime.split(":").map(Number);
      const offsetMin = i * stepDuration;
      const totalMin = h * 60 + m + offsetMin;
      const startH = Math.floor(totalMin / 60) % 24;
      const startM = totalMin % 60;
      const startTime = `${String(startH).padStart(2, "0")}:${String(startM).padStart(2, "0")}`;

      timeline.push({
        title: step.titleEn,
        titleKh: step.titleKm,
        startTime,
        durationMin: stepDuration,
        ceremonyId: ceremony.id,
      });
    }
  }

  return { tasks, timeline };
}

export const PHASE_LABELS: Record<CeremonyPhase, { km: string; en: string }> = {
  engagement: { km: "ភ្ជាប់ពាក្យ", en: "Engagement" },
  day1: { km: "ថ្ងៃទី១", en: "Day 1" },
  day2: { km: "ថ្ងៃទី២", en: "Day 2" },
  day3: { km: "ថ្ងៃទី៣", en: "Day 3" },
  post: { km: "ក្រោយការ", en: "Post-wedding" },
  baby: { km: "ពិធីទារក", en: "Baby ceremony" },
};
