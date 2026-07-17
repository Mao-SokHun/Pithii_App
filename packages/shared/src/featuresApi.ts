import type {
  AiCeremonyPlan,
  BudgetItem,
  CeremonyConfig,
  Event,
  EventStats,
  FoodMenuItem,
  Guest,
  LiveStream,
  MoneyGift,
  Photo,
  ReciprocityEntry,
  RsvpStatus,
  SeatingLayout,
  ShareLinks,
  StreamMessage,
  Task,
  TaskStatus,
  TimelineItem,
  Vendor,
} from "./types";
import type { CeremonyPlan, CeremonyTemplate } from "./data/ceremonies";
import { apiFetch } from "./api/client";

// ── Guests ──
export async function listGuests(eventId: string, params?: { search?: string; status?: RsvpStatus }) {
  const q = new URLSearchParams();
  if (params?.search) q.set("search", params.search);
  if (params?.status) q.set("status", params.status);
  const res = await apiFetch<{ data: Guest[] }>(`/events/${eventId}/guests?${q}`);
  return res.data;
}

export async function createGuest(eventId: string, input: Partial<Guest> & { name: string }) {
  const res = await apiFetch<{ data: Guest }>(`/events/${eventId}/guests`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function updateGuest(eventId: string, guestId: string, input: Partial<Guest>) {
  const res = await apiFetch<{ data: Guest }>(`/events/${eventId}/guests/${guestId}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function deleteGuest(eventId: string, guestId: string) {
  await apiFetch(`/events/${eventId}/guests/${guestId}`, { method: "DELETE" });
}

export async function checkinGuest(eventId: string, guestId: string) {
  const res = await apiFetch<{ data: Guest }>(`/events/${eventId}/guests/${guestId}/checkin`, {
    method: "POST",
  });
  return res.data;
}

export type GuestStats = {
  total: number;
  checkedIn: number;
  groups: Array<{ rsvpStatus: RsvpStatus; _count: number }>;
};

export async function getGuestStats(eventId: string) {
  const res = await apiFetch<{ data: GuestStats }>(`/events/${eventId}/guests/stats`);
  return res.data;
}

// ── Budget ──
export async function getBudget(eventId: string) {
  const res = await apiFetch<{
    data: {
      items: BudgetItem[];
      summary: { estimated: number; actual: number; depositPaid: number; budgetTotal: number };
    };
  }>(`/events/${eventId}/budget`);
  return res.data;
}

export async function createBudgetItem(eventId: string, input: Partial<BudgetItem> & { name: string }) {
  const res = await apiFetch<{ data: BudgetItem }>(`/events/${eventId}/budget`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function updateBudgetItem(eventId: string, itemId: string, input: Partial<BudgetItem>) {
  const res = await apiFetch<{ data: BudgetItem }>(`/events/${eventId}/budget/${itemId}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function deleteBudgetItem(eventId: string, itemId: string) {
  await apiFetch(`/events/${eventId}/budget/${itemId}`, { method: "DELETE" });
}

// ── Food menu ──
export async function getFoodMenu(eventId: string) {
  const res = await apiFetch<{
    data: {
      items: FoodMenuItem[];
      summary: { guestCount: number; itemCount: number; estimatedTotal: number };
    };
  }>(`/events/${eventId}/food-menu`);
  return res.data;
}

export async function createFoodMenuItem(
  eventId: string,
  input: Partial<FoodMenuItem> & { name: string },
) {
  const res = await apiFetch<{ data: FoodMenuItem }>(`/events/${eventId}/food-menu`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function updateFoodMenuItem(
  eventId: string,
  itemId: string,
  input: Partial<FoodMenuItem>,
) {
  const res = await apiFetch<{ data: FoodMenuItem }>(`/events/${eventId}/food-menu/${itemId}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function deleteFoodMenuItem(eventId: string, itemId: string) {
  await apiFetch(`/events/${eventId}/food-menu/${itemId}`, { method: "DELETE" });
}

// ── Tasks ──
export async function listTasks(eventId: string) {
  const res = await apiFetch<{ data: Task[] }>(`/events/${eventId}/tasks`);
  return res.data;
}

export async function createTask(eventId: string, input: Partial<Task> & { title: string }) {
  const res = await apiFetch<{ data: Task }>(`/events/${eventId}/tasks`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function updateTask(eventId: string, taskId: string, input: Partial<Task>) {
  const res = await apiFetch<{ data: Task }>(`/events/${eventId}/tasks/${taskId}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function deleteTask(eventId: string, taskId: string) {
  await apiFetch(`/events/${eventId}/tasks/${taskId}`, { method: "DELETE" });
}

export function cycleTaskStatus(current: TaskStatus): TaskStatus {
  if (current === "TODO") return "IN_PROGRESS";
  if (current === "IN_PROGRESS") return "DONE";
  return "TODO";
}

// ── Photos ──
export async function listPhotos(eventId: string) {
  const res = await apiFetch<{ data: Photo[] }>(`/events/${eventId}/photos`);
  return res.data;
}

export async function deletePhoto(eventId: string, photoId: string) {
  await apiFetch(`/events/${eventId}/photos/${photoId}`, { method: "DELETE" });
}

export async function approvePhoto(eventId: string, photoId: string, approved = true) {
  const res = await apiFetch<{ data: Photo }>(`/events/${eventId}/photos/${photoId}/approve`, {
    method: "PATCH",
    body: JSON.stringify({ approved }),
  });
  return res.data;
}

// ── Gifts ──
export async function listGifts(eventId: string) {
  const res = await apiFetch<{ data: { gifts: MoneyGift[]; total: number } }>(
    `/events/${eventId}/gifts`,
  );
  return res.data;
}

export async function createGift(eventId: string, input: Partial<MoneyGift> & { senderName: string; amount: number }) {
  const res = await apiFetch<{ data: MoneyGift }>(`/events/${eventId}/gifts`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function confirmGift(eventId: string, giftId: string) {
  const res = await apiFetch<{ data: MoneyGift }>(`/events/${eventId}/gifts/${giftId}`, {
    method: "PUT",
    body: JSON.stringify({ confirmed: true }),
  });
  return res.data;
}

export async function deleteGift(eventId: string, giftId: string) {
  await apiFetch(`/events/${eventId}/gifts/${giftId}`, { method: "DELETE" });
}

// ── Seating ──
export async function getSeating(eventId: string) {
  const res = await apiFetch<{ data: SeatingLayout }>(`/events/${eventId}/seating`);
  return res.data;
}

export async function addSeatingTable(eventId: string, label: string, seats = 8) {
  const res = await apiFetch<{ data: SeatingLayout }>(`/events/${eventId}/seating/tables`, {
    method: "POST",
    body: JSON.stringify({ label, seats }),
  });
  return res.data;
}

// ── Timeline ──
export async function listTimeline(eventId: string) {
  const res = await apiFetch<{ data: TimelineItem[] }>(`/events/${eventId}/timeline`);
  return res.data;
}

export async function createTimelineItem(eventId: string, input: Partial<TimelineItem> & { title: string }) {
  const res = await apiFetch<{ data: TimelineItem }>(`/events/${eventId}/timeline`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function activateTimelineItem(eventId: string, itemId: string) {
  const res = await apiFetch<{ data: TimelineItem }>(
    `/events/${eventId}/timeline/${itemId}/activate`,
    { method: "PATCH" },
  );
  return res.data;
}

export async function updateTimelineItem(
  eventId: string,
  itemId: string,
  input: Partial<TimelineItem>,
) {
  const res = await apiFetch<{ data: TimelineItem }>(`/events/${eventId}/timeline/${itemId}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function deleteTimelineItem(eventId: string, itemId: string) {
  await apiFetch(`/events/${eventId}/timeline/${itemId}`, { method: "DELETE" });
}

// ── Event extras ──
export async function getEventStats(eventId: string) {
  const res = await apiFetch<{ data: EventStats }>(`/events/${eventId}/stats`);
  return res.data;
}

export async function getShareLinks(eventId: string) {
  const res = await apiFetch<{ data: ShareLinks }>(`/events/${eventId}/invite-link`);
  return res.data;
}

export async function deleteEvent(eventId: string) {
  await apiFetch(`/events/${eventId}`, { method: "DELETE" });
}

// ── Upload ──
export async function uploadImage(file: File): Promise<string> {
  const { getApiBaseUrl, getToken } = await import("./api/client");
  const token = getToken();
  const form = new FormData();
  form.append("file", file);
  let res: Response;
  try {
    res = await fetch(`${getApiBaseUrl()}/upload`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
    });
  } catch {
    throw new Error("Cannot reach API — start backend: npx pnpm dev");
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(typeof body.error === "string" ? body.error : "Upload failed");
  return (body as { data: { url: string } }).data.url;
}

export async function uploadPublicPhoto(eventId: string, file: File, uploaderName?: string): Promise<Photo> {
  const { getApiBaseUrl } = await import("./api/client");
  const form = new FormData();
  form.append("file", file);
  if (uploaderName) form.append("uploaderName", uploaderName);
  const res = await fetch(`${getApiBaseUrl()}/public/photos/${eventId}/upload`, {
    method: "POST",
    body: form,
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(typeof body.error === "string" ? body.error : "Upload failed");
  return (body as { data: Photo }).data;
}

// ── Guests extras ──
export async function getGuestQr(eventId: string, guestId: string) {
  const res = await apiFetch<{ data: { url: string; qrImage: string; guestName: string } }>(
    `/events/${eventId}/guests/${guestId}/qr`,
  );
  return res.data;
}

export async function importGuestsCsv(eventId: string, csv: string) {
  const res = await apiFetch<{ data: { count: number; guests: Guest[] } }>(
    `/events/${eventId}/guests/import`,
    { method: "POST", body: JSON.stringify({ csv }) },
  );
  return res.data;
}

export async function exportGuestsCsv(eventId: string): Promise<Blob> {
  const { getApiBaseUrl, getToken } = await import("./api/client");
  const token = getToken();
  const res = await fetch(`${getApiBaseUrl()}/events/${eventId}/guests/export`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new Error("Export failed");
  return res.blob();
}

// ── Photos ──
export async function createPhoto(
  eventId: string,
  input: { storageUrl: string; uploaderName?: string; approved?: boolean },
) {
  const res = await apiFetch<{ data: Photo }>(`/events/${eventId}/photos`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.data;
}

// ── Tasks reorder ──
export async function reorderTasks(eventId: string, order: string[]) {
  const res = await apiFetch<{ data: Task[] }>(`/events/${eventId}/tasks/reorder`, {
    method: "PATCH",
    body: JSON.stringify({ order }),
  });
  return res.data;
}

// ── Seating layout ──
export async function saveSeatingLayout(eventId: string, layout: SeatingLayout) {
  const res = await apiFetch<{ data: SeatingLayout }>(`/events/${eventId}/seating`, {
    method: "PUT",
    body: JSON.stringify({ layoutJson: layout }),
  });
  return res.data;
}

// ── Vendors ──
export async function listVendors(params?: { category?: string; province?: string }) {
  const q = new URLSearchParams();
  if (params?.category) q.set("category", params.category);
  if (params?.province) q.set("province", params.province);
  const res = await apiFetch<{ data: Vendor[] }>(`/vendors?${q}`);
  return res.data;
}

export async function getVendor(id: string) {
  const res = await apiFetch<{ data: Vendor }>(`/vendors/${id}`);
  return res.data;
}

export async function registerVendor(input: {
  businessName: string;
  businessNameKh?: string;
  category: string;
  province: string;
  phone: string;
  facebookUrl?: string;
  telegramUrl?: string;
  description?: string;
  priceFrom?: number;
  priceTo?: number;
}) {
  const res = await apiFetch<{ data: Vendor }>("/vendors/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function submitVendorReview(
  vendorId: string,
  input: { userName: string; rating: number; comment?: string },
) {
  const res = await apiFetch<{ data: unknown }>(`/vendors/${vendorId}/review`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.data;
}

// ── Public (no auth) ──
export async function publicFetch<T>(path: string, options?: RequestInit) {
  const base = (await import("./api/client")).getApiBaseUrl();
  const res = await fetch(`${base}/public${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(typeof body.error === "string" ? body.error : "Request failed");
  return body as T;
}

export async function getPublicInvite(eventId: string) {
  const res = await publicFetch<{ data: Record<string, unknown> }>(`/invite/${eventId}`);
  return res.data;
}

export async function getInviteStats(eventId: string) {
  const res = await apiFetch<{ data: import("./types").InviteStats }>(`/events/${eventId}/invite-stats`);
  return res.data;
}

export async function submitPublicRsvp(
  eventId: string,
  input: {
    name: string;
    phone?: string;
    rsvpStatus: RsvpStatus;
    plusOnes?: number;
    mealPreference?: string;
  },
) {
  const res = await publicFetch<{ data: Guest }>(`/rsvp/${eventId}`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function getPublicPhotos(eventId: string) {
  const res = await publicFetch<{ data: { event: { name: string; nameKh?: string }; photos: Photo[] } }>(
    `/photos/${eventId}`,
  );
  return res.data;
}

export async function getPublicTimeline(eventId: string) {
  const res = await publicFetch<{
    data: { event: { name: string; nameKh?: string }; items: TimelineItem[]; current: TimelineItem | null };
  }>(`/timeline/${eventId}`);
  return res.data;
}

export async function submitPublicGift(
  eventId: string,
  input: { senderName: string; amount: number; message?: string; paymentMethod?: string },
) {
  const res = await publicFetch<{ data: MoneyGift }>(`/gifts/${eventId}`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function publicCheckin(token: string) {
  const res = await publicFetch<{ data: Guest }>(`/checkin/${token}`, { method: "POST" });
  return res.data;
}

export async function getCheckinPreview(token: string) {
  const res = await publicFetch<{
    data: {
      guest: {
        id: string;
        name: string;
        nameKh?: string;
        checkedIn: boolean;
        mealPreference?: string;
        side?: string;
        tableNumber?: number;
        plusOnes?: number;
      };
      event: { name: string; nameKh?: string; date?: string; location?: string };
    };
  }>(`/checkin/${token}`);
  return res.data;
}

// ── Calendar (Khmer lunar) ──
export async function getLunarDate(date: string, locale: "km" | "en" = "km") {
  const res = await apiFetch<{ data: Record<string, unknown> }>(
    `/calendar/lunar?date=${date}&locale=${locale}`,
    { auth: false },
  );
  return res.data;
}

export async function getLuckyDaysMonth(year: number, month: number) {
  const res = await apiFetch<{ data: Array<{ date: string; isAuspicious: boolean; lunar: Record<string, unknown> }> }>(
    `/calendar/lucky-days?year=${year}&month=${month}`,
    { auth: false },
  );
  return res.data;
}

export async function getLunarMonth(year: number, month: number) {
  const res = await apiFetch<{
    data: {
      days: Array<{ date: string; isSil: boolean; isAuspicious: boolean; lunar: Record<string, unknown> }>;
    };
  }>(`/calendar/lunar/month?year=${year}&month=${month}`, { auth: false });
  return res.data.days;
}

// ── KHQR ──
export async function setEventKhqr(
  eventId: string,
  input: { khqrAccount: string; khqrMerchantName: string; khqrCurrency?: "USD" | "KHR" },
) {
  const res = await apiFetch<{ data: Event }>(`/events/${eventId}/khqr`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function getEventKhqr(eventId: string, amount?: number) {
  const q = amount ? `?amount=${amount}` : "";
  const res = await apiFetch<{ data: { qrString: string; qrImage: string } }>(
    `/events/${eventId}/khqr${q}`,
  );
  return res.data;
}

export async function getPublicGiftKhqr(eventId: string, amount?: number) {
  const q = amount ? `?amount=${amount}` : "";
  const res = await publicFetch<{ data: { qrString: string; qrImage: string } }>(
    `/gifts/${eventId}/khqr${q}`,
  );
  return res.data;
}

// ── Planner template (replace wedding planner starter) ──
export async function applyPlannerTemplate(eventId: string) {
  const res = await apiFetch<{ data: { tasks: number; budgetItems: number; timeline: number } }>(
    `/events/${eventId}/apply-planner`,
    { method: "POST" },
  );
  return res.data;
}

// ── Khmer ceremony templates ──
export async function getEventCeremonies(eventId: string) {
  const res = await apiFetch<{
    data: {
      config: CeremonyConfig;
      available: CeremonyTemplate[];
      plans: CeremonyPlan[];
    };
  }>(`/events/${eventId}/ceremonies`);
  return res.data;
}

export async function saveEventCeremonies(eventId: string, input: CeremonyConfig) {
  const res = await apiFetch<{ data: CeremonyConfig }>(
    `/events/${eventId}/ceremonies`,
    { method: "PUT", body: JSON.stringify(input) },
  );
  return res.data;
}

export async function applyCeremonyPlan(
  eventId: string,
  selectedIds?: string[],
) {
  const res = await apiFetch<{
    data: { tasks: number; timeline: number; config: CeremonyConfig };
  }>(`/events/${eventId}/ceremonies/apply`, {
    method: "POST",
    body: JSON.stringify(selectedIds ? { selectedIds } : {}),
  });
  return res.data;
}

export async function saveInviteConfig(eventId: string, config: import("./types").InviteConfig) {
  const res = await apiFetch<{ data: import("./types").InviteConfig }>(
    `/events/${eventId}/invite-config`,
    { method: "PUT", body: JSON.stringify(config) },
  );
  return res.data;
}

export async function downloadInvitePdf(eventId: string, filename?: string) {
  const { getApiBaseUrl, getToken } = await import("./api/client");
  const token = getToken();
  const res = await fetch(`${getApiBaseUrl()}/events/${eventId}/invite-pdf`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(typeof body.error === "string" ? body.error : "PDF download failed");
  }
  const blob = await res.blob();
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename ?? `invite-${eventId.slice(0, 8)}.pdf`;
  a.click();
  URL.revokeObjectURL(a.href);
}

// ── AI (Gemini) ──
export type AiMeta = { usedAi: boolean; source?: string };

export async function getAiStatus() {
  const res = await apiFetch<{ data: { configured: boolean; model: string; hint?: string } }>(
    "/ai/status",
  );
  return res.data;
}

export async function aiBudgetPredict(input: {
  guestCount: number;
  province: string;
  eventType: string;
}): Promise<{ data: Record<string, unknown>; meta: AiMeta }> {
  const res = await apiFetch<{ data: Record<string, unknown>; meta: AiMeta }>("/ai/budget-predict", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return { data: res.data, meta: res.meta ?? { usedAi: true } };
}

export async function aiWriteSpeech(input: {
  role?: string;
  eventName: string;
  eventDate: string;
  language?: "kh" | "en";
}): Promise<{ text: string; meta: AiMeta }> {
  const res = await apiFetch<{ data: { text: string }; meta: AiMeta }>("/ai/write-speech", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return { text: res.data.text, meta: res.meta ?? { usedAi: true } };
}

export async function aiGenerateTasks(input: {
  eventType: string;
  eventDate: string;
  guestCount: number;
}): Promise<{ tasks: Array<Record<string, unknown>>; meta: AiMeta }> {
  const res = await apiFetch<{ data: Array<Record<string, unknown>>; meta: AiMeta }>(
    "/ai/generate-tasks",
    { method: "POST", body: JSON.stringify(input) },
  );
  return { tasks: res.data, meta: res.meta ?? { usedAi: true } };
}

export async function aiWriteInvitation(input: {
  eventName: string;
  date: string;
  location: string;
  hostNames: string;
}): Promise<{ data: { textKh: string; textEn: string }; meta: AiMeta }> {
  const res = await apiFetch<{ data: { textKh: string; textEn: string }; meta: AiMeta }>(
    "/ai/write-invitation",
    { method: "POST", body: JSON.stringify(input) },
  );
  return { data: res.data, meta: res.meta ?? { usedAi: true } };
}

export async function aiLuckyDays(input: {
  year: number;
  month: number;
  eventType: string;
}): Promise<{ days: Array<Record<string, unknown>>; meta: AiMeta }> {
  const res = await apiFetch<{ data: Array<Record<string, unknown>>; meta: AiMeta }>(
    "/ai/lucky-day",
    { method: "POST", body: JSON.stringify(input) },
  );
  return { days: res.data, meta: res.meta ?? { usedAi: true } };
}

// ── AI Ceremony Planner (MVP #1) ──
export async function getAiCeremonyPlan(eventId: string) {
  const res = await apiFetch<{ data: AiCeremonyPlan | null }>(`/events/${eventId}/ai-ceremony`);
  return res.data;
}

export async function generateAiCeremonyPlan(
  eventId: string,
  input: {
    budget: number;
    maxDays: number;
    region: "phnom_penh" | "province";
    guestCount: number;
    currency?: "USD" | "KHR";
  },
) {
  const res = await apiFetch<{ data: { plan: AiCeremonyPlan; usedAi: boolean } }>(
    `/events/${eventId}/ai-ceremony/generate`,
    { method: "POST", body: JSON.stringify(input) },
  );
  return res.data;
}

export async function updateAiPlanItems(
  eventId: string,
  planId: string,
  items: Array<{ id: string; included: boolean; mergedIntoDay?: number | null }>,
) {
  const res = await apiFetch<{ data: AiCeremonyPlan }>(
    `/events/${eventId}/ai-ceremony/${planId}/items`,
    { method: "PUT", body: JSON.stringify({ items }) },
  );
  return res.data;
}

export async function acceptAiCeremonyPlan(eventId: string, planId: string) {
  const res = await apiFetch<{
    data: { selectedIds: string[]; tasksCreated: number; budgetItems: number };
  }>(`/events/${eventId}/ai-ceremony/${planId}/accept`, { method: "POST" });
  return res.data;
}

// ── Reciprocity ledger (MVP #4) ──
export async function listReciprocity(status?: "OWED" | "REPAID") {
  const q = status ? `?status=${status}` : "";
  const res = await apiFetch<{ data: { entries: ReciprocityEntry[]; owedTotal: number } }>(
    `/reciprocity${q}`,
  );
  return res.data;
}

export async function repayReciprocity(entryId: string, note?: string) {
  const res = await apiFetch<{ data: ReciprocityEntry }>(`/reciprocity/${entryId}/repay`, {
    method: "PUT",
    body: JSON.stringify({ note }),
  });
  return res.data;
}

export async function createReciprocityEntry(input: {
  counterpartyName: string;
  counterpartyPhone?: string;
  amountReceived: number;
  currency?: string;
  eventDate?: string;
  eventType?: string;
  note?: string;
}) {
  const res = await apiFetch<{ data: ReciprocityEntry }>("/reciprocity", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function remindPendingGuests(eventId: string) {
  const res = await apiFetch<{ data: { sent: number; skipped: number; total: number } }>(
    `/events/${eventId}/guests/remind-pending`,
    { method: "POST" },
  );
  return res.data;
}

export type EventCollaborator = {
  id: string;
  eventId: string;
  email: string;
  role: "OWNER" | "EDITOR" | "VIEWER";
  invitedAt: string;
  acceptedAt?: string | null;
  user?: { id: string; name: string; nameKh?: string; email: string } | null;
};

export async function listCollaborators(eventId: string) {
  const res = await apiFetch<{ data: EventCollaborator[] }>(`/events/${eventId}/collaborators`);
  return res.data;
}

export async function inviteCollaborator(eventId: string, email: string, role: "EDITOR" | "VIEWER" = "EDITOR") {
  const res = await apiFetch<{ data: EventCollaborator }>(`/events/${eventId}/collaborators`, {
    method: "POST",
    body: JSON.stringify({ email, role }),
  });
  return res.data;
}

export async function removeCollaborator(eventId: string, collaboratorId: string) {
  await apiFetch(`/events/${eventId}/collaborators/${collaboratorId}`, { method: "DELETE" });
}

// ── Live streams (MVP #3) ──
export async function listLiveStreams(eventId: string) {
  const res = await apiFetch<{ data: LiveStream[] }>(`/events/${eventId}/live-streams`);
  return res.data;
}

export async function createLiveStream(
  eventId: string,
  input: Partial<LiveStream> & { title: string },
) {
  const res = await apiFetch<{ data: LiveStream }>(`/events/${eventId}/live-streams`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function updateLiveStream(
  eventId: string,
  streamId: string,
  input: Partial<LiveStream>,
) {
  const res = await apiFetch<{ data: LiveStream }>(
    `/events/${eventId}/live-streams/${streamId}`,
    { method: "PUT", body: JSON.stringify(input) },
  );
  return res.data;
}

export async function deleteLiveStream(eventId: string, streamId: string) {
  await apiFetch(`/events/${eventId}/live-streams/${streamId}`, { method: "DELETE" });
}

export async function getPublicLive(eventId: string, accessCode?: string) {
  const q = accessCode ? `?code=${encodeURIComponent(accessCode)}` : "";
  const res = await publicFetch<{
    data: {
      event: { name: string; nameKh?: string };
      stream: LiveStream | null;
      items: TimelineItem[];
      current: TimelineItem | null;
    };
  }>(`/live/${eventId}${q}`);
  return res.data;
}

export async function postStreamMessage(
  streamId: string,
  input: { viewerName: string; message: string; country?: string; accessCode?: string },
) {
  const res = await publicFetch<{ data: StreamMessage }>(`/live/${streamId}/messages`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.data;
}
