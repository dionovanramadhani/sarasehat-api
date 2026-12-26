# SKILLS.md — Technical Procedures for `sarasehat-api`

Catalog of repeatable engineering workflows to keep AI agents and developers consistent while building `sarasehat-api`.

---

## 1. Adding a New MVC Module (`src/modules/<domain>/`)
1. Create `src/modules/<domain>/` with:
   - `<domain>.module.ts`
   - `<domain>.controller.ts`
   - `<domain>.service.ts`
   - `dto/create-<domain>.dto.ts`, `dto/update-<domain>.dto.ts`, `dto/query-<domain>.dto.ts`
2. Annotate every DTO field with `class-validator` and `@ApiProperty()` / `@ApiPropertyOptional()`.
3. Annotate controllers with `@ApiTags('<Domain>')`, `@ApiBearerAuth('JWT-auth')`, and `@ApiOperation({ summary: '...' })`.
4. Return raw payloads from controllers (do **not** manually wrap `{ statusCode, msg, data, err }` — `ResponseInterceptor` handles it globally).
5. For paginated endpoints, return `{ items, meta: { page, limit, total, totalPages } }`.
6. Register the module in `src/app.module.ts`.
7. Record the change in `LOG.md`.

## 2. Updating the Database Schema & Prisma Migrations
1. Edit `prisma/schema.prisma` (always use `@db.Decimal(...)` for money and stock quantities).
2. Ensure local dev PostgreSQL is running: `npm run db:up`.
3. Run: `npm run prisma:migrate:dev -- --name <descriptive_migration_name>`.
4. If adding required reference data or enums, update `prisma/seed.ts` (keep it *idempotent* using `upsert`).
5. Verify with `npm run prisma:generate && npm run build`.
6. Record the migration in `LOG.md`.

## 3. Tax & Unit Conversion Calculations
1. Reuse helpers in `src/common/utils/calculation.util.ts`:
   - `calculateTax({ amountAfterDiscount, taxRatePercent, isTaxIncluded })`
   - `calculateDiscountAmount(baseAmount, discountType, discountValue)`
   - `convertToBaseQty(qty, conversionToBase)`
   - `formatDualStock(qtyBase, largestConversion)`
2. Always verify all 3 tax modes:
   - Exclude tax (`isTaxIncluded: false`, `taxRatePercent: 11`)
   - Include tax (`isTaxIncluded: true`, `taxRatePercent: 11`)
   - No tax (`taxRatePercent: 0`)
3. Run `npm test` after any change to calculation or FEFO logic.

## 4. Stock Transaction Rules (Purchase, Sale, Void)
1. Wrap all header + item + batch + ledger writes in `prisma.$transaction(async (tx) => { ... })`.
2. **Purchase (`PURCHASE`)**: add `qtyBase` to `ProductBatch` (if `isBatchTracked = true` and `batchNumber`/`expiredDate` are provided), update `Product.stockQtyBase`, append `StockMovement`.
3. **Sale (`SALE`)**:
   - Skip if `productType !== 'INVENTORY'`.
   - If `isBatchTracked = true`, consume batches with `qtyOnHandBase > 0` ordered by `expiredDate ASC` (FEFO).
   - If stock is insufficient and `allowNegativeStock = true`, still decrement `Product.stockQtyBase` (allowed to go negative) and record the remaining deficit in `StockMovement` (`batchId: null` if no batch remains).
4. **Void Sale (`VOID`)**: update `Sale` status, restore `qtyBase` back to its original batch, and append a `StockMovement` row with type `RETURN_IN`.

## 5. Homeserver Deployment Checklist (Staging / Production)
1. Verify `.env.staging` or `.env.production` contains unique secrets (`JWT_SECRET`, DB password).
2. In `production`, ensure **`ENABLE_SWAGGER=false`**.
3. Ensure PostgreSQL port (`5432`) is **not** exposed to the host or public internet.
4. Start the stack:
   - Staging: `docker compose -f docker-compose.staging.yml up -d --build`
   - Production: `docker compose -f docker-compose.prod.yml up -d --build`
5. Verify `GET /api/health` returns `statusCode: 200`, `msg: "OK"`, and `database: "up"`.
6. Ensure the daily `scripts/backup-db.sh` cron job is active and copies backups to **off-site** storage.
