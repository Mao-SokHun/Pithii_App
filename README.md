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
| `API_PUBLIC_URL` | Public URL for uploaded images |
| `CORS_ORIGIN` | Web origin (default `http://localhost:5173`) |

**Platform** (`platform/.env`):

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | API base, e.g. `http://localhost:4000/api` |

## Deploy

- **Platform (Vercel):** deploy `platform/` — `vercel.json` included for SPA routing.
- **API (Railway):** deploy `backend/` — `railway.toml` included. Set env vars and run `prisma migrate deploy` on deploy.

## Scripts

```powershell
npx pnpm dev              # API + web
npx pnpm dev:backend      # API only
npx pnpm dev:platform     # Web only
npx pnpm build            # Build all packages
```
