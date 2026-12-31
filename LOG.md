# LOG.md — AI Code Change History (`sarasehat-api`)

Every code or configuration change made by AI agents **must** be logged here with its date and timestamp (`Asia/Jakarta` / WIB).

---

## 2026-12-30 11:58 WIB — Document Optional `customerId`/`doctorId` Request Defaults in `PRD.md`

**Summary:** Updated `sarasehat-api/PRD.md` to clarify that `customerId` and `doctorId` are optional in `POST /api/sales` requests and automatically default to `Regular` and `Internal`.

**Modified files:**
- `PRD.md` — Clarified optional request behavior with automatic default resolution for POS sales.

---

## 2026-12-30 10:58 WIB — Document Shared Stock Opname / Adjustment Endpoint Access for POS & Admin

**Summary:** Updated `sarasehat-api/PRD.md` to specify that `POST /api/inventory/adjustments` serves both `sarasehat-admin` and `sarasehat-pos` for `SUPER_ADMIN` and `OWNER` roles.

**Modified files:**
- `PRD.md` — Added Stock Opname / Adjustment API specification under Inventory & Batch/ED.

---

## 2026-12-29 12:55 WIB — Add Custom Compound Medicine Support (Option A) to `SaleItem` & `PRD.md`

**Summary:** Updated `SaleItem` in `prisma/schema.prisma` to support ad-hoc custom compounded medicines (`isCustomCompound`, `customItemName`, `customUnitName`, nullable `productId` and `unitId`) without stock deduction, and updated `PRD.md`.

**Modified files:**
- `prisma/schema.prisma` — Made `productId`/`unitId` optional on `SaleItem` and added `isCustomCompound`, `customItemName`, `customUnitName`.
- `prisma/migrations/*_add_custom_compound_sale_item/migration.sql` — Applied migration to local dev PostgreSQL.
- `PRD.md` — Documented Custom Compounded Medicines (Option A) under POS Sales.

---

## 2026-12-26 14:30 WIB — Translate `README.md` to English

**Summary:** Translated `README.md` to English and updated documentation to reflect Scalar API Docs (`/api/docs`), the `sarasehat-admin` seeded Super Admin account, and Dual Auth.

**Modified files:**
- `README.md` — Translated to English and updated endpoint/auth/seed details.

---

## 2026-12-26 14:01 WIB — Implement Dual Auth Module & Seed `sarasehat-admin` Super Admin

**Summary:** Implemented the `auth` module with Dual Auth (`Authorization: Bearer` JWT + `HttpOnly` `access_token` cookie), RBAC decorators/guard, unit tests, and updated `prisma/seed.ts` with the requested `sarasehat-admin` Super Admin account.

**Created / Modified files:**
- `package.json`, `package-lock.json` — Added `@nestjs/jwt@^10.2.0`, `@nestjs/passport@^10.0.3`, `passport`, `passport-jwt`, `cookie-parser`, `@types/passport-jwt`, `@types/cookie-parser`.
- `src/common/decorators/roles.decorator.ts`, `current-user.decorator.ts` — RBAC `@Roles()` and `@CurrentUser()` decorators.
- `src/common/guards/roles.guard.ts` — Role authorization guard supporting `SUPER_ADMIN`, `OWNER`, and `CASHIER`.
- `src/modules/auth/interfaces/jwt-payload.interface.ts`, `dto/login.dto.ts`, `guards/jwt-auth.guard.ts`.
- `src/modules/auth/strategies/jwt.strategy.ts` — Dual Auth JWT extractor (Bearer header first, then `access_token` cookie fallback) with active-user DB check.
- `src/modules/auth/auth.service.ts`, `auth.controller.ts`, `auth.module.ts` — `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`.
- `src/modules/auth/auth.service.spec.ts` — Unit tests for login success, wrong password, and inactive user.
- `src/main.ts` — Registered `cookieParser()` middleware.
- `src/app.module.ts` — Registered `AuthModule`.
- `prisma/seed.ts` — Seeded `sarasehat-admin` (`admin@sarasehat.com`, `Sarasehat Admin`, `SUPER_ADMIN`).
- Verification: `npm run prisma:seed`, `npm run build`, `npm test` (9/9 passed), and HTTP smoke test (`/api/auth/me` 401 unauth, `/api/auth/login` 200 + `Set-Cookie: access_token=...; HttpOnly; SameSite=Lax`, `/api/auth/me` 200 via cookie, `/api/auth/logout` 200).

---

## 2026-12-26 13:41 WIB — Document Dual Auth (Bearer JWT + HttpOnly Cookie) Requirement

**Summary:** Added the Dual Auth requirement (Bearer JWT header + `HttpOnly` cookie fallback) to `PRD.md` and `AGENTS.md` without implementing the `auth` module yet.

**Modified files:**
- `PRD.md` — Specified Dual Auth behavior for `POST /api/auth/login`, token extraction order, and `POST /api/auth/logout`.
- `AGENTS.md` — Added Dual Auth rule to the Environment, Auth & Security section.

---

## 2026-12-26 13:37 WIB — Translate Documentation Files to English

**Summary:** Translated `PRD.md`, `AGENTS.md`, `SKILLS.md`, and `LOG.md` into English while keeping all rules, formulas, Prisma models, and historical entries intact.

**Modified files:**
- `PRD.md` — Translated full product requirements specification to English.
- `AGENTS.md` — Translated agent & developer guidelines to English and updated doc language note.
- `SKILLS.md` — Translated repeatable engineering procedures to English.
- `LOG.md` — Translated existing changelog entries to English and added this entry.

---

## 2026-12-26 13:34 WIB — Replace Swagger UI with Scalar API Reference at `/api/docs`

