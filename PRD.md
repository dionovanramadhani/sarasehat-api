# PRD — Apotek Sarasehat (`sarasehat-api`)

**Status:** Draft v1 (Ready for Phased Implementation)  
**Timezone:** `Asia/Jakarta` (WIB)  
**Currency:** `IDR` (Indonesian Rupiah)  
**Operational Reference:** GPOS Lite (`mini6.gpos.id`)

---

## 1. Background & Objectives

**Apotek Sarasehat** currently uses `mini6.gpos.id` (GPOS Lite) for stock tracking, customer records, supplier purchases, and POS transactions. The goal of this project is to build a **standalone operational system** across 3 separate repositories:

1. **`sarasehat-api`** (this repo) — Backend REST API (NestJS + Prisma ORM + PostgreSQL, modular MVC)
2. **`sarasehat-admin`** — Admin Panel (Next.js App Router, TypeScript)
3. **`sarasehat-pos`** — POS Cashier App (React Native / Expo, TypeScript)

---

## 2. Scope: MVP vs Future Phases

### Included in MVP (Phase 1)
- **Auth & RBAC** with 3 roles: `SUPER_ADMIN`, `OWNER`, `CASHIER`
  - **Dual Auth (Bearer JWT + HttpOnly Cookie):** `POST /api/auth/login` returns `accessToken` in the JSON body (for `sarasehat-pos` mobile clients) **and** sets an `HttpOnly`, `SameSite=Lax` cookie (`access_token`) so browser clients (`sarasehat-admin` and Scalar `/api/docs`) automatically authenticate subsequent requests without manual token copy-pasting.
  - JWT extraction order: `Authorization: Bearer <token>` header first, then fallback to `access_token` cookie. `POST /api/auth/logout` clears the cookie.
- **Master Data**:
  - Units (`Unit`: `BOX`, `STR`, `KAPLET`, `TAB`, `AMP`, `BTL`, `PCS`)
  - Products/Medicines (`Product` with `productType`: `INVENTORY` / `NON_INVENTORY` / `SERVICE`)
  - Multi-level unit conversions (`ProductUnitConversion`, e.g. `1 BOX = 30 KAPLET`, `1 STR = 6 KAPLET`)
  - Multi-tier selling prices (`ProductPrice`, e.g. `Harga Jual 1`, `Harga Jual 2`; default **`isTaxIncluded = false`** / raw price)
  - Customers (`code` format `YYYY/MM/00001`, type `01 - Regular`, name, address, phone, balance, gender, birthDate)
  - Doctors (`Doctor`, default `Internal`)
  - Suppliers (`Supplier`, with `isPkp` flag & `npwp`)
- **Inventory & Batch/ED (FEFO)**:
  - Batch & expiry date tracking (`ProductBatch`) for `isBatchTracked = true` products
  - Stock ledger (`StockMovement`: `INITIAL_STOCK`, `PURCHASE`, `SALE`, `RETURN_IN`, `RETURN_OUT`, `ADJUSTMENT`, `EXPIRED`)
  - Stock adjustments / stock opname (`POST /api/inventory/adjustments`) accessible by `SUPER_ADMIN` & `OWNER` from both `sarasehat-admin` and `sarasehat-pos` (supports physical count -> delta calculation, batch selection, and mandatory reason `notes`)
  - **Negative stock allowed** (`allowNegativeStock = true` in `SystemSetting`) so cashiers can record sales even when system stock is 0 before purchase invoices are entered
  - Non-batch inventory movements are still recorded in `StockMovement` (`batchId = null`)
- **Purchase Invoices (`PurchaseInvoice`)**:
  - Header: `Supplier`, `PKP`/`Non-PKP`, `Location` (`GL25047 - Sarasehat`), `Supplier Invoice No.`, `Supplier Invoice Total` (for reconciliation), `Price Includes Tax`, `Discount (RP/%)`, `DPP`, `VAT/PPN`, `Total Amount`, `Payment Status` (`PAID`/`UNPAID`/`PARTIAL`)
  - Line items: `Product`, `Description`, `Qty`, `Unit`, `Unit Price`, `Discount (RP/%)`, `Subtotal`, `Batch Number`, `Expiry Date`
- **POS Sales (`Sale`)**:
  - Transaction recording only (*no* thermal printer or payment gateway integration yet)
  - Select `Customer` & `Doctor` (`customerId` and `doctorId` are **optional in `POST /api/sales` requests**; if omitted, the API automatically resolves them to the default `Regular` customer and `Internal` doctor while keeping DB foreign keys non-nullable)
  - Line items: `PLU/Barcode`, `Qty`, `Unit`, `Price Tier`, `Tuslah` (dispensing fee), `Discount`, `Subtotal`
  - **Custom Compounded Medicines (Racikan Custom — Option A)**: Supports ad-hoc compounded items not stored in `products` (`isCustomCompound = true`, `customItemName`, `customUnitName`, nullable `productId`/`unitId`) with manual `qty`, `unitPrice`, `tuslah`, and `discountAmount` (does not deduct inventory stock).
  - Header: `Description`, `Invoice No` (`INV/YYYYMM/00001`), `Status` (`BILLED`/`HOLD`/`VOID`), `Payment Status`, `Payment Method` (`CASH`, `TRANSFER`, `DEBIT`, `CREDIT_CARD`, `QRIS`, `OTHER`), `Discount (RP)`, `Charge CC`, `DPP`, `VAT/PPN`, `Grand Total`, `Paid Amount`, `Change Amount`
  - `VOID` behavior: restores stock back to its original batch and records a `StockMovement` (`RETURN_IN`)
