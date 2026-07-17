export type AppLanguage = "kh" | "en";
export const DEFAULT_LANGUAGE: AppLanguage = "kh";
export type UserRole = "USER" | "VENDOR" | "ADMIN";
export type EventType = "WEDDING" | "BIRTHDAY" | "BODA" | "ENGAGEMENT" | "OTHER";
export type EventStatus = "PLANNING" | "CONFIRMED" | "DONE" | "CANCELLED";

export type CeremonyConfig = {
  planId?: string;
  selectedIds: string[];
  /** Custom order of ceremony ids (subset or full reorder of selectedIds) */
  ceremonyOrder?: string[];
  /** Per-ceremony step order (array of step `order` values) */
  stepOrder?: Record<string, number[]>;
  appliedAt?: string;
};

export type InviteScheduleItem = {
  time: string;
  labelKm: string;
  labelEn?: string;
};

export type InviteConfig = {
  templateId?: string;
  theme?: "traditional" | "modern" | "minimal";
  /** Salutation / opening */
  salutationKm?: string;
  salutationEn?: string;
  /** Hosts — wedding: both sets of parents */
  groomParents?: string;
  brideParents?: string;
  hostNames?: string;
  hostTitle?: string;
  groomName?: string;
  brideName?: string;
  /** Ceremony type */
  ceremonyTypeId?: string;
  ceremonyTypeKm?: string;
  ceremonyTypeEn?: string;
  /** Closing paragraph */
  closingKm?: string;
  closingEn?: string;
  /** Custom override (optional) */
  customMessageKh?: string;
  customMessageEn?: string;
  /** Modern extras */
  contactPhone?: string;
  dressCode?: string;
  dressCodeEn?: string;
  hashtag?: string;
  couplePhotoUrl?: string;
  mapUrl?: string;
  bilingual?: boolean;
  showQr?: boolean;
  showSchedule?: boolean;
  schedule?: InviteScheduleItem[];
};
export type RsvpStatus = "CONFIRMED" | "DECLINED" | "PENDING" | "MAYBE";
export type GuestSide = "BRIDE" | "GROOM" | "BOTH";
export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";
export type TaskPriority = "HIGH" | "MEDIUM" | "LOW";
export type BudgetCategory =
  | "FOOD" | "VENUE" | "MUSIC" | "FLOWERS" | "PHOTOGRAPHY"
  | "DRESS" | "TRANSPORT" | "DECORATION" | "INVITATIONS" | "OTHER";
export type VendorCategory =
  | "CATERING" | "MUSIC" | "FLOWERS" | "PHOTOGRAPHY" | "VENUE"
  | "DRESS" | "TRANSPORT" | "DECORATION" | "MAKEUP" | "MC" | "OTHER";

export type User = {
  id: string;
  email: string;
  name: string;
  nameKh?: string | null;
  phone?: string | null;
  avatarUrl?: string | null;
  role: UserRole;
  createdAt: string;
};

export type Event = {
  id: string;
  userId: string;
  name: string;
  nameKh?: string | null;
  eventType: EventType;
  date?: string | null;
  timeStart?: string | null;
  timeEnd?: string | null;
  location?: string | null;
  locationLat?: number | null;
  locationLng?: number | null;
  guestLimit: number;
  budgetTotal: number;
  currency: string;
  coverImageUrl?: string | null;
  khmerDay?: string | null;
  khqrAccount?: string | null;
  khqrMerchantName?: string | null;
  khqrCurrency?: string;
  status: EventStatus;
  ceremonyConfig?: CeremonyConfig | null;
  inviteConfig?: InviteConfig | null;
  createdAt: string;
  updatedAt: string;
  _count?: {
    guests: number;
    tasks: number;
    budgetItems?: number;
    photos?: number;
    moneyGifts?: number;
  };
};

export type Guest = {
  id: string;
  eventId: string;
  name: string;
  nameKh?: string | null;
  phone?: string | null;
  tableNumber?: number | null;
  seatNumber?: number | null;
  side: GuestSide;
  rsvpStatus: RsvpStatus;
  mealPreference?: string | null;
  plusOnes: number;
  notes?: string | null;
  isHonoredGuest?: boolean;
  partnerName?: string | null;
  checkedIn: boolean;
  checkedInAt?: string | null;
  qrCode?: string | null;
  createdAt: string;
};

export type BudgetItem = {
  id: string;
  eventId: string;
  category: BudgetCategory;
  name: string;
  vendorName?: string | null;
  vendorPhone?: string | null;
  estimated: number;
  actual: number;
  depositPaid: number;
  fullyPaid: boolean;
  dueDate?: string | null;
  notes?: string | null;
  createdAt: string;
};

export type FoodMenuCategory =
  | "MONKS"
  | "BREAKFAST"
  | "LUNCH"
  | "DINNER"
  | "DESSERT"
  | "DRINK"
  | "SNACK"
  | "OFFERING";

