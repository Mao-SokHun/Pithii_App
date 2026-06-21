# 🎊 ពិធី (Pithii) — FULL CURSOR PROMPT v2
# Web + Mobile App | PostgreSQL | All Features Included
# ════════════════════════════════════════════════════════
# PASTE THIS ENTIRE FILE INTO CURSOR TO START BUILDING
# ════════════════════════════════════════════════════════

---

## 🎯 PROJECT OVERVIEW

**App Name:** ពិធី (Pithii)
**Tagline:** រៀបចំពិធីការរបស់អ្នក ងាយស្រួល ស្អាត គ្រប់ជំហាន
**Platforms:** Web (React + Vite) + Mobile (React Native + Expo)
**Database:** PostgreSQL (self-hosted or Neon.tech / Railway)
**Target Users:** Cambodian families planning weddings, boda, birthday parties

---

## 🗂️ MONOREPO STRUCTURE

```
pithii/
├── packages/
│   ├── web/                  ← React + Vite (Web App)
│   ├── mobile/               ← React Native + Expo (iOS & Android)
│   └── shared/               ← Shared types, API client, utils
├── backend/                  ← Node.js + Express + Prisma API
│   ├── src/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   └── lib/
│   ├── prisma/
│   │   └── schema.prisma
│   └── package.json
├── package.json              ← pnpm workspaces root
└── docker-compose.yml        ← PostgreSQL local dev
```

---

## ⚙️ FULL TECH STACK

### Backend (`backend/`)
- **Runtime:** Node.js 20 + TypeScript
- **Framework:** Express.js
- **ORM:** Prisma (connects to PostgreSQL)
- **Database:** PostgreSQL 16
- **Auth:** JWT (jsonwebtoken) + bcryptjs
- **File Upload:** Multer + Cloudinary (for photos/images)
- **Realtime:** Socket.io (live photo wall + live timeline)
- **SMS:** Twilio (Khmer SMS reminders)
- **AI:** Anthropic SDK (@anthropic-ai/sdk)
- **QR Code:** qrcode package
- **Email:** Nodemailer
- **Validation:** Zod

### Web (`packages/web/`)
- React 18 + Vite + TypeScript
- TailwindCSS + shadcn/ui
- React Router v6
- Zustand (global state)
- React Hook Form + Zod
- Recharts (donut chart, bar chart)
- @hello-pangea/dnd (drag & drop seating + kanban)
- html2canvas + jsPDF (PDF export invitation cards)
- Lucide React (icons)
- Socket.io-client (realtime)
- Google Fonts: "Hanuman" (Khmer), "Cormorant Garamond" (display), "DM Sans" (body)

### Mobile (`packages/mobile/`)
- React Native + Expo SDK 51 + TypeScript
- Expo Router (file-based routing)
- NativeWind v4 (Tailwind for React Native)
- React Native Reanimated 3 (animations)
- Expo Camera (QR scanner)
- Expo Image Picker (photo upload)
- Expo Notifications (push reminders)
- React Native Gesture Handler
- Victory Native (charts)
- Socket.io-client (realtime)

---

## 🐘 POSTGRESQL DATABASE — PRISMA SCHEMA

**File:** `backend/prisma/schema.prisma`

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ─── AUTH ───────────────────────────────────────────────

model User {
  id           String   @id @default(uuid())
  email        String   @unique
  passwordHash String
  name         String
  nameKh       String?
  phone        String?
  avatarUrl    String?
  role         UserRole @default(USER)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  events       Event[]
  collaborations EventCollaborator[]
  vendorProfile  Vendor?
  sessions     Session[]
}

