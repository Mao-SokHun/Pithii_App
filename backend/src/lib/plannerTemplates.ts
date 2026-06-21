import type { EventType } from "@prisma/client";

export type PlannerTemplate = {
  tasks: Array<{ title: string; titleKh: string; priority: "HIGH" | "MEDIUM" | "LOW" }>;
  budgetItems: Array<{ name: string; category: string; estimated: number }>;
  timeline: Array<{ title: string; titleKh: string; startTime: string; durationMin: number }>;
};

const WEDDING: PlannerTemplate = {
  tasks: [
    { title: "Book venue", titleKh: "កក់ venue", priority: "HIGH" },
    { title: "Choose wedding date (lunar)", titleKh: "ជ្រើសថ្ងៃ (ចន្ទខ្មែរ)", priority: "HIGH" },
    { title: "Hire MC / band", titleKh: "ជួល MC / ក្រុមតន្ត្រី", priority: "HIGH" },
    { title: "Catering menu tasting", titleKh: "ជ្រើសមenu catering", priority: "HIGH" },
    { title: "Photographer & videographer", titleKh: "ថតរូប & video", priority: "MEDIUM" },
    { title: "Bridal makeup trial", titleKh: "សាក makeup", priority: "MEDIUM" },
    { title: "Print / share invitations", titleKh: "សំបុត្រ / link", priority: "MEDIUM" },
    { title: "Guest list final", titleKh: "បញ្ចប់បញ្ជីភ្ញៀវ", priority: "HIGH" },
    { title: "Seating plan", titleKh: "រៀបតុ", priority: "MEDIUM" },
    { title: "Day-of timeline", titleKh: "Timeline ថ្ងៃពិធី", priority: "HIGH" },
  ],
  budgetItems: [
    { name: "Venue", category: "VENUE", estimated: 3000 },
    { name: "Catering", category: "FOOD", estimated: 5000 },
    { name: "Photography", category: "PHOTOGRAPHY", estimated: 800 },
    { name: "Decoration", category: "DECORATION", estimated: 1500 },
    { name: "MC & music", category: "MUSIC", estimated: 600 },
    { name: "Dress & makeup", category: "DRESS", estimated: 1200 },
  ],
  timeline: [
    { title: "Guest arrival", titleKh: "ភ្ញៀវមក", startTime: "16:00", durationMin: 60 },
    { title: "Ceremony", titleKh: "ពិធីសែម", startTime: "17:00", durationMin: 90 },
    { title: "Dinner", titleKh: "អាហារពេលល្ងាច", startTime: "18:30", durationMin: 120 },
    { title: "Dance & games", titleKh: "រាំ & លេង", startTime: "20:30", durationMin: 90 },
  ],
};

const BODA: PlannerTemplate = {
  tasks: [
    { title: "Invite monks — set date", titleKh: "អញ្ជើញព្រះសង្ឃ", priority: "HIGH" },
    { title: "Prepare offerings (samay)", titleKh: "រៀបចំសម្ភារ", priority: "HIGH" },
    { title: "Family coordination", titleKh: "សម្របសម្រួលគ្រួសារ", priority: "HIGH" },
    { title: "Food for monks & guests", titleKh: "អាហារព្រះ & ភ្ញៀវ", priority: "HIGH" },
    { title: "Sound system / tent", titleKh: "សOUNDS / tent", priority: "MEDIUM" },
    { title: "Guest list", titleKh: "បញ្ជីភ្ញៀវ", priority: "MEDIUM" },
  ],
  budgetItems: [
    { name: "Monk offerings", category: "OTHER", estimated: 500 },
    { name: "Food", category: "FOOD", estimated: 800 },
    { name: "Tent & chairs", category: "VENUE", estimated: 400 },
    { name: "Decoration", category: "DECORATION", estimated: 300 },
  ],
  timeline: [
    { title: "Monks arrival", titleKh: "ព្រះមក", startTime: "07:00", durationMin: 30 },
    { title: "Ceremony", titleKh: "ពិធីបុណ្យ", startTime: "07:30", durationMin: 120 },
    { title: "Meal", titleKh: "អាហារ", startTime: "10:00", durationMin: 60 },
  ],
};

const DEFAULT: PlannerTemplate = {
  tasks: [
    { title: "Set event date", titleKh: "កំណត់ថ្ងៃ", priority: "HIGH" },
    { title: "Guest list", titleKh: "បញ្ជីភ្ញៀវ", priority: "HIGH" },
    { title: "Budget plan", titleKh: "ផែនការថវិកា", priority: "MEDIUM" },
    { title: "Share invitation link", titleKh: "ចែក link", priority: "MEDIUM" },
  ],
  budgetItems: [
    { name: "Venue", category: "VENUE", estimated: 500 },
    { name: "Food", category: "FOOD", estimated: 800 },
  ],
  timeline: [],
};

export function getPlannerTemplate(eventType: EventType): PlannerTemplate {
  if (eventType === "WEDDING" || eventType === "ENGAGEMENT") return WEDDING;
  if (eventType === "BODA") return BODA;
  return DEFAULT;
}
