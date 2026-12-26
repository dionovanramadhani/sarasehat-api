# AGENTS.md — `sarasehat-api`

Mandatory guidelines for AI agents and developers working in the **`sarasehat-api`** repository.

## 1. Project Context
- **Stack:** NestJS 10 + Prisma ORM 6 + PostgreSQL 16 + TypeScript (CommonJS)
- **Pattern:** Modular MVC (`src/modules/<domain>/*.controller.ts`, `*.service.ts`, `dto/*.dto.ts`, models in `prisma/schema.prisma`)
- **Multi-Repo:** This repository is **separate** from `sarasehat-admin` and `sarasehat-pos` (not a monorepo).
- **Documentation Language:** English for `PRD.md`, `AGENTS.md`, `SKILLS.md`, and `LOG.md`; consistent English identifiers in code.

## 2. Non-Negotiable Rules
1. **Standardized API Response Format**
   - Every success and error endpoint **MUST** return:
     - Success: `{ "statusCode": <2xx>, "msg": "OK", "data": <payload|null>, "err": null }`
     - Error: `{ "statusCode": <4xx|5xx>, "msg": "!OK", "data": null, "err": <string|string[]> }`
   - Do **not** wrap responses manually in controllers; let the global `ResponseInterceptor` and `GlobalExceptionFilter` handle it.
   - For paginated endpoints, return `{ items, meta }` from the controller so the top-level shape always stays 4 fields.
2. **No Auto-Commit / No Auto-Push**
   - **By default, DO NOT** run `git commit`, `git push`, or `git init`. Only run them when explicitly requested by the user.
3. **Always Update `LOG.md`**
   - Whenever an AI agent creates, modifies, or deletes code/config files in this repo, prepend a new entry to **`LOG.md`** containing:
     - Date & timestamp (`YYYY-MM-DD HH:mm WIB` / `Asia/Jakarta`)
     - Short summary
     - Affected files and detailed description of the changes
4. **Money & Stock Precision**
   - Use Prisma/PostgreSQL `Decimal` for all monetary amounts and stock quantities. Never use `Float`.
   - Always reuse helpers in `src/common/utils/calculation.util.ts` for tax, discount, and unit conversion math.
5. **Stock & FEFO Rules**
   - All stock mutations **MUST** execute inside `prisma.$transaction` and always append a `StockMovement` row.
   - When `isBatchTracked = true`, deduct batches ordered by `expiredDate ASC` (FEFO).
   - Respect the `allowNegativeStock` setting from `SystemSetting` (default `true` — temporary negative stock allowed).
   - For `productType = SERVICE` or `NON_INVENTORY`, never deduct stock.
6. **API Documentation (`/api/docs` — Scalar + OpenAPI 3)**
   - Every new controller & DTO **MUST** include `@ApiTags`, `@ApiOperation`, `@ApiProperty` / `@ApiPropertyOptional`, and `@ApiBearerAuth('JWT-auth')` (for protected routes) so it renders and can be tested directly in Scalar (`/api/docs`).
7. **Environment, Auth & Security**
   - Never commit `.env`, `.env.development`, `.env.staging`, or `.env.production`.
   - Add every new environment variable to both `src/config/env.validation.ts` and `.env.example`.
   - Valid roles are strictly: `SUPER_ADMIN`, `OWNER`, `CASHIER`.
   - When implementing `auth`, use **Dual Auth (Bearer JWT + HttpOnly Cookie)**: `POST /api/auth/login` returns `accessToken` in JSON and sets an `HttpOnly`, `SameSite=Lax` cookie (`access_token`), with JWT strategy checking the `Authorization: Bearer` header first and falling back to the cookie. `POST /api/auth/logout` must clear the cookie.

## 3. Key Commands
```bash
npm run db:up                 # Start local dev PostgreSQL (Docker)
npm run prisma:generate       # Generate Prisma Client
npm run prisma:migrate:dev    # Create & apply dev migration
npm run prisma:seed           # Seed initial data
npm run start:dev             # Run API in dev watch mode
npm run build                 # Compile TypeScript
npm test                      # Run Jest unit tests
```

## 4. Current Scope
- This repo is currently at the **foundation/setup** stage (NestJS core, Scalar API Docs, env validation, Prisma schema, initial migration, seed, Docker, deployment configs).
- Implement business modules (`auth`, `users`, `products`, `customers`, `doctors`, `suppliers`, `purchases`, `sales`, `inventory`, `imports`, `dashboard`) incrementally as instructed by the user.