model Session {
  id        String   @id @default(uuid())
  userId    String
  token     String   @unique
  expiresAt DateTime
  createdAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

enum UserRole {
  USER
  VENDOR
  ADMIN
}

// ─── EVENTS ─────────────────────────────────────────────

model Event {
  id           String      @id @default(uuid())
  userId       String
  name         String
  nameKh       String?
  eventType    EventType   @default(WEDDING)
  date         DateTime?
  timeStart    String?
  timeEnd      String?
  location     String?
  locationLat  Float?
  locationLng  Float?
  guestLimit   Int         @default(100)
  budgetTotal  Float       @default(0)
  currency     String      @default("USD")
  coverImageUrl String?
  khmerDay     String?     // ថ្ងៃល្អ / ហោរា result
  status       EventStatus @default(PLANNING)
  createdAt    DateTime    @default(now())
  updatedAt    DateTime    @updatedAt

  user          User                  @relation(fields: [userId], references: [id], onDelete: Cascade)
  collaborators EventCollaborator[]
  guests        Guest[]
  budgetItems   BudgetItem[]
  tasks         Task[]
  photos        Photo[]
  moneyGifts    MoneyGift[]
  seatingLayout SeatingLayout?
  timeline      TimelineItem[]
  inviteViews   InviteView[]
}

enum EventType {
  WEDDING
  BIRTHDAY
  BODA
  ENGAGEMENT
  OTHER
}

enum EventStatus {
  PLANNING
  CONFIRMED
  DONE
  CANCELLED
}

model EventCollaborator {
  id        String            @id @default(uuid())
  eventId   String
  userId    String?
  email     String
  role      CollaboratorRole  @default(EDITOR)
  invitedAt DateTime          @default(now())
  acceptedAt DateTime?

  event Event @relation(fields: [eventId], references: [id], onDelete: Cascade)
  user  User? @relation(fields: [userId], references: [id])
}

enum CollaboratorRole {
  OWNER
  EDITOR
  VIEWER
}

// ─── GUESTS ─────────────────────────────────────────────

model Guest {
  id              String      @id @default(uuid())
  eventId         String
  name            String
  nameKh          String?
  phone           String?
  tableNumber     Int?
  seatNumber      Int?
  side            GuestSide   @default(BOTH)
  rsvpStatus      RsvpStatus  @default(PENDING)
  mealPreference  String?
  plusOnes        Int         @default(0)
  notes           String?
  checkedIn       Boolean     @default(false)
  checkedInAt     DateTime?
  qrCode          String?     @unique  // unique token for QR check-in
  smsReminderSent Boolean     @default(false)
  createdAt       DateTime    @default(now())
  updatedAt       DateTime    @updatedAt

  event Event @relation(fields: [eventId], references: [id], onDelete: Cascade)
}

enum GuestSide {
  BRIDE
  GROOM
  BOTH
}

enum RsvpStatus {
  CONFIRMED
  DECLINED
  PENDING
  MAYBE
}

// ─── BUDGET ─────────────────────────────────────────────

model BudgetItem {
  id            String          @id @default(uuid())
  eventId       String
  category      BudgetCategory  @default(OTHER)
  name          String
  vendorName    String?
  vendorPhone   String?
  estimated     Float           @default(0)
  actual        Float           @default(0)
  depositPaid   Float           @default(0)
  fullyPaid     Boolean         @default(false)
  dueDate       DateTime?
  notes         String?
  createdAt     DateTime        @default(now())

  event Event @relation(fields: [eventId], references: [id], onDelete: Cascade)
}

enum BudgetCategory {
  FOOD
  VENUE
  MUSIC
  FLOWERS
  PHOTOGRAPHY
  DRESS
  TRANSPORT
  DECORATION
  INVITATIONS
  OTHER
}

// ─── TASKS ──────────────────────────────────────────────

model Task {
  id          String       @id @default(uuid())
  eventId     String
  title       String
  titleKh     String?
  assignedTo  String?
  dueDate     DateTime?
  priority    TaskPriority @default(MEDIUM)
  status      TaskStatus   @default(TODO)
  sortOrder   Int          @default(0)
  completedAt DateTime?
  createdAt   DateTime     @default(now())

  event Event @relation(fields: [eventId], references: [id], onDelete: Cascade)
}

enum TaskPriority {
  HIGH
  MEDIUM
  LOW
}

enum TaskStatus {
  TODO
  IN_PROGRESS
  DONE
}

// ─── PHOTOS (QR Photo Wall) ─────────────────────────────

model Photo {
  id           String   @id @default(uuid())
  eventId      String
  uploaderName String?
  uploaderPhone String?
  storageUrl   String
  thumbnailUrl String?
  approved     Boolean  @default(true)
  createdAt    DateTime @default(now())

  event Event @relation(fields: [eventId], references: [id], onDelete: Cascade)
}

// ─── MONEY GIFTS (Digital Envelope) ────────────────────

model MoneyGift {
  id            String   @id @default(uuid())
  eventId       String
  senderName    String
  amount        Float
  currency      String   @default("USD")
  paymentMethod String?  // ABA | Wing | KHQR | cash
  message       String?
  confirmed     Boolean  @default(false)
  createdAt     DateTime @default(now())

  event Event @relation(fields: [eventId], references: [id], onDelete: Cascade)
}

// ─── SEATING CHART ───────────────────────────────────────

model SeatingLayout {
  id          String   @id @default(uuid())
  eventId     String   @unique
  layoutJson  Json     // stores { tables: [{id, x, y, shape, label, seats:[{guestId}]}] }
  updatedAt   DateTime @default(now())

  event Event @relation(fields: [eventId], references: [id], onDelete: Cascade)
}

// ─── LIVE TIMELINE ───────────────────────────────────────

model TimelineItem {
  id          String   @id @default(uuid())
  eventId     String
  title       String
  titleKh     String?
  description String?
  startTime   String?
  durationMin Int?
  isCurrent   Boolean  @default(false)
  sortOrder   Int      @default(0)
  createdAt   DateTime @default(now())

  event Event @relation(fields: [eventId], references: [id], onDelete: Cascade)
}

// ─── INVITE VIEWS (Analytics) ───────────────────────────

model InviteView {
  id        String   @id @default(uuid())
  eventId   String
  ipHash    String?
  userAgent String?
  viewedAt  DateTime @default(now())

  event Event @relation(fields: [eventId], references: [id], onDelete: Cascade)
}

// ─── VENDORS (Marketplace) ──────────────────────────────

model Vendor {
  id             String         @id @default(uuid())
  userId         String         @unique
  businessName   String
  businessNameKh String?
  category       VendorCategory
  province       String
  phone          String
  facebookUrl    String?
  telegramUrl    String?
  description    String?
  priceFrom      Float?
  priceTo        Float?
  currency       String         @default("USD")
  coverImageUrl  String?
  portfolioUrls  String[]
  verified       Boolean        @default(false)
  featured       Boolean        @default(false)
  createdAt      DateTime       @default(now())

  user    User             @relation(fields: [userId], references: [id])
  reviews VendorReview[]
}

enum VendorCategory {
  CATERING
  MUSIC
  FLOWERS
  PHOTOGRAPHY
  VENUE
  DRESS
  TRANSPORT
  DECORATION
  MAKEUP
  MC
  OTHER
}

model VendorReview {
  id        String   @id @default(uuid())
  vendorId  String
  userName  String
  rating    Int      // 1-5
  comment   String?
  createdAt DateTime @default(now())

  vendor Vendor @relation(fields: [vendorId], references: [id], onDelete: Cascade)
}
```

---

## 🐘 POSTGRESQL SETUP

### docker-compose.yml (local dev)
```yaml
version: '3.8'
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: pithii_db
      POSTGRES_USER: pithii_user
      POSTGRES_PASSWORD: pithii_pass
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

### backend/.env
```env
DATABASE_URL="postgresql://pithii_user:pithii_pass@localhost:5432/pithii_db"
JWT_SECRET="your-super-secret-jwt-key-change-this"
JWT_EXPIRES_IN="30d"
PORT=4000

# Cloudinary (photo storage)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Anthropic AI
ANTHROPIC_API_KEY=your_anthropic_key

# Twilio SMS (optional)
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE_NUMBER=+1234567890

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@gmail.com
SMTP_PASS=your_app_password
```

### Run Migration
```bash
cd backend
npx prisma migrate dev --name init
npx prisma generate
```

---

## 🔌 BACKEND API — ALL ENDPOINTS

**Base URL:** `http://localhost:4000/api`

### Auth Routes
```
POST   /auth/register          → create account
POST   /auth/login             → get JWT token
POST   /auth/google            → Google OAuth
GET    /auth/me                → get current user
POST   /auth/logout            → invalidate token
PUT    /auth/profile           → update name, phone, avatar
POST   /auth/forgot-password   → send reset email
POST   /auth/reset-password    → reset with token
```

### Event Routes
```
GET    /events                 → list my events
POST   /events                 → create event
GET    /events/:id             → get event details
PUT    /events/:id             → update event
DELETE /events/:id             → delete event
GET    /events/:id/stats       → dashboard metrics
POST   /events/:id/cover       → upload cover image
GET    /events/:id/invite-link → get public invite URL
POST   /events/:id/collaborators      → invite collaborator
DELETE /events/:id/collaborators/:uid → remove collaborator
```

### Guest Routes
```
GET    /events/:id/guests             → list all guests (filter, sort, search)
POST   /events/:id/guests             → add single guest
PUT    /events/:id/guests/:gid        → update guest
DELETE /events/:id/guests/:gid        → delete guest
POST   /events/:id/guests/import      → bulk import CSV
GET    /events/:id/guests/export      → export CSV/PDF
POST   /events/:id/guests/:gid/checkin → mark checked in
GET    /events/:id/guests/:gid/qr     → get QR code image
POST   /events/:id/guests/sms         → send SMS reminders (bulk)
GET    /events/:id/guests/stats       → RSVP summary counts
```

### Budget Routes
```
GET    /events/:id/budget             → list budget items + totals
POST   /events/:id/budget             → add budget item
PUT    /events/:id/budget/:bid        → update budget item
DELETE /events/:id/budget/:bid        → delete budget item
GET    /events/:id/budget/summary     → category breakdown
POST   /events/:id/budget/ai-predict  → AI budget prediction
```

### Task Routes
```
GET    /events/:id/tasks              → list all tasks
POST   /events/:id/tasks              → create task
PUT    /events/:id/tasks/:tid         → update task (status, assigned, etc)
DELETE /events/:id/tasks/:tid         → delete task
PATCH  /events/:id/tasks/reorder      → update sort order
POST   /events/:id/tasks/ai-generate  → AI generate task list
```

### Photo Routes (QR Photo Wall)
```
GET    /events/:id/photos             → list approved photos
POST   /events/:id/photos             → upload photo (guest, no auth)
DELETE /events/:id/photos/:pid        → delete photo (host only)
PATCH  /events/:id/photos/:pid/approve → approve/reject
GET    /events/:id/photos/qr          → get photo wall QR code
```

### Money Gift Routes
```
GET    /events/:id/gifts              → list all gifts + total
POST   /events/:id/gifts              → log a gift (public, no auth)
PUT    /events/:id/gifts/:gid         → update gift
DELETE /events/:id/gifts/:gid         → delete gift
GET    /events/:id/gifts/qr           → get payment QR image
GET    /events/:id/gifts/summary      → total by currency/method
```

### Seating Routes
```
GET    /events/:id/seating            → get layout JSON
PUT    /events/:id/seating            → save layout JSON
DELETE /events/:id/seating            → reset layout
GET    /events/:id/seating/export     → export as PNG
```

### Timeline Routes
```
GET    /events/:id/timeline           → list timeline items
POST   /events/:id/timeline           → add item
PUT    /events/:id/timeline/:tid      → update item
DELETE /events/:id/timeline/:tid      → delete item
PATCH  /events/:id/timeline/reorder   → reorder items
PATCH  /events/:id/timeline/:tid/activate → set as current (broadcasts via Socket.io)
```

### AI Routes
```
POST   /ai/budget-predict             → predict budget (Claude API)
POST   /ai/write-speech               → write Khmer speech (Claude API)
POST   /ai/generate-tasks             → generate task list (Claude API)
POST   /ai/write-invitation           → write invitation text (Claude API)
POST   /ai/lucky-day                  → suggest lucky Khmer dates
```

### Vendor Routes
```
GET    /vendors                       → list vendors (filter by category, province)
GET    /vendors/:id                   → vendor detail
POST   /vendors/register              → register as vendor
PUT    /vendors/:id                   → update vendor profile
POST   /vendors/:id/review            → submit review
GET    /vendors/categories            → list all categories
```

### Public Routes (no auth required)
```
GET    /public/invite/:eventId        → public invitation page data
POST   /public/rsvp/:eventId          → submit RSVP
GET    /public/photos/:eventId        → public photo wall data
POST   /public/photos/:eventId        → guest photo upload
POST   /public/gifts/:eventId         → log money gift
GET    /public/timeline/:eventId      → live timeline data
GET    /public/checkin/:token         → guest check-in via QR token
```

---

## 🔧 BACKEND IMPLEMENTATION

### `backend/src/lib/prisma.ts`
```typescript
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ log: ['query', 'error', 'warn'] })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

### `backend/src/middleware/auth.ts`
```typescript
import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { prisma } from '../lib/prisma'

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ error: 'No token provided' })
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string }
    const user = await prisma.user.findUnique({ where: { id: payload.userId } })
    if (!user) return res.status(401).json({ error: 'User not found' })
    req.user = user
    next()
  } catch {
    return res.status(401).json({ error: 'Invalid token' })
  }
}
```

### `backend/src/lib/ai.ts` — ALL AI FEATURES
```typescript
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

