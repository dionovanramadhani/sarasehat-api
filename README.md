# Apotek Sarasehat — Backend API (`sarasehat-api`)

Backend REST API mandiri untuk operasional **Apotek Sarasehat**, dibangun dengan **NestJS + Prisma ORM + PostgreSQL** (pola MVC modular).

> **Catatan:** Repository ini **terpisah** dari `sarasehat-admin` (Next.js) dan `sarasehat-pos` (React Native).  
> Dokumentasi lengkap kebutuhan & aturan pengembangan tersedia di [PRD.md](./PRD.md), [AGENTS.md](./AGENTS.md), [SKILLS.md](./SKILLS.md), dan [LOG.md](./LOG.md).

---

## Prasyarat

- **Node.js** `>= 20` (disarankan Node 22 LTS)
- **npm** `>= 10`
- **Docker** & **Docker Compose** (untuk PostgreSQL lokal & deployment homeserver)

---

## Quick Start (Development Lokal)

### 1. Install Dependencies
```bash
npm install
```

### 2. Siapkan Environment File
File `.env.development` sudah disiapkan untuk development lokal (tidak ikut ter-commit di git). Jika perlu membuat ulang:
```bash
cp .env.example .env.development
```

### 3. Jalankan PostgreSQL Lokal via Docker
```bash
npm run db:up
```
Database akan berjalan di `127.0.0.1:5432`:
- DB: `sarasehat_dev`
- User: `sarasehat`
- Pass: `sarasehat_dev_pass`

Cek log / hentikan database:
```bash
npm run db:logs
npm run db:down
```

### 4. Generate Prisma Client, Migrasi & Seed Data Awal
```bash
npm run prisma:generate
npm run prisma:migrate:dev
npm run prisma:seed
```

Seed akan membuat data awal:
- **System Settings**: `defaultTaxRate=11`, `defaultPriceTaxIncluded=false`, `allowNegativeStock=true`, `timezone=Asia/Jakarta`, `currency=IDR`, `locationName=GL25047 - Sarasehat`
- **3 Akun User Default** *(password: `Sarasehat123!` — wajib diganti di staging/prod!)*:
  - `superadmin` (`SUPER_ADMIN`)
  - `owner` (`OWNER`)
  - `kasir1` (`CASHIER`)
- **Master Unit**: `BOX`, `STR`, `KAPLET`, `TAB`, `AMP`, `BTL`, `PCS`
- **Customer Default**: `Regular`
- **Doctor Default**: `Internal`
- **Contoh Produk**: `CITICOLINE MAHAKAM 1000 MG BOX 5 STR @ 6 KAPL` (`1 BOX = 30 KAPLET`, `1 STR = 6 KAPLET`)

### 5. Jalankan API Server
```bash
npm run start:dev
```

- **Health Check:** `http://localhost:3001/api/health`
- **Swagger UI (Dokumentasi & Testing API):** `http://localhost:3001/api/docs`
- **OpenAPI JSON:** `http://localhost:3001/api/docs-json`

---

## Format Response Standar

Semua endpoint mengembalikan 4 field konsisten:

**Sukses (`200`, `201`, dll.):**
```json
{
  "statusCode": 200,
  "msg": "OK",
  "data": {},
  "err": null
}
```

**Error (`400`, `401`, `403`, `404`, `500`, dll.):**
```json
{
  "statusCode": 400,
  "msg": "!OK",
  "data": null,
  "err": "Pesan error"
}
```

---

## Testing & Build

```bash
npm test          # Jalankan unit test (Jest)
npm run build     # Compile TypeScript ke dist/
npm run prisma:studio  # Buka GUI database Prisma Studio
```

---

## Deployment di Homeserver (`staging` & `production`)

1. Sesuaikan secret pada `.env.staging` dan `.env.production` (ganti `JWT_SECRET` dan password DB).
   - Di `production`, **`ENABLE_SWAGGER=false`** secara default.
2. Jalankan stack Docker (PostgreSQL hanya berada di internal network Docker, **tidak** diekspos ke internet):
   ```bash
   # Staging (port internal 127.0.0.1:3002)
   docker compose -f docker-compose.staging.yml up -d --build

   # Production (port internal 127.0.0.1:3001)
   docker compose -f docker-compose.prod.yml up -d --build
   ```
   Container API otomatis menjalankan `npx prisma migrate deploy` sebelum server menyala.
3. Arahkan trafik menggunakan **Cloudflare Tunnel (`cloudflared`)** (HTTPS otomatis tanpa port forwarding) atau **Tailscale** (akses privat internal).
4. Jadwalkan backup harian menggunakan `scripts/backup-db.sh` melalui cron dan unggah file `.sql.gz` ke penyimpanan **off-site** (Cloudflare R2 / Google Drive / S3).
