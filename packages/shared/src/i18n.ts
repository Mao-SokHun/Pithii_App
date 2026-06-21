import type { AppLanguage } from "./types";

export function pick(lang: AppLanguage, kh: string, en: string): string {
  return lang === "kh" ? kh : en;
}

export function t(lang: AppLanguage, key: keyof typeof messages): string {
  return messages[key][lang];
}

const messages = {
  appName: { kh: "ពិធី", en: "Pithii" },
  tagline: {
    kh: "រៀបចំពិធីការរបស់អ្នក ងាយស្រួល ស្អាត គ្រប់ជំហាន",
    en: "Plan your events easily, beautifully, step by step",
  },
  getStarted: { kh: "ចាប់ផ្តើមឥតគិតថ្លៃ", en: "Get started free" },
  login: { kh: "ចូល", en: "Log in" },
  register: { kh: "ចុះឈ្មោះ", en: "Register" },
  email: { kh: "អ៊ីមែល", en: "Email" },
  password: { kh: "ពាក្យសម្ងាត់", en: "Password" },
  name: { kh: "ឈ្មោះ", en: "Name" },
  nameKh: { kh: "ឈ្មោះ (ខ្មែរ)", en: "Name (Khmer)" },
  phone: { kh: "លេខទូរស័ព្ទ", en: "Phone" },
  myEvents: { kh: "ពិធីការរបស់ខ្ញុំ", en: "My events" },
  createEvent: { kh: "បង្កើតពិធី", en: "Create event" },
  noEvents: {
    kh: "មិនទាន់មានពិធីទេ — បង្កើតពិធីដំបូងរបស់អ្នក",
    en: "No events yet — create your first event",
  },
  logout: { kh: "ចាកចេញ", en: "Log out" },
  authError: { kh: "មានបញ្ហា — សូមព្យាយាមម្តងទៀត", en: "Something went wrong — try again" },
  apiOffline: {
    kh: "មិនអាចភ្ជាប់ server — សូម run: npx pnpm dev:backend",
    en: "Cannot reach server — run: npx pnpm dev:backend",
  },
  eventName: { kh: "ឈ្មោះពិធី", en: "Event name" },
  eventType: { kh: "ប្រភេទពិធី", en: "Event type" },
  eventDate: { kh: "កាលបរិច្ឆេទ", en: "Date" },
  location: { kh: "ទីតាំង", en: "Location" },
  save: { kh: "រក្សាទុក", en: "Save" },
  cancel: { kh: "បោះបង់", en: "Cancel" },
  guests: { kh: "ភ្ញៀវ", en: "Guests" },
  tasks: { kh: "កិច្ចការ", en: "Tasks" },
  daysLeft: { kh: "ថ្ងៃនៅសល់", en: "Days left" },
  budget: { kh: "ថវិកា", en: "Budget" },
  invitation: { kh: "សំបុត្រ", en: "Invitation" },
  seating: { kh: "តុអង្គុយ", en: "Seating" },
  photos: { kh: "រូបថត", en: "Photos" },
  gifts: { kh: "អំណោយ", en: "Gifts" },
  timeline: { kh: "Timeline", en: "Timeline" },
  vendors: { kh: "Vendor", en: "Vendors" },
  add: { kh: "បន្ថែម", en: "Add" },
  delete: { kh: "លុប", en: "Delete" },
  edit: { kh: "កែ", en: "Edit" },
  search: { kh: "ស្វែងរក", en: "Search" },
  share: { kh: "ចែករំលែក", en: "Share" },
  copy: { kh: "ចម្លង", en: "Copy" },
  copied: { kh: "បានចម្លង!", en: "Copied!" },
  confirmed: { kh: "បានបញ្ជាក់", en: "Confirmed" },
  pending: { kh: "រង់ចាំ", en: "Pending" },
  declined: { kh: "បដិសេធ", en: "Declined" },
  total: { kh: "សរុប", en: "Total" },
  estimated: { kh: "ប៉ាន់ស្មាន", en: "Estimated" },
  actual: { kh: "ចំណាយពិត", en: "Actual" },
  comingSoon: { kh: "មកដល់ឆាប់ៗ", en: "Coming soon" },
  overview: { kh: "ទិដ្ឋភាព", en: "Overview" },
  modules: { kh: "ម៉ូឌុល", en: "Modules" },
  quickActions: { kh: "សកម្មភាព", en: "Quick actions" },
  rsvp: { kh: "RSVP", en: "RSVP" },
  checkin: { kh: "Check-in", en: "Check-in" },
  live: { kh: "Live", en: "Live" },
  back: { kh: "ត្រឡប់", en: "Back" },
  allEvents: { kh: "ពិធីការទាំងអស់", en: "All events" },
} as const;

export const EVENT_TYPES = [
  "WEDDING",
  "BIRTHDAY",
  "BODA",
  "ENGAGEMENT",
  "OTHER",
] as const;

export function eventTypeLabel(lang: AppLanguage, type: string): string {
  const labels: Record<string, { kh: string; en: string }> = {
    WEDDING: { kh: "អាពាហ៍ពិពាហ៍", en: "Wedding" },
    BIRTHDAY: { kh: "ខួបកំណើត", en: "Birthday" },
    BODA: { kh: "បុណ្យធម៌", en: "Boda" },
    ENGAGEMENT: { kh: "ពិធីភ្ជាប់ពាក្យ", en: "Engagement" },
    OTHER: { kh: "ផ្សេងៗ", en: "Other" },
  };
  const item = labels[type] ?? labels.OTHER;
  return pick(lang, item.kh, item.en);
}

export const LANDING_FEATURES = [
  {
    icon: "👥",
    title: { kh: "បញ្ជីភ្ញៀវ & RSVP", en: "Guest list & RSVP" },
    desc: {
      kh: "គ្រប់គ្រងភ្ញៀវ QR check-in និង RSVP",
      en: "Manage guests, QR check-in, and RSVPs",
    },
  },
  {
    icon: "💰",
    title: { kh: "ថវិកា", en: "Budget tracker" },
    desc: {
      kh: "តាមដានការចំណាយ និង deposit",
      en: "Track expenses, estimates, and deposits",
    },
  },
  {
    icon: "✅",
    title: { kh: "កិច្ចការ", en: "Task checklist" },
    desc: {
      kh: "Kanban checklist សម្រាប់គ្រួសារ",
      en: "Family task board with kanban columns",
    },
  },
  {
    icon: "💌",
    title: { kh: "សំបុត្រ", en: "Invitation links" },
    desc: {
      kh: "ចែករំលែក link RSVP ទៅ Facebook",
      en: "Share RSVP links to Facebook & copy",
    },
  },
  {
    icon: "📸",
    title: { kh: "រូបថត Live", en: "Live photo wall" },
    desc: {
      kh: "ភ្ញៀវ upload រូបតាម QR",
      en: "Guest photo uploads via QR",
    },
  },
  {
    icon: "🧧",
    title: { kh: "អំណោយ", en: "Digital gifts" },
    desc: {
      kh: "កត់ត្រាអំណោយ KHQR / Wing",
      en: "Log KHQR, Wing, ABA gifts",
    },
  },
] as const;