// 1. AI Budget Predictor
export async function predictBudget(guestCount: number, province: string, eventType: string) {
  const msg = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    messages: [{
      role: 'user',
      content: `You are a Cambodia wedding/event budget expert with deep knowledge of local 2025 market prices.
      Event: ${eventType}, Guests: ${guestCount}, Province: ${province}.
      Return ONLY valid JSON (no markdown, no explanation):
      {
        "food": number,
        "venue": number,
        "music": number,
        "flowers": number,
        "photography": number,
        "dress": number,
        "transport": number,
        "decoration": number,
        "invitations": number,
        "other": number,
        "total": number,
        "notes_kh": "string with 1 tip in Khmer",
        "notes_en": "string with 1 tip in English"
      }
      All amounts in USD. Base on real Cambodia market prices.`
    }]
  })
  const text = (msg.content[0] as any).text
  return JSON.parse(text.replace(/```json|```/g, '').trim())
}

// 2. AI Speech Writer (Khmer)
export async function writeSpeech(role: string, eventName: string, eventDate: string, language: 'kh' | 'en' = 'kh') {
  const msg = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    messages: [{
      role: 'user',
      content: `Write a heartfelt ${role} speech for a Cambodia wedding ceremony.
      Event: ${eventName}, Date: ${eventDate}.
      Language: ${language === 'kh' ? 'Khmer (ភាសាខ្មែរ)' : 'English'}.
      Style: warm, traditional Cambodian, 3 paragraphs, 1.5 minutes reading time.
      Return ONLY the speech text, no labels or explanation.`
    }]
  })
  return (msg.content[0] as any).text
}

