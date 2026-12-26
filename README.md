# Apotek Sarasehat — Backend API (`sarasehat-api`)

Standalone REST API backend for **Apotek Sarasehat** operations, built with **NestJS + Prisma ORM + PostgreSQL** (modular MVC pattern).

> **Note:** This repository is **separate** from `sarasehat-admin` (Next.js) and `sarasehat-pos` (React Native).  
> See [PRD.md](./PRD.md), [AGENTS.md](./AGENTS.md), [SKILLS.md](./SKILLS.md), and [LOG.md](./LOG.md) for full specifications and development rules.

---

## Prerequisites

- **Node.js** `>= 20` (Node 22 LTS recommended)
- **npm** `>= 10`
- **Docker** & **Docker Compose** (for local PostgreSQL & homeserver deployment)

---

## Quick Start (Local Development)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment File
Prepare `.env.development` (gitignored):
```bash
cp .env.example .env.development
```

### 3. Start Local PostgreSQL via Docker
```bash
npm run db:up
```
Database runs on `127.0.0.1:5432`:
- DB: `sarasehat_dev`
- User: `sarasehat`
- Password: `sarasehat_dev_pass`

Check logs or stop the container:
```bash
npm run db:logs
npm run db:down
```

### 4. Generate Prisma Client, Run Migration & Seed Data
```bash
npm run prisma:generate
npm run prisma:migrate:dev
npm run prisma:seed
```

The seed script creates initial reference data:
- **System Settings**: `defaultTaxRate=11`, `defaultPriceTaxIncluded=false`, `allowNegativeStock=true`, `timezone=Asia/Jakarta`, `currency=IDR`, `locationName=GL25047 - Sarasehat`
- **3 Default Users** *(change passwords in staging/production!)*:
  - `sarasehat-admin` (`SUPER_ADMIN`) — `admin@sarasehat.com` / `MochKahfi2`
  - `owner` (`OWNER`) — `owner@sarasehat.local` / `Sarasehat123!`
  - `kasir1` (`CASHIER`) — `kasir1@sarasehat.local` / `Sarasehat123!`
- **Base Units**: `BOX`, `STR`, `KAPLET`, `TAB`, `AMP`, `BTL`, `PCS`
- **Default Customer**: `Regular`
- **Default Doctor**: `Internal`
- **Sample Product**: `CITICOLINE MAHAKAM 1000 MG BOX 5 STR @ 6 KAPL` (`1 BOX = 30 KAPLET`, `1 STR = 6 KAPLET`)

### 5. Start the API Server
```bash
npm run start:dev
```

- **Health Check:** `http://localhost:3001/api/health`
- **Interactive API Docs (Scalar):** `http://localhost:3001/api/docs`
- **OpenAPI 3 JSON:** `http://localhost:3001/api/docs-json`

---

## Standard Response Format

All endpoints return a consistent 4-field envelope:

**Success (`200`, `201`, etc.):**
```json
{
  "statusCode": 200,
  "msg": "OK",
  "data": {},
  "err": null
}
```

**Error (`400`, `401`, `403`, `404`, `500`, etc.):**
```json
{
  "statusCode": 400,
  "msg": "!OK",
  "data": null,
  "err": "Error message"
}
```

---

## Authentication (Dual Auth)

- `POST /api/auth/login` returns `data.accessToken` (for mobile POS `Authorization: Bearer <token>`) **and** sets an `HttpOnly`, `SameSite=Lax` cookie (`access_token`) for browser clients (`sarasehat-admin` and Scalar `/api/docs`).
- `GET /api/auth/me` reads the `Authorization: Bearer` header first and falls back to the `access_token` cookie.
- `POST /api/auth/logout` clears the `access_token` cookie.

---

## Testing & Build

```bash
npm test               # Run Jest unit tests
npm run build          # Compile TypeScript to dist/
npm run prisma:studio  # Open Prisma Studio GUI
```

---

## Homeserver Deployment (`staging` & `production`)

1. Update secrets in `.env.staging` and `.env.production` (strong `JWT_SECRET` and DB password).
   - In `production`, **`ENABLE_SWAGGER=false`** by default.
2. Start the Docker Compose stack (PostgreSQL stays inside the internal Docker network and is **never** exposed to the internet):
   ```bash
   # Staging (127.0.0.1:3002)
   docker compose -f docker-compose.staging.yml up -d --build

   # Production (127.0.0.1:3001)
   docker compose -f docker-compose.prod.yml up -d --build
   ```
   The API container automatically runs `npx prisma migrate deploy` on startup.
3. Expose traffic securely via **Cloudflare Tunnel (`cloudflared`)** or **Tailscale** (private VPN).
4. Schedule daily database backups using `scripts/backup-db.sh` via cron and upload `.sql.gz` files to **off-site** storage (Cloudflare R2 / Google Drive / S3).