export type FoodMenuItem = {
  id: string;
  eventId: string;
  category: FoodMenuCategory;
  name: string;
  nameKh?: string | null;
  qtyPerGuest?: number | null;
  quantity?: number | null;
  unit?: string | null;
  estimatedCost: number;
  notes?: string | null;
  sortOrder: number;
  createdAt: string;
};

export type Task = {
  id: string;
  eventId: string;
  title: string;
  titleKh?: string | null;
  assignedTo?: string | null;
  dueDate?: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  sortOrder: number;
  vendorCategory?: string | null;
  completedAt?: string | null;
  createdAt: string;
};

export type Photo = {
  id: string;
  eventId: string;
  uploaderName?: string | null;
  uploaderPhone?: string | null;
  storageUrl: string;
  thumbnailUrl?: string | null;
  approved: boolean;
  createdAt: string;
};

export type MoneyGift = {
  id: string;
  eventId: string;
  guestId?: string | null;
  senderName: string;
  giverPhone?: string | null;
  amount: number;
  currency: string;
  paymentMethod?: string | null;
  message?: string | null;
  khqrTxnRef?: string | null;
  recordedBy?: string | null;
  confirmed: boolean;
  receivedAt?: string | null;
  createdAt: string;
};

export type AiPlanItem = {
  id: string;
  planId: string;
  ceremonyId: string;
  included: boolean;
  mergedIntoDay?: number | null;
  reasonKm?: string | null;
  reasonEn?: string | null;
  estimatedCost: number;
  estimatedTrayCount: number;
  estimatedTrayCarriers: number;
};

export type AiCeremonyPlan = {
  id: string;
  eventId: string;
  inputBudget: number;
  inputMaxDays: number;
  inputRegion: string;
  inputGuestCount: number;
  inputCurrency: string;
  aiOutput: Record<string, unknown>;
  generatedAt: string;
  accepted: boolean;
  items?: AiPlanItem[];
};

export type ReciprocityEntry = {
  id: string;
  ownerUserId: string;
  counterpartyName: string;
  counterpartyPhone?: string | null;
  amountReceived: number;
  currency: string;
  eventDate?: string | null;
  eventType?: string | null;
  sourceEventId?: string | null;
  linkedGiftId?: string | null;
  status: "OWED" | "REPAID";
  repaidAt?: string | null;
  note?: string | null;
  createdAt: string;
};

export type LiveStream = {
  id: string;
  eventId: string;
  title: string;
  playbackUrl?: string | null;
  embedUrl?: string | null;
  scheduledAt?: string | null;
  status: "SCHEDULED" | "LIVE" | "ENDED";
  isPublic: boolean;
  accessCode?: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { messages: number };
};

export type StreamMessage = {
  id: string;
  streamId: string;
  viewerName: string;
  message: string;
  country?: string | null;
  createdAt: string;
};

export type TimelineItem = {
  id: string;
  eventId: string;
  title: string;
  titleKh?: string | null;
  description?: string | null;
  startTime?: string | null;
  durationMin?: number | null;
  isCurrent: boolean;
  sortOrder: number;
  createdAt: string;
};

export type Vendor = {
  id: string;
  businessName: string;
  businessNameKh?: string | null;
  category: VendorCategory;
  province: string;
  phone: string;
  facebookUrl?: string | null;
  description?: string | null;
  priceFrom?: number | null;
  priceTo?: number | null;
  currency: string;
  coverImageUrl?: string | null;
  verified: boolean;
  featured: boolean;
  rating?: number | null;
  reviewCount?: number;
};

export type EventStats = {
  daysLeft: number | null;
  guestStats: { rsvpStatus: RsvpStatus; _count: number }[];
  taskStats: { status: TaskStatus; _count: number }[];
  budgetEstimated: number;
  budgetActual: number;
  budgetTotal: number;
};

export type ShareLinks = {
  inviteUrl: string;
  photoWallUrl: string;
  liveUrl: string;
  giftUrl: string;
  timelineUrl: string;
};

export type InviteStats = {
  views: number;
  viewsLast7Days: number;
  rsvpTotal: number;
  rsvpConfirmed: number;
  rsvpPending: number;
  rsvpDeclined: number;
};

export type AuthResponse = { user: User; token: string };
export type CreateEventInput = {
  name: string;
  nameKh?: string;
  eventType?: EventType;
  date?: string;
  timeStart?: string;
  timeEnd?: string;
  location?: string;
  locationLat?: number;
  locationLng?: number;
  guestLimit?: number;
  budgetTotal?: number;
  status?: EventStatus;
};

export type SeatingTable = {
  id: string;
  x: number;
  y: number;
  label: string;
  seats: number;
  guestIds: string[];
};

export type SeatingLayout = { tables: SeatingTable[] };