// 3. AI Task Generator
export async function generateTasks(eventType: string, eventDate: string, guestCount: number) {
  const msg = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2048,
    messages: [{
      role: 'user',
      content: `Generate a complete Cambodia ${eventType} planning checklist.
      Event date: ${eventDate}. Guest count: ${guestCount}.
      Return ONLY valid JSON array (no markdown):
      [{ "title": "English", "titleKh": "ភាសាខ្មែរ", "dueWeeksBefore": number, "priority": "HIGH|MEDIUM|LOW", "category": "string", "assignedTo": null }]
      Include 25 tasks. Cambodia-specific (hire ឆ្មប់, book band, print invitations, etc).
      Sort by dueWeeksBefore descending (earliest tasks first).`
    }]
  })
  const text = (msg.content[0] as any).text
  return JSON.parse(text.replace(/```json|```/g, '').trim())
}

// 4. AI Invitation Text Writer
export async function writeInvitation(eventName: string, date: string, location: string, hostNames: string) {
  const msg = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    messages: [{
      role: 'user',
      content: `Write a beautiful Cambodia wedding invitation text.
      Couple/Host: ${hostNames}. Event: ${eventName}. Date: ${date}. Location: ${location}.
      Return JSON only: { "textKh": "full Khmer invitation text", "textEn": "full English invitation text" }
      Khmer text: traditional, respectful. English: elegant. Both should feel authentic, not AI-generated.`
    }]
  })
  const text = (msg.content[0] as any).text
  return JSON.parse(text.replace(/```json|```/g, '').trim())
}

// 5. Khmer Lucky Day Suggester
export async function suggestLuckyDays(year: number, month: number, eventType: string) {
  const msg = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    messages: [{
      role: 'user',
      content: `You are an expert in Khmer traditional calendar and astrology (ហោរាសាស្ត្រខ្មែរ).
      Suggest 5 auspicious dates for a ${eventType} ceremony in ${month}/${year}.
      Return ONLY JSON: [{ "date": "YYYY-MM-DD", "dayKh": "ថ្ងៃ...", "reasonKh": "short reason in Khmer", "reasonEn": "short reason in English", "score": 1-10 }]
      Base on traditional Khmer beliefs about lucky days for ceremonies.`
    }]
  })
  const text = (msg.content[0] as any).text
  return JSON.parse(text.replace(/```json|```/g, '').trim())
}
```

### `backend/src/lib/socket.ts` — Realtime
```typescript
import { Server } from 'socket.io'
import { Server as HttpServer } from 'http'

