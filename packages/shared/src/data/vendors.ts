import type { VendorCategory } from "../types.js";

export const VENDOR_CATEGORIES: VendorCategory[] = [
  "CATERING", "MUSIC", "FLOWERS", "PHOTOGRAPHY", "VENUE",
  "DRESS", "TRANSPORT", "DECORATION", "MAKEUP", "MC", "OTHER",
];

export const VENDOR_CATEGORY_LABELS: Record<VendorCategory, { km: string; en: string }> = {
  CATERING: { km: "អាហារ / Catering", en: "Catering" },
  MUSIC: { km: "តន្ត្រី / DJ", en: "Music / DJ" },
  FLOWERS: { km: "ផ្កា", en: "Flowers" },
  PHOTOGRAPHY: { km: "ថតរូប / Video", en: "Photography" },
  VENUE: { km: "Venue / កន្លែង", en: "Venue" },
  DRESS: { km: "សំលៀក / Makeup", en: "Dress & makeup" },
  TRANSPORT: { km: "រថយន្ត", en: "Transport" },
  DECORATION: { km: "តុបតែង", en: "Decoration" },
  MAKEUP: { km: "Makeup", en: "Makeup" },
  MC: { km: "MC / មេមាន់", en: "MC / host" },
  OTHER: { km: "ផ្សេងៗ", en: "Other" },
};

export function vendorMarketplaceUrl(category?: VendorCategory): string {
  if (!category) return "/vendors";
  return `/vendors?category=${encodeURIComponent(category)}`;
}
