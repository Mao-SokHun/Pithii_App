# Pithii — Single Platform

**ពិធី (Pithii)** is a Cambodia event-planning platform: guests, budget, tasks, invitations, live photos, gifts, seating, vendors, and AI tools — all in one web app.

## Structure

```
pithii/
├── backend/          # Express + Prisma + PostgreSQL API
├── platform/         # React + Vite web app
├── packages/shared/  # Types, i18n (KH/EN), API client
└── docker-compose.yml
```

## Quick start

1. Copy env files:
   - `backend/.env.example` → `backend/.env`
   - `platform/.env.example` → `platform/.env`

2. PostgreSQL (local) or set `DATABASE_URL` to Neon in `backend/.env`.

3. Install & migrate:
   ```powershell
   npx pnpm install
   npx pnpm --filter @pithii/backend prisma:generate
   npx pnpm --filter @pithii/backend prisma:migrate
   ```

4. Run API + web together:
   ```powershell
   npx pnpm dev
   ```

- API: http://localhost:4000
- Platform: http://localhost:5173

> **Note:** The web app needs the backend running. Without it you'll see "Cannot reach API".

## Features

| Module | Host | Public |
|--------|------|--------|
| Auth & profile | ✅ | — |
| Events (4-step wizard, settings, cover) | ✅ | — |
| Guests (CSV, QR check-in) | ✅ | `/checkin/:token` |
| Budget & tasks | ✅ | — |
| Invitation (Khmer templates + AI text) | ✅ | `/invite/:id` |
| Seating (drag canvas) | ✅ | — |
| Live photos (upload + realtime) | ✅ | `/photos/:id` |
| Gifts (KHQR link) | ✅ | `/gifts/:id` |
| Timeline live | ✅ | `/live/:id` |
| Vendor marketplace | ✅ | — |
| AI tools (Gemini) | ✅ | — |
| PWA (manifest + service worker) | ✅ | — |

## Environment

**Backend** (`backend/.env`):

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Auth signing secret |
| `GEMINI_API_KEY` | Google Gemini for AI routes |
| `GEMINI_MODEL` | e.g. `gemini-1.5-flash` |
| `PLATFORM_URL` | Web URL for share links |
| `API_PUBLIC_URL` | Public URL for uploaded images (fallback when Cloudinary off) |
| `CORS_ORIGIN` | Web origin(s), comma-separated |
| `CLOUDINARY_*` | Image storage (required on Render) |

**Platform** (`platform/.env`):

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | API base, e.g. `http://localhost:4000/api` |

## Deploy

Stack: **Vercel** (web) + **Render** (API) + **Neon** (PostgreSQL) + **Cloudinary** (images).

### 1. Database (Neon)

1. Create a project at [neon.tech](https://neon.tech).
2. Copy the pooled connection string → `DATABASE_URL` for the API.

Migrations run automatically on Render deploy (`prisma migrate deploy`).

### 2. API (Render)

**Option A — Blueprint (recommended):** Render → **New Blueprint** → connect repo → select `render.yaml`.

**Option B — Manual web service:**

| Setting | Value |
|---------|--------|
| Root directory | `backend` |
| Build | `npm ci && npx prisma generate && npm run build` |
| Start | `npx prisma migrate deploy && npm start` |
| Health check | `/api/health` |

**Environment variables** (Render dashboard):

| Variable | Example |
|----------|---------|
| `DATABASE_URL` | Neon pooled URL |
| `JWT_SECRET` | long random string (Render can auto-generate) |
| `CORS_ORIGIN` | `https://your-app.vercel.app` |
| `PLATFORM_URL` | `https://your-app.vercel.app` |
| `API_PUBLIC_URL` | `https://pithii-api.onrender.com` |
| `CLOUDINARY_CLOUD_NAME` | from Cloudinary dashboard |
| `CLOUDINARY_API_KEY` | from Cloudinary dashboard |
| `CLOUDINARY_API_SECRET` | from Cloudinary dashboard |
| `CLOUDINARY_FOLDER` | `pithii` |
| `GEMINI_API_KEY` | optional — `AIzaSy...` from Google AI Studio |
| `TELEGRAM_BOT_TOKEN` | optional — for Telegram OTP |
| `TELEGRAM_BOT_USERNAME` | optional |

After deploy, set Telegram webhook (if used):

```
https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://YOUR-API.onrender.com/api/telegram/webhook
```

### 3. Web (Vercel)

1. Import repo at [vercel.com](https://vercel.com).
2. **Root Directory:** `platform`
3. Framework: Vite (auto-detected; `vercel.json` handles monorepo install)
4. **Environment variable:**

| Variable | Value |
|----------|--------|
| `VITE_API_URL` | `https://YOUR-API.onrender.com/api` |

5. Deploy. Vercel preview URLs (`*.vercel.app`) are allowed by CORS automatically.

### 4. Post-deploy checklist

- [ ] `GET https://YOUR-API.onrender.com/api/health` → `{ "ok": true }`
- [ ] Register / login on production URL
- [ ] Upload a photo → URL starts with `https://res.cloudinary.com/`
- [ ] Update Render `CORS_ORIGIN` + `PLATFORM_URL` to final Vercel domain

> **Note:** Render free tier sleeps after inactivity (~50s cold start). Upgrade or use a ping service if needed.

## Scripts

```powershell
npx pnpm dev              # API + web
npx pnpm dev:backend      # API only
npx pnpm dev:platform     # Web only
npx pnpm build            # Build all packages
```