export function initSocket(server: HttpServer) {
  const io = new Server(server, {
    cors: { origin: '*' }
  })

  io.on('connection', (socket) => {
    // Join event room
    socket.on('join-event', (eventId: string) => {
      socket.join(`event:${eventId}`)
    })

    // Photo uploaded → broadcast to photo wall
    socket.on('photo-uploaded', (data: { eventId: string; photo: any }) => {
      io.to(`event:${data.eventId}`).emit('new-photo', data.photo)
    })

    // Timeline item activated → broadcast to projector screen
    socket.on('timeline-activated', (data: { eventId: string; itemId: string }) => {
      io.to(`event:${data.eventId}`).emit('timeline-update', data.itemId)
    })

    // Gift logged → broadcast to gift screen
    socket.on('gift-received', (data: { eventId: string; gift: any }) => {
      io.to(`event:${data.eventId}`).emit('new-gift', data.gift)
    })
  })

  return io
}
```

---

## 🌐 WEB APP — ALL PAGES

### Page Map
```
/                         Landing page
/auth                     Login / Register
/dashboard                My Events
/events/new               Create Event (4-step wizard)
/events/:id               Event Dashboard (7 tabs)
/events/:id/seating       Seating Chart editor
/events/:id/live          Live Timeline (projector screen)
/vendors                  Vendor Marketplace
/vendors/:id              Vendor detail
/vendors/register         Vendor sign up
/invite/:id               Public Invitation (no login)
/photos/:id               QR Photo Wall (no login)
/live/:id                 Live Timeline viewer (no login, TV/projector)
/gifts/:id                Gift logging page (no login)
/checkin/:token           Guest check-in via QR (no login)
```

### Landing Page (`/`)
- Hero: animated Khmer text headline + English subtitle
- Traditional Khmer Angkor geometric pattern as CSS background decoration
- 3-column feature grid (icons + Khmer label + English description)
- "ចាប់ផ្តើមឥតគិតថ្លៃ" primary CTA button
- Social proof: "ពិធីការ 500+ បានប្រើ app នេះ"
- How it works: 4 steps with icons
- Vendor categories showcase
- Footer (KH + EN)

### Auth Page (`/auth`)
- Toggle Login / Register tabs
- Email + password fields (labels in Khmer + English)
- Google OAuth button
- Register: name (KH + EN), email, phone, password
- JWT stored in localStorage
- Redirect to /dashboard after login

### Dashboard (`/dashboard`)
- Grid of event cards (cover image, name KH, date, guest count, days-left badge)
- Filter: All / Upcoming / Past
- Empty state with Khmer illustration
- "+ បង្កើត Event" floating action button

### Create Event Wizard (`/events/new`) — 4 steps
- Step 1: Event type (large cards with icons: 💒 Wedding, 🎂 Birthday, 🙏 Boda, 💍 Engagement, 🎉 Other)
- Step 2: Names (Khmer + English), date (with lucky day AI suggestion button)
- Step 3: Location (text + coordinates), guest limit, total budget (USD + KHR toggle)
- Step 4: Cover photo upload + review summary → Create button
- Progress bar at top, smooth animated transitions between steps

### Event Dashboard (`/events/:id`) — 7 TABS

#### Tab 1: ទិដ្ឋភាពទូទៅ (Overview)
- 4 metric cards: Confirmed Guests / Budget Used % / Tasks Done / Days Left (animated countdown)
- RSVP donut chart (Recharts)
- Budget vs actual bar chart
- AI Speech Writer button → modal with role selector → generated speech
- Share invite link (copy + WhatsApp + Telegram)
- Collaborator list with invite button

#### Tab 2: បញ្ជីភ្ញៀវ (Guests)
- Full sortable/filterable data table (shadcn Table)
- Columns: Name | Phone | Table | Side | RSVP | Meal | Notes | QR | Actions
- Search bar (Khmer + English name)
- Filter chips: All / Confirmed / Pending / Declined / Checked In
- Bulk CSV import (drag & drop zone)
- Export: CSV / PDF
- Add Guest modal
- "ផ្ញើ SMS" bulk reminder button → sends Khmer SMS via backend
- Per-row QR code download button

#### Tab 3: ថវិកា (Budget)
- Top summary: Total Estimated | Total Actual | Total Paid | Remaining
- Category donut chart (Recharts, 10 categories with Khmer labels)
- Line items table: Category | Name | Vendor | Estimated | Actual | Deposit | Paid | Due
- Add Item modal with all fields
- "AI ព្យាករ Budget" button → modal with guest count input → shows AI suggested breakdown
- Currency toggle: USD / KHR

#### Tab 4: ការងារ (Tasks) — Kanban
- 3 columns: ត្រូវធ្វើ (Todo) | កំពុងធ្វើ (In Progress) | រួចរាល់ (Done)
- Drag & drop cards between columns (@hello-pangea/dnd)
- Each card: title KH, assignee avatar, due date, priority dot (red/yellow/green)
- "AI បង្កើតការងារ" button → generates 25 tasks by event type
- Filter by: Priority / Assignee / Due Date
- Add Task modal

#### Tab 5: ការអង្គុយ (Seating Chart)
- Top-down canvas view (800×600 drag area)
- Left panel: guest list (unassigned guests)
- Drag guests from list onto table seats
- Tools: Add Round Table | Add Rectangle Table | Add Label | Delete
- Right-click table → rename, change capacity, change color
- Color guests by RSVP status or by side (bride/groom)
- Export PNG button | Print button

#### Tab 6: កម្មវិធី (Timeline)
- List of program items (time + title + description)
- Drag to reorder
- Add Item modal
- "ចាប់ផ្តើម Live Mode" button → opens `/live/:id` URL
- Current item highlighted in gold
- "Mark as Current" button → broadcasts via Socket.io to projector screen
- Estimated total duration shown

#### Tab 7: អំណោយ (Money Gifts)
- Big animated total (USD + KHR)
- Payment method breakdown: ABA / Wing / KHQR / Cash
- Gift log table: Sender | Amount | Method | Message | Time
- Add Gift manually button
- "បង្ហាញ QR Payment" button → modal with ABA/KHQR QR code image
- "ចែករំលែក Link" button → `/gifts/:id` public page

### Seating Editor (`/events/:id/seating`)
- Full page canvas editor (react-konva or pure SVG/canvas)
- Drag guests from sidebar panel onto table seats
- Zoom in/out
- Save button → PUT /seating
- Export as PNG

### Live Timeline Screen (`/live/:id`) — NO LOGIN — PROJECTOR
- Full screen dark background with gold Khmer pattern border
- Current program item shown in huge text (KH + EN)
- Upcoming items list below in smaller text
- Real-time Socket.io updates when host presses "Mark as Current"
- Auto-updates without page refresh

### Vendor Marketplace (`/vendors`)
- Filter sidebar: Category | Province | Price Range
- Vendor card grid: photo, name KH, category badge, province, price range, star rating
- Search bar
- Sort: Rating | Price | Newest
- Vendor detail page: full profile, portfolio gallery, reviews, contact buttons

### Public Invitation Page (`/invite/:id`) — NO LOGIN
- Beautiful full-screen invitation (themed: cream + gold + red)
- Cover photo + event name (huge, Khmer font)
- Details: Date (Khmer + Gregorian), Time, Location
- Google Maps embed
- RSVP form: name, phone, attendance radio, meal preference → POST /public/rsvp/:id
- "បញ្ជូន​រូបភាព" upload photo link → `/photos/:id`
- Countdown timer (days until event)
- Share: Copy Link | WhatsApp | Telegram | Facebook

### QR Photo Wall (`/photos/:id`) — NO LOGIN — PROJECTOR READY
- Real-time masonry photo grid (Socket.io: new-photo event → prepend to grid)
- Upload button → pick photo → name field → POST /public/photos/:id → appears instantly
- "Full Screen" button (for projector display)
- Smooth CSS animation when new photo appears
- Host moderation controls (if logged in): approve/delete buttons per photo

### Gift Page (`/gifts/:id`) — NO LOGIN
- Host's name + event name header
- "ផ្ញើអំណោយ" form: sender name, amount, currency, method (ABA/Wing/Cash), message
- Shows ABA/KHQR QR code image
- Submit → logged to database

### Check-In Page (`/checkin/:token`) — NO LOGIN
- Scan URL or open on device
- Shows guest info: name, table number, meal
- "✅ Check In" button → marks guest as checked in
- Success animation

---

## 📱 MOBILE APP — ALL SCREENS

### Screen Map (Expo Router)
```
app/
├── _layout.tsx                    ← Root layout (auth check)
├── (auth)/
│   ├── login.tsx
│   └── register.tsx
├── (tabs)/
│   ├── _layout.tsx                ← Bottom tab bar
│   ├── index.tsx                  ← Home (my events)
│   ├── vendors.tsx                ← Vendor marketplace
│   └── profile.tsx                ← Profile & settings
├── event/
│   ├── new.tsx                    ← Create event wizard
│   └── [id]/
│       ├── index.tsx              ← Event overview
│       ├── guests.tsx             ← Guest list
│       ├── budget.tsx             ← Budget tracker
│       ├── tasks.tsx              ← Task list
│       ├── timeline.tsx           ← Live timeline control
│       └── gifts.tsx             ← Money gifts
├── qr/
│   ├── scan.tsx                   ← QR scanner (check-in)
│   └── upload.tsx                 ← Guest photo upload
└── invite/
    └── [id].tsx                   ← Public invite (deep link)
