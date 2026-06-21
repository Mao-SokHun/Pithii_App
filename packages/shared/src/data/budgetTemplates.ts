import type { BudgetCategory, FoodMenuCategory } from "../types.js";

export const BUDGET_CATEGORY_LABELS: Record<BudgetCategory, { km: string; en: string; icon: string }> = {
  FOOD: { km: "អាហារ", en: "Food & catering", icon: "🍽️" },
  VENUE: { km: "ទីតាំង", en: "Venue", icon: "🏛️" },
  MUSIC: { km: "តន្ត្រី", en: "Music & MC", icon: "🎵" },
  FLOWERS: { km: "ផ្កា", en: "Flowers", icon: "💐" },
  PHOTOGRAPHY: { km: "ថតរូប", en: "Photo & video", icon: "📸" },
  DRESS: { km: "សំលៀក", en: "Dress & makeup", icon: "👗" },
  TRANSPORT: { km: "ដឹកជញ្ជូន", en: "Transport", icon: "🚗" },
  DECORATION: { km: "តុបតែង", en: "Decoration", icon: "✨" },
  INVITATIONS: { km: "សំបុត្រ", en: "Invitations", icon: "💌" },
  OTHER: { km: "ផ្សេងៗ", en: "Other", icon: "📦" },
};

/** Default Khmer wedding expense checklist */
export const WEDDING_EXPENSE_TEMPLATE: Array<{
  category: BudgetCategory;
  name: string;
  nameKm: string;
  estimated: number;
}> = [
  { category: "VENUE", name: "Venue / tent rental", nameKm: "ជួលសala / tent", estimated: 2500 },
  { category: "FOOD", name: "Reception catering (per guest)", nameKm: "Catering ជប់លៀង", estimated: 5000 },
  { category: "FOOD", name: "Monk offering food", nameKm: "អាហារព្រះសង្ឃ", estimated: 400 },
  { category: "FOOD", name: "Morning breakfast (Day 2-3)", nameKm: "អាហារព្រឹក", estimated: 800 },
  { category: "DECORATION", name: "Stage & hall decoration", nameKm: "តុបតែងឆាក & សaal", estimated: 1500 },
  { category: "DECORATION", name: "Gift trays (7 or 9)", nameKm: "ពានហែ ៧/៩", estimated: 600 },
  { category: "MUSIC", name: "MC & live band", nameKm: "MC & ក្រុមតន្ត្រី", estimated: 700 },
  { category: "PHOTOGRAPHY", name: "Photographer & videographer", nameKm: "ថតរូប & Video", estimated: 900 },
  { category: "DRESS", name: "Bride & groom outfits", nameKm: "សំលៀកកូនក្រមុំ-កូនកំលោះ", estimated: 1200 },
  { category: "DRESS", name: "Makeup & hair", nameKm: "Makeup & កាត់សក់", estimated: 350 },
  { category: "FLOWERS", name: "Flowers & garlands", nameKm: "ផ្កា & ក្រដាស", estimated: 400 },
  { category: "TRANSPORT", name: "Procession vehicles", nameKm: "រថយន្តដង្ហែ", estimated: 500 },
  { category: "INVITATIONS", name: "Invitations & printing", nameKm: "សំបុត្រ & បោះពុម្ព", estimated: 200 },
  { category: "OTHER", name: "Monk donation & offerings", nameKm: "បង្វិលព្រះ & សម្ភារ", estimated: 500 },
  { category: "OTHER", name: "Contingency (10%)", nameKm: "បម្រុង (10%)", estimated: 500 },
];

export const FOOD_MENU_CATEGORY_LABELS: Record<FoodMenuCategory, { km: string; en: string }> = {
  MONKS: { km: "អាហារព្រះសង្ឃ", en: "Monk offerings" },
  BREAKFAST: { km: "អាហារព្រឹក", en: "Breakfast" },
  LUNCH: { km: "អាហារថ្ងៃ", en: "Lunch" },
  DINNER: { km: "អាហារល្ងាច", en: "Dinner / reception" },
  DESSERT: { km: "បង្អែម", en: "Desserts" },
  DRINK: { km: "ភេសជ្ជៈ", en: "Drinks" },
  SNACK: { km: "គของទំន", en: "Snacks" },
  OFFERING: { km: "ពាន/សម្ភារ", en: "Ceremony trays" },
};

export type FoodMenuItemTemplate = {
  category: FoodMenuCategory;
  nameKm: string;
  nameEn: string;
  qtyPerGuest?: number;
  unit?: string;
  estimatedCost?: number;
};

/** Typical Khmer wedding food & tray items */
export const WEDDING_FOOD_TEMPLATE: FoodMenuItemTemplate[] = [
  { category: "MONKS", nameKm: "បបររូបតំណ (ព្រះ)", nameEn: "Monk rice set", qtyPerGuest: 0, unit: "set", estimatedCost: 80 },
  { category: "MONKS", nameKm: "ទឹក & ផ្លែឈើ", nameEn: "Water & fruit for monks", unit: "tray", estimatedCost: 50 },
  { category: "OFFERING", nameKm: "ផ្លែឈើ ៧ ឬ ៩ ប្រភេទ", nameEn: "Fruit trays (7 or 9)", unit: "tray", estimatedCost: 120 },
  { category: "OFFERING", nameKm: "នំ & ស្រា", nameEn: "Cake & wine trays", unit: "tray", estimatedCost: 100 },
  { category: "BREAKFAST", nameKm: "បបរបួស & ម្ហូបខ្មែរ", nameEn: "Porridge & Khmer breakfast", qtyPerGuest: 1, unit: "plate", estimatedCost: 3 },
  { category: "LUNCH", nameKm: "សម្លក្តារមាស (១២ មុខ)", nameEn: "Gold table set (12 dishes)", qtyPerGuest: 1, unit: "set", estimatedCost: 8 },
  { category: "DINNER", nameKm: "ត្រីបិយម / សាច់ជ្រូក", nameEn: "Fish / pork main", qtyPerGuest: 1, unit: "portion", estimatedCost: 5 },
  { category: "DINNER", nameKm: "សoup & បបរ", nameEn: "Soup & rice", qtyPerGuest: 1, unit: "bowl", estimatedCost: 2 },
  { category: "DESSERT", nameKm: "បង្អែម & ផ្លែឈើ", nameEn: "Dessert & fruit", qtyPerGuest: 1, unit: "portion", estimatedCost: 2 },
  { category: "DRINK", nameKm: "ទឹក & ភេសជ្ជៈ", nameEn: "Water & soft drinks", qtyPerGuest: 2, unit: "bottle", estimatedCost: 1 },
  { category: "SNACK", nameKm: "នំ & គក់", nameEn: "Snacks for guests", qtyPerGuest: 1, unit: "pack", estimatedCost: 1 },
];

export function estimateFoodCost(
  items: Array<{ qtyPerGuest?: number | null; estimatedCost?: number; quantity?: number | null }>,
  guestCount: number,
): number {
  return items.reduce((sum, item) => {
    const qty = item.quantity ?? (item.qtyPerGuest ? item.qtyPerGuest * guestCount : 1);
    return sum + qty * (item.estimatedCost ?? 0);
  }, 0);
}
