/** Ceremony labels for digital invitations. */
export const INVITE_CEREMONY_TYPES = [
  { id: "wedding", km: "មង្គលការ", en: "Wedding ceremony" },
  { id: "engagement", km: "ពិធីភ្ជាប់ពាក្យ", en: "Engagement ceremony" },
  { id: "boda", km: "ពិធីបុណ្យកឋិ", en: "Funeral / memorial ceremony" },
  { id: "new_year", km: "ពិធីបុណ្យចូលឆ្នាំ", en: "Khmer New Year celebration" },
  { id: "haircut", km: "ពិធីបុណ្យកាន់ស្លា", en: "First-haircut ceremony" },
  { id: "housewarming", km: "ពិធីបាយដំណាក់", en: "Housewarming ceremony" },
  { id: "birthday", km: "ពិធីខួបកំណើត", en: "Birthday celebration" },
  { id: "other", km: "ពិធីការ", en: "Ceremony" },
] as const;

export const INVITE_SALUTATIONS = [
  { id: "formal_km", km: "សេចក្តីគោរពអញ្ជើញ", en: "Formal invitation (Khmer)" },
  { id: "humble_km", km: "សុំគោរពអញ្ជើញ", en: "Humble invitation (Khmer)" },
  { id: "formal_en", km: "You are cordially invited", en: "English formal" },
] as const;

export function ceremonyTypeForEvent(eventType: string): string {
  const map: Record<string, string> = {
    WEDDING: "wedding",
    ENGAGEMENT: "engagement",
    BODA: "boda",
    BIRTHDAY: "birthday",
    OTHER: "other",
  };
  return map[eventType] ?? "other";
}