```

### Key Mobile Screens

#### Home Screen (`(tabs)/index.tsx`)
- Header: "សួស្ដី [name]!" with avatar circle
- Next upcoming event: large card with cover image + countdown badge
- Event list below: card per event (name KH, date, guest count pill, RSVP % bar)
- FAB: "+" → create event
- Pull to refresh

#### Create Event (`event/new.tsx`)
- Multi-step with Reanimated slide transitions
- Step 1: Event type grid (large icon cards)
- Step 2: Name (KH + EN), date picker (native DatePicker)
- Step 3: Location text, guest limit slider, budget input
- Step 4: Cover photo (Expo Image Picker) + confirm

#### Event Overview (`event/[id]/index.tsx`)
- Horizontal scroll tabs: Overview | Guests | Budget | Tasks | Gifts | Timeline
- Overview: metric cards (VictoryPie mini donut), quick action buttons
- Floating "Scan QR" button → qr/scan.tsx

#### Guest List (`event/[id]/guests.tsx`)
- FlatList with search bar
- Each row: name, RSVP status dot, table number
- Swipe left → delete | Swipe right → quick confirm RSVP
- FAB → add guest form (bottom sheet modal)
- Filter bottom sheet: All / Confirmed / Pending / Declined

#### Budget (`event/[id]/budget.tsx`)
- VictoryPie donut chart at top
- Budget items FlatList grouped by category
- Add item FAB
- AI Predict button → loading → show suggested breakdown

#### Tasks (`event/[id]/tasks.tsx`)
- Segmented control: Todo | In Progress | Done
- Task cards with priority color left border
- Tap to edit, long press to move status
- AI Generate button → 25 tasks appear

#### QR Scanner (`qr/scan.tsx`)
- Full screen Expo Camera
- Animated QR overlay frame
- Scan guest token URL → fetch guest info → show card:
  - Name, table, meal preference, RSVP status
  - "Mark Checked In" button → PUT /guests/:gid/checkin → success animation
- Offline fallback: show error with retry

#### Live Timeline Control (`event/[id]/timeline.tsx`)
- Vertical list of program items
- Current item highlighted in gold
- Tap item → "Set as Current" → Socket.io broadcast → projector updates
- Add/edit/delete items
- "Share Projector Link" → copy /live/:id URL

#### Vendor Marketplace (`(tabs)/vendors.tsx`)
- Category filter chips (horizontal scroll)
- Province dropdown
- Vendor cards: photo, name, rating, price range
- Tap → Vendor detail bottom sheet: full info + contact buttons (call, Telegram, Facebook)

---

## 🎨 DESIGN SYSTEM

### Colors
```typescript
// shared/src/theme.ts
export const colors = {
  primary: '#8B1A1A',        // deep red — ក្រហម
  primaryHover: '#A02020',
  gold: '#C9922B',           // gold — មាស
  goldLight: '#F0C96B',
  cream: '#FAF5EC',          // background
  dark: '#1A0F0A',
  surface: '#FFFFFF',
  border: '#E8DDD0',
  textPrimary: '#1A0F0A',
  textSecondary: '#6B5B4E',
  textMuted: '#9C8A7E',
  success: '#2D7A4F',
  warning: '#C9922B',
  danger: '#8B1A1A',
  info: '#1A4B8B',
}
```

### Typography
```css
/* Web: index.html <head> */
<link href="https://fonts.googleapis.com/css2?family=Hanuman:wght@400;700&family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400&family=DM+Sans:wght@400;500&display=swap" rel="stylesheet">
```

### Khmer Pattern CSS Border
```css
/* Use as decorative border on invitation + landing page */
.khmer-border {
  border-image: repeating-linear-gradient(
    90deg,
    #C9922B 0px, #C9922B 4px,
    transparent 4px, transparent 8px,
    #8B1A1A 8px, #8B1A1A 12px,
    transparent 12px, transparent 16px
  ) 4 / 4px / 0 repeat;
  border-width: 4px 0;
  border-style: solid;
}
```

### Design Rules
- Khmer text always first, English below (smaller, muted color)
- Currency: always show USD + KHR (1 USD = 4,100 KHR hardcoded, update rate via API)
- Date: show both Gregorian and Khmer calendar equivalent
- Phone: format as +855 XX XXX XXXX
- All empty states: have Khmer + English message + illustration

---

## 📋 SHARED TYPES (`packages/shared/src/types.ts`)

```typescript
export interface User {
  id: string
  email: string
  name: string
  nameKh?: string
  phone?: string
  avatarUrl?: string
  role: 'USER' | 'VENDOR' | 'ADMIN'
}