**Summary:** Replaced the default Swagger UI on `/api/docs` with **Scalar API Reference** (`@scalar/nestjs-api-reference`, `kepler` theme, `modern` layout) while keeping the OpenAPI 3 JSON served at `/api/docs-json`.

**Modified files:**
- `package.json`, `package-lock.json` — Added `@scalar/nestjs-api-reference`.
- `src/main.ts` — Mounted `apiReference()` middleware at `/api/docs` with `persistAuth: true` and added `GET /api/docs-json`.
- Verification: `npm run build` succeeded; `GET /api/docs` and `GET /api/docs-json` returned `HTTP 200`.

---

## 2026-12-26 13:28 WIB — Fix `tsconfig.build.json` & Verify Migration, Seed, and API Smoke Test

**Summary:** Excluded the `prisma` folder from `tsconfig.build.json` so compiled NestJS output lands at `dist/main.js` (instead of `dist/src/main.js`), and verified the initial migration, seed, and HTTP smoke tests.

**Changes & Verification:**
- `tsconfig.build.json` — Added `"prisma"` to `exclude`.
- `prisma/migrations/20261226062744_init/migration.sql` — Created and applied initial migration to dev PostgreSQL (`sarasehat-postgres-dev` via Docker).
- `prisma/seed.ts` — Seed completed successfully.
- Verification: `npm run build` succeeded, `npm test` (6/6 passed), `GET /api/health` returned `statusCode: 200, msg: "OK", database: "up"`, `/api/docs` & `/api/docs-json` returned `HTTP 200`, and `404` returned `statusCode: 404, msg: "!OK", data: null`.

---

## 2026-12-26 13:25 WIB — Initial Setup of `sarasehat-api` (Foundation, Prisma Schema, Docker & Docs)

**Summary:** Initialized the NestJS + Prisma ORM + PostgreSQL backend project (without `git init` and without implementing business feature modules yet) according to the Apotek Sarasehat architecture.

**Created files:**
- **Project Config:**
  - `package.json` — NestJS 10, Prisma 6, Swagger, Config + Joi, class-validator, bcryptjs, Jest, and npm scripts (`start:dev/staging/prod`, `prisma:*`, `db:up/down/logs`).
  - `tsconfig.json`, `tsconfig.build.json`, `nest-cli.json`, `.prettierrc`, `.gitignore`.
- **NestJS Core (`src/`):**
  - `src/main.ts` — Global `/api` prefix, CORS, `ValidationPipe`, global `ResponseInterceptor`, global `GlobalExceptionFilter`, and OpenAPI/Swagger setup at `/api/docs` (gated by `ENABLE_SWAGGER`).
  - `src/app.module.ts` — Multi-environment `ConfigModule` (`.env.${NODE_ENV}`) with fail-fast Joi validation.
  - `src/config/env.validation.ts` — Environment validation schema (`NODE_ENV`, `PORT`, `DATABASE_URL`, `JWT_SECRET`, `ENABLE_SWAGGER`, `APP_TIMEZONE`, `DEFAULT_TAX_RATE`, `DEFAULT_PRICE_TAX_INCLUDED`, `ALLOW_NEGATIVE_STOCK`).
  - `src/prisma/prisma.module.ts`, `src/prisma/prisma.service.ts` — Global Prisma Client service.
  - `src/common/interfaces/api-response.interface.ts` — Standard `{ statusCode, msg, data, err }` contract.
  - `src/common/interceptors/response.interceptor.ts` — Automatic wrapper for success responses (`msg: "OK"`).
  - `src/common/filters/http-exception.filter.ts` — Automatic wrapper for error responses (`msg: "!OK"`).
  - `src/common/utils/calculation.util.ts` & `calculation.util.spec.ts` — Helpers + unit tests for 3 tax modes (exclude/include/no tax), discounts (RP/PERCENT), multi-unit conversion, and dual stock display (including negative stock).
  - `src/modules/health/health.{module,controller,service}.ts` — `GET /api/health` endpoint checking API and PostgreSQL connectivity.
- **Database (Prisma):**
  - `prisma/schema.prisma` — Complete schema with enums (`UserRole`, `ProductType`, `StockMovementType`, `DiscountType`, `PaymentStatus`, `SaleStatus`, `PaymentMethod`, `Gender`, `ImportType`, `ImportStatus`) and models (`User`, `SystemSetting`, `SequenceCounter`, `Unit`, `Product`, `ProductUnitConversion`, `ProductPrice`, `ProductBatch`, `StockMovement`, `Customer`, `Doctor`, `Supplier`, `PurchaseInvoice`, `PurchaseInvoiceItem`, `Sale`, `SaleItem`, `ImportLog`).
  - `prisma/seed.ts` — Idempotent seed (system settings, 3 default users `SUPER_ADMIN`/`OWNER`/`CASHIER`, base units, default `Regular` customer, default `Internal` doctor, sample product `CITICOLINE MAHAKAM 1000 MG BOX 5 STR @ 6 KAPL`).
- **Docker, Environment & Deployment:**
  - `Dockerfile`, `.dockerignore` — Multi-stage Node 22 Alpine build with automatic `prisma migrate deploy` on startup.
  - `docker-compose.yml` — Local dev PostgreSQL 16 (`127.0.0.1:5432`).
  - `docker-compose.staging.yml`, `docker-compose.prod.yml` — Isolated API + PostgreSQL stacks for homeserver (internal DB port only).
  - `.env.example`, `.env.development`, `.env.staging`, `.env.production`.
  - `scripts/backup-db.sh` — Daily `pg_dump` backup script (30-day retention) for homeserver cron.
- **Documentation:**
  - `PRD.md`, `AGENTS.md`, `SKILLS.md`, `README.md`, `LOG.md`.
