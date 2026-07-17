export type ModuleGroup = "plan" | "people" | "event_day" | "tools";

export type EventModule = {
  key: string;
  icon: string;
  path: string;
  label: { kh: string; en: string };
  group: ModuleGroup;
  highlight?: boolean;
};

export const MODULE_GROUPS: Record<ModuleGroup, { kh: string; en: string }> = {
  plan: { kh: "ផែនការ", en: "Plan" },
  people: { kh: "មនុស្ស", en: "People" },
  event_day: { kh: "ថ្ងៃពិធី", en: "Event day" },
  tools: { kh: "ឧបករណ៍", en: "Tools" },
};

export const EVENT_MODULES: EventModule[] = [
  { key: "overview", icon: "🏠", path: "", label: { kh: "ទិដ្ឋភាព", en: "Overview" }, group: "plan" },
  { key: "ai-planner", icon: "✨", path: "ai-planner", label: { kh: "AI ផែនការ", en: "AI Planner" }, group: "plan", highlight: true },
  { key: "ceremonies", icon: "💒", path: "ceremonies", label: { kh: "ពិធីខ្មែរ", en: "Ceremonies" }, group: "plan" },
  { key: "budget", icon: "💰", path: "budget", label: { kh: "ថវិកា", en: "Budget" }, group: "plan" },
  { key: "tasks", icon: "✅", path: "tasks", label: { kh: "កិច្ចការ", en: "Tasks" }, group: "plan" },
  { key: "guests", icon: "👥", path: "guests", label: { kh: "ភ្ញៀវ", en: "Guests" }, group: "people" },
  { key: "checkin", icon: "📷", path: "checkin", label: { kh: "Check-in", en: "Check-in" }, group: "people" },
  { key: "seating", icon: "🪑", path: "seating", label: { kh: "តុ", en: "Seating" }, group: "people" },
  { key: "invitation", icon: "💌", path: "invitation", label: { kh: "សំបុត្រ", en: "Invite" }, group: "people" },
  { key: "timeline", icon: "⏱", path: "timeline", label: { kh: "Timeline", en: "Timeline" }, group: "event_day" },
  { key: "live", icon: "📡", path: "live", label: { kh: "Live", en: "Live Stream" }, group: "event_day", highlight: true },
  { key: "gifts", icon: "🧧", path: "gifts", label: { kh: "អំណោយ", en: "Gifts" }, group: "event_day", highlight: true },
  { key: "photos", icon: "📸", path: "photos", label: { kh: "រូបថត", en: "Photos" }, group: "event_day" },
  { key: "ai", icon: "🤖", path: "ai", label: { kh: "AI", en: "AI Tools" }, group: "tools" },
  { key: "settings", icon: "⚙️", path: "settings", label: { kh: "ការកំណត់", en: "Settings" }, group: "tools" },
];

export const QUICK_ACTIONS = [
  { key: "add-guest", icon: "➕", label: { kh: "បន្ថែមភ្ញៀវ", en: "Add guest" }, path: "guests" },
  { key: "add-task", icon: "📋", label: { kh: "បន្ថែមកិច្ចការ", en: "Add task" }, path: "tasks" },
  { key: "share", icon: "🔗", label: { kh: "ចែករំលែក", en: "Share invite" }, path: "invitation" },
  { key: "vendors", icon: "🏪", label: { kh: "Vendor", en: "Vendors" }, path: "/vendors" },
] as const;

export const MOBILE_QUICK_NAV = ["overview", "guests", "invitation"] as const;