export interface Event {
  id: string
  name: string
  nameKh?: string
  eventType: 'WEDDING' | 'BIRTHDAY' | 'BODA' | 'ENGAGEMENT' | 'OTHER'
  date?: string
  timeStart?: string
  timeEnd?: string
  location?: string
  locationLat?: number
  locationLng?: number
  guestLimit: number
  budgetTotal: number
  currency: string
  coverImageUrl?: string
  khmerDay?: string
  status: 'PLANNING' | 'CONFIRMED' | 'DONE' | 'CANCELLED'
  createdAt: string
}

export interface Guest {
  id: string
  eventId: string
  name: string
  nameKh?: string
  phone?: string
  tableNumber?: number
  side: 'BRIDE' | 'GROOM' | 'BOTH'
  rsvpStatus: 'CONFIRMED' | 'DECLINED' | 'PENDING' | 'MAYBE'
  mealPreference?: string
  plusOnes: number
  checkedIn: boolean
  qrCode?: string
}

export interface BudgetItem {
  id: string
  eventId: string
  category: string
  name: string
  vendorName?: string
  estimated: number
  actual: number
  depositPaid: number
  fullyPaid: boolean
  dueDate?: string
}

export interface Task {
  id: string
  eventId: string
  title: string
  titleKh?: string
  assignedTo?: string
  dueDate?: string
  priority: 'HIGH' | 'MEDIUM' | 'LOW'
  status: 'TODO' | 'IN_PROGRESS' | 'DONE'
  sortOrder: number
}

export interface Photo {
  id: string
  eventId: string
  uploaderName?: string
  storageUrl: string
  thumbnailUrl?: string
  createdAt: string
}

export interface MoneyGift {
  id: string
  eventId: string
  senderName: string
  amount: number
  currency: string
  paymentMethod?: string
  message?: string
  createdAt: string
}

export interface Vendor {
  id: string
  businessName: string
  businessNameKh?: string
  category: string
  province: string
  phone: string
  description?: string
  priceFrom?: number
  priceTo?: number
  coverImageUrl?: string
  verified: boolean
  rating?: number
}