- **GPOS Data Import**:
  - Upload & parse `.xlsx` / `.csv` files exported from GPOS for **Products** and **Customers** (with dry-run/preview and success/failure tracking in `ImportLog`)
- **Dashboard**:
  - `Total Payables` (Hutang), `Total Receivables` (Piutang), `Near ED (< 180 / 90 / 30 days)`, `Recent Sales Summary`, `Total Bills Per Supplier`
- **API Documentation (`/api/docs`)**:
  - Modern **Scalar API Reference** replacing Postman/Bruno for interactive testing, plus OpenAPI 3 JSON at `/api/docs-json` (controlled by `ENABLE_SWAGGER`)

### Out of Scope for MVP (Phase 2 / Optional)
- Marketplace auto-listing (`isOnlineSku` reserved as a column)
- Thermal printer (58mm/80mm) & payment gateway integration
- Multi-branch support
- POS offline queue mode

---

## 3. Role-Based Access Control (RBAC) Matrix

| Module / Action | `SUPER_ADMIN` | `OWNER` | `CASHIER` |
| :--- | :---: | :---: | :---: |
| Dashboard (Sales, Near ED, Payables/Receivables) | ✅ | ✅ | ❌ |
| POS Transactions (Record, Hold, Pay) | ✅ | ✅ | ✅ |
| View Sales History | All | All | Own / Today |
| Void / Cancel Sales Transaction | ✅ | ✅ | ❌ |
| Customers & Doctors (View / Quick-add in POS) | ✅ | ✅ | ✅ |
| Customers & Doctors (Edit / Delete) | ✅ | ✅ | ❌ |
| Master Products, Units, Conversions & Prices | ✅ | ✅ | View only |
| Purchase Invoices (PKP/Non-PKP) & Suppliers | ✅ | ✅ | ❌ |
| Batch/ED, Stock Ledger & Adjustments | ✅ | ✅ | View stock only |
| Import Excel/CSV from GPOS | ✅ | ✅ | ❌ |
| User & Role Management | ✅ | ❌ | ❌ |
| System Settings (`SystemSetting`) | ✅ | View only | ❌ |

---

## 4. Standard Calculation Formulas

### A. Stock Conversion
- `qtyBase = qty * conversionToBase`
- Example (`CITICOLINE`: `1 BOX = 30 KAPLET`, `1 STR = 6 KAPLET`): buy `2 BOX` = `60 KAPLET`, sell `1 STR` = `6 KAPLET`, remaining `54 KAPLET` (`1 BOX + 24 KAPLET`).

### B. Tax / VAT (3 Modes — Applies to Purchases & Sales)
1. **Exclude Tax** (`isTaxIncluded = false`, `taxRate > 0` — *default for raw master selling prices*):
   - `DPP = netAmount`, `VAT = round(DPP * taxRate / 100)`, `Total = DPP + VAT`
2. **Include Tax** (`isTaxIncluded = true`, `taxRate > 0`):
   - `DPP = round(netAmount / (1 + taxRate / 100))`, `VAT = netAmount - DPP`, `Total = netAmount`
3. **No Tax** (`taxRate = 0` — *Non-PKP / tax-exempt transactions*):
   - `DPP = netAmount`, `VAT = 0`, `Total = DPP`

### C. POS Sales
1. `itemSubtotal = (qty * unitPrice) - itemDiscount + tuslah`
2. `subtotal = SUM(itemSubtotal)`
3. `netSales = max(0, subtotal - headerDiscountRp)`
4. Compute `DPP`, `VAT`, and `totalBeforeCc` according to the active tax mode
5. `grandTotal = totalBeforeCc + chargeCc`
6. `changeAmount = max(0, paidAmount - grandTotal)`

---

## 5. API Contract & Auto-Numbering

- **Global prefix:** `/api`
- **Success response (`2xx`):** `{ "statusCode": 200, "msg": "OK", "data": ..., "err": null }`  
  *(Paginated endpoints return `data: { items, meta }`)*
- **Error response (`4xx`/`5xx`):** `{ "statusCode": 400, "msg": "!OK", "data": null, "err": "..." }`
- **Auto-numbering (`Asia/Jakarta`):**
  - POS Sales: `INV/YYYYMM/00001`
  - Purchase Invoices: `PI/YYYYMM/00001`
  - Customer Codes: `YYYY/MM/00001`