export interface TimelineItem {
  id: string
  eventId: string
  title: string
  titleKh?: string
  description?: string
  startTime?: string
  durationMin?: number
  isCurrent: boolean
  sortOrder: number
}

export interface ApiResponse<T> {
  data?: T
  error?: string
  message?: string
}
```

### Shared API Client (`packages/shared/src/api.ts`)
```typescript
const BASE_URL = process.env.VITE_API_URL || process.env.EXPO_PUBLIC_API_URL || 'http://localhost:4000/api'

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error || 'Request failed')
  }
  return res.json()
}

// Helper shortcuts
export const api = {
  get: <T>(path: string) => apiRequest<T>(path),
  post: <T>(path: string, body: unknown) =>
    apiRequest<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) =>
    apiRequest<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  patch: <T>(path: string, body: unknown) =>
    apiRequest<T>(path, { method: 'PATCH', body: JSON.stringify(body) }),
  del: <T>(path: string) => apiRequest<T>(path, { method: 'DELETE' }),
}
```

---

## 🚀 BUILD ORDER (Tell Cursor to follow this exactly)

```
════ PHASE 1: Foundation ════════════════════════════════
1.  Create monorepo: pnpm init, pnpm-workspace.yaml
2.  Setup backend: Express + Prisma + PostgreSQL
3.  Run Prisma migration: npx prisma migrate dev --name init
4.  Setup shared package: types + api client
5.  Setup web: React + Vite + Tailwind + shadcn
6.  Setup mobile: Expo + NativeWind + Expo Router

════ PHASE 2: Auth ══════════════════════════════════════
7.  Backend: POST /auth/register + /auth/login (JWT)
8.  Backend: GET /auth/me middleware
9.  Web: Auth page (login/register toggle)
10. Mobile: Login + Register screens

════ PHASE 3: Events CRUD ═══════════════════════════════
11. Backend: All /events routes
12. Web: Dashboard (event grid)
13. Web: Create Event (4-step wizard)
14. Mobile: Home screen + Create Event

════ PHASE 4: Guest Management ══════════════════════════
15. Backend: All /events/:id/guests routes
16. Web: Guests tab (table + filter + search + CSV import)
17. Mobile: Guest list (FlatList + swipe actions)
18. Backend: QR code generation per guest
19. Mobile: QR scanner screen

════ PHASE 5: Budget & Tasks ════════════════════════════
20. Backend: /budget routes
21. Web: Budget tab (chart + line items)
22. Backend: /tasks routes
23. Web: Tasks tab (kanban drag & drop)
24. Mobile: Budget + Tasks screens

════ PHASE 6: Viral Features ════════════════════════════
25. Backend: /photos routes + Cloudinary upload
26. Web + Mobile: QR Photo Wall (upload + real-time Socket.io)
27. Backend: /gifts routes
28. Web + Mobile: Money Gifts (KHQR display + log)
29. Backend: /timeline routes + Socket.io broadcast
30. Web: Live Timeline editor + projector screen (/live/:id)

════ PHASE 7: Public Pages ══════════════════════════════
31. Web: Public invitation page (/invite/:id)
32. Web: RSVP form submission
33. Web: Guest check-in via QR URL (/checkin/:token)
34. Web: Gift logging page (/gifts/:id)

════ PHASE 8: AI Features ═══════════════════════════════
35. Backend: /ai/budget-predict (Claude API)
36. Web: AI Budget button in Budget tab
37. Backend: /ai/write-speech (Claude API)
38. Web: AI Speech Writer modal in Overview tab
39. Backend: /ai/generate-tasks (Claude API)
40. Web: AI Generate Tasks button in Tasks tab
41. Backend: /ai/lucky-day
42. Web: Lucky Day picker in Create Event wizard

════ PHASE 9: Vendor Marketplace ════════════════════════
43. Backend: All /vendors routes
44. Web: Vendor marketplace page + detail
45. Mobile: Vendors tab + detail bottom sheet
46. Web: Vendor registration form

════ PHASE 10: Polish & Advanced ════════════════════════
47. Web: Seating chart canvas editor
48. Web: Khmer invitation card templates + PDF export
49. Mobile: Push notifications (Expo Notifications)
50. Web: PWA setup (manifest + service worker)
51. Mobile: Offline mode (cached guest list)
52. Web + Mobile: Animations + micro-interactions
53. Performance: lazy loading, image optimization
54. Deploy: Backend → Railway | Web → Vercel | Mobile → Expo EAS
```

---

## 💬 FIRST MESSAGE TO PASTE INTO CURSOR

```
I am building "ពិធី (Pithii)" — a full-stack Cambodia wedding and 
event planning platform for Web (React + Vite) and Mobile 
(React Native + Expo) using a pnpm monorepo.

Backend: Node.js + Express + Prisma + PostgreSQL (NOT Supabase).
Realtime: Socket.io.
AI: Anthropic Claude API.
Storage: Cloudinary.

Follow the full spec below exactly. Start with Phase 1:
1. Create the monorepo folder structure
2. Setup backend with Express + Prisma
3. Create the docker-compose.yml for PostgreSQL
4. Run prisma migrate with the schema I provided
5. Setup packages/shared with types and API client

Use TypeScript everywhere. Ask me for credentials before 
connecting to any external service.

[PASTE FULL SPEC BELOW THIS LINE]
```

