# DMK Mart ERP — Complete Project & Product Documentation

> **DMK Mart ERP — Trading, Distribution & Bookkeeping Platform**
> A production, GST-compliant, multi-company ERP for Indian retail & wholesale trade.
> Single owner · multiple firms · real-time double-entry accounting · dual-stock inventory · B2B tier pricing · B2C POS · full purchase lifecycle · logistics · AI copilot.
>
> ⛔ **PRIVATE & PROPRIETARY — internal DMK Mart software.** Not for public distribution. Search engines and AI/LLM crawlers are blocked via `robots.txt` (disallow-all) and `X-Robots-Tag: noindex`. Licensed exclusively to DMK Mart.

---

## Table of Contents

1. [Product Identity](#1-product-identity)
2. [Design Principles](#2-design-principles)
3. [The Firm Model (GST vs Non-GST)](#3-the-firm-model-gst-vs-non-gst)
4. [Complete Module Guide](#4-complete-module-guide)
5. [Inventory Engine](#5-inventory-engine)
6. [Accounting Engine](#6-accounting-engine)
7. [Security & Access Model](#7-security--access-model)
8. [Hidden Features & Keyboard Chords](#8-hidden-features--keyboard-chords)
9. [Internationalization](#9-internationalization)
10. [Architecture](#10-architecture)
11. [Data Model — 62 Tables](#11-data-model--62-tables)
12. [API Surface](#12-api-surface)
13. [Deployment & Self-Heal Operations](#13-deployment--self-heal-operations)
14. [Development Workflow](#14-development-workflow)
15. [Non-Negotiable Rules](#15-non-negotiable-rules)
16. [Recent Feature History](#16-recent-feature-history)
17. [Documentation Map](#17-documentation-map)

---

## 1. Product Identity

| | |
|---|---|
| **Product** | DMK Mart ERP — Trading, Distribution & Bookkeeping Platform |
| **Market** | Indian retail & wholesale trading firms (Maharashtra-based operations, ₹ INR, IST) |
| **Users** | One owner ("Kunal") + per-firm company accounts + verification/warehouse/sales staff portals |
| **License** | Private & proprietary — single-customer deployment |
| **Compliance** | Indian GST (CGST/SGST vs IGST auto-routing, HSN, GSTIN validation, GSTR-2B reconciliation) |
| **Calendar** | Indian financial years (e.g. 2026-27), every business day locked to **IST (Asia/Kolkata)** — documents created between 00:00–05:30 IST always land in the correct day |

The ERP covers the full trading cycle: **purchase → stock → order → bill → deliver → collect → reconcile**, with real-time books at every step. Nothing is batch-posted: every invoice, receipt, return, payment and expense writes its journal entries the moment it is confirmed.

---

## 2. Design Principles

1. **Firm isolation is absolute.** Every table carries `firmId`. No firm can ever read, list or mutate another firm's customers, products, invoices, stock or books — enforced in every route, not in the UI.
2. **Non-destructive by default.** Deletes are soft (a `DeletedRecord` audit row keeps the full snapshot). Financial records are never destroyed — the only permanent deletes are products in Universal Inventory (owner rule: "only products get deleted, old invoices and every financial/accounting record stay untouched, names printed as-is").
3. **Books are sacred.** No route may alter monetary history without an explicit, logged reversal (credit notes, purchase returns, PO reversal). Reversals post counter-journals; they never edit original rows.
4. **Three-way stock truth.** Book stock (`Product.stockQuantity`), placement (`WarehouseStock`) and the ledger (`InventoryMovement`) must agree. Invariants are checked and self-repaired (see §5).
5. **Self-healing schema.** Production never runs `prisma db push`. Every schema addition ships with a runtime column guard that probes `information_schema` and ALTERs on first request (see §13).
6. **Owner-first UX.** One owner identity, password identifies the firm. Multi-device sessions, single-active-login watchdog, tab-close auto logout — the software behaves like it is sitting in the shop, not in a shared cloud.
7. **Mobile-first, keyboard-fast.** Every screen is responsive with 44px touch targets; power paths (billing, express billing, hidden panels) have keyboard chords and command palette (`Cmd/Ctrl+K`).

---

## 3. The Firm Model (GST vs Non-GST)

Each **Firm** is an isolated company account:

- **Identity**: `firmName`, `firmCode` (unique, used at login), GSTIN (required for GST firms, empty for non-GST), state/stateCode, address, phone/email, bank details + UPI ID (printed on invoices & receipts with a UPI QR).
- **Two tax modes** (`gstMode`): `GST` or `NON_GST`. The mode drives the whole billing surface:
  - **GST firm**: CGST/SGST vs IGST auto-routing by state comparison, HSN on documents, GSTR-2B reconciliation, express billing, negative stocking, GST-only nav items.
  - **NON_GST firm**: zero-tax billing end-to-end, GST fields disabled at creation and greyed in the UI, GST-only reports hidden, express billing disabled, stock cannot go negative.
- **Every firm is born with**: its own Chart of Accounts (seeded), an opening capital journal (Dr CASH/BANK, Cr CAPITAL when opening balances exist), and its own **Warehouse** (details from creation form, "Main Warehouse" fallback). Financial years auto-create when a document crosses into a new FY (`autoCreateFy`).
- **Login credentials**: two doors (see §7). Passwords are resettable from Settings by the owner without the old password (per-firm or bulk-apply to all firms).
- **Firm pricing**: per-firm product price overrides + pricing rules, layered under the global 5-tier party pricing and pack pricing.

---

## 4. Complete Module Guide

The sidebar maps 1:1 to the module list below. Sections collapse; the rail stays minimized on desktop and expands on hover.

### Overview
- **Dashboard** — KPI cards, low-stock strip, recent transactions, receivables/payables snapshot, FY selector, per-firm AI chat panel.

### Sales
| Module | What it does |
|---|---|
| **Fast Billing (B2B)** | Typeahead party + product billing; tier pricing, bulk bill discount (₹ or %), pack pricing (orders auto-split into discounted packs + loose units), CGST/SGST↔IGST routing, credit control (credit-limit barrier + overdue barrier), CASH/UPI/CREDIT settlement with split payments, delivery OTP, per-line and per-bill discounts, A4 tax invoice with UPI QR |
| **B2C Counter (POS)** | Walk-in counter sales — CASH/UPI/CARD only (no credit), buyer directory with visit count & lifetime spend, thermal-friendly receipt |
| **Sales Orders (SO)** | **PDF order ingestion**: upload the party's order PDF → **deterministic parser** (no AI scan) extracts SKUs, quantities and doc prices; SKUs match ERP products exactly; pricing/quantity stay editable; extra products can be added manually. Customer matching by **phone number / name** — existing customer auto-fills the order; unknown customer opens a **prefilled new-customer dialog (Confirm / Edit)** and is saved automatically on confirm. Orders confirm into reserved stock and bill from the order. |
| **Invoice Register** | Full sales register with detail drawer, CSV export, hide-HSN toggle, GST/non-GST aware columns |
| **Sales Returns** | Return against invoice; returned items **auto-quarantine to Damaged Stock**; A4 credit note; one-click "Send to Purchase Return" for vendor-ward returns; roll-form estimate receipts for roll-sold goods |
| **Customers & Buyers** | Party master with tiers, credit limit/days, opening/closing balances, visit history, lifetime spend, sales-member assignment |
| **Receipts** | Customer receipts (CASH/UPI split, UTR), auto-allocation across open invoices, A4 receipt with UPI QR |
| **Recurring Billing** | Templates auto-generate invoices on schedule via an in-process scheduler with a live heartbeat surface in Settings → Automation |
| **Express Billing** *(GST firms only)* | One-shot fast billing screen: plan builder (`buildPlan`) picks lines at party-tier pricing, posts in a single batch, mirrors `Invoice.isExpress` + batch id. **"0-stock products" button** opens a multi-select panel of every product at/below zero (party-tier priced); selected lines join the bill, quantities are editable, totals update live, and posting draws stock into minus (covered later by POs) |

### Logistics
- **Unassigned Orders** — delivered orders waiting for trip assignment.
- **Trip Planner** — build delivery routes/stops from unassigned orders.
- **Trips & Settlement** — trip register, stop completion, cash/UPI settlement reconciliation per trip.
- **Drivers** — driver master with Aadhaar/license/phone records.

### Purchase
| Module | What it does |
|---|---|
| **Purchase Orders** | PO lifecycle **draft → confirm (GRN, stock-in) → cancel (full stock + monetary reversal)**; vendor-scoped product search; staged PDF/AI intake with editable staging (`StagedPurchaseUpload`) |
| **New Purchase Order** | Guided PO creation with per-line GST, vendor bill no/date, received-note |
| **Fast Purchase Order** | Power-user PO screen with company-filtered product search and inline price editing |
| **PO Verification** | Verification staff portal flow — `PoVerification` + line items; staff count what actually arrived, deltas feed GRN |
| **Purchase Returns** | Return to vendor (from PO or standalone), stock + ledger reversal, debit note |
| **Vendor Payments** | Payments with UTR, auto-allocation across open POs, AP view |
| **Vendors** | Vendor master with **"select from existing companies"** picker (company shared across vendor/manufacturer forms) |

### Inventory
- **Products** — master with GST rate, HSN, units, pack definition, 5-tier pricing, alternate name, owner-sheet columns (end category, delivery rate), company sorting; permanent delete allowed only here via Universal Inventory.
- **Stock Levels** — book vs shelf vs placement per warehouse, **DOUBLED_BOOK drift signature** detection (book == shelf ≠ ledger) with guarded self-repair.
- **Stock Movements** — every `InventoryMovement` (LEDGER) with movement types and document links; full audit trail.
- **Stock Transfer** — warehouse-to-warehouse **Stock Transfer Invoices** (numbered, printed, item-level movement), destination product search that never hides cross-firm eligible stock (word-wise relevance ranking, same-company first).
- **Bulk Upload** — CSV/XLSX product import with **dry-run validation** before commit.
- **Low Stock Alerts** — reorder surface with demand-aware thresholds.
- **Firm Pricing** — per-firm price overrides and pricing rules on top of tiers.

### Expenses
- **Record Expense** — categorized expense vouchers with journal posting.
- **Expense Reports** — category roll-ups over any window.

### Finance & Accounting
- **Order Book (Unbilled)** — confirmed orders not yet billed, with aging.
- **Journals** — every `JournalEntry`/`JournalLine`, voucher types (OPENING, SALE, PURCHASE, RECEIPT, PAYMENT, EXPENSE, RETURN, REVERSAL…), balanced-entry enforcement at the engine level.
- **Chart of Accounts** — seeded per firm (CASH, BANK, CAPITAL, SALES, PURCHASE, GST payable, party sub-ledgers…), opening balances editable.
- **Party Ledgers** — customer/vendor ledgers with running balances, receipts/allocations drill-in.
- **Statements** — Trial Balance, P&L, Balance Sheet for any date window.
- **Day Book** — everything posted on an IST day, one screen.
- **AR / AP Aging** — bucketed outstanding by party, invoice- and PO-level aging.
- **GSTR-2B Recon** *(GST firms only)* — import GSTR-2B records and reconcile against local invoices; the nav item itself hides for non-GST firms.

### Documents
- **Tax Invoices (A4)** — multi-page-safe A4 prints with GST on the total, UPI QR payment block, amount in words, hide-HSN option.
- **Estimates** — GST-free estimate slips (auto-mirrored per B2B order + standalone estimates with items).
- **Credit / Debit Notes** — GST-aware note documents for returns and adjustments.

### Intelligence
- **Reports & Exports** — sales/purchase/stock/finance report suite with CSV export.
- **AI Copilot** — dashboard chat over the firm's own numbers; provider settings (owner-managed) persisted in `AiSettings`.
- **Deleted Data** — every soft-deleted row with its snapshot; restore surface.
- **Sales Team** — sales members, targets, order/invoice attribution (`salesMemberId` across invoices, receipts, orders).
- **Warehouse Team** — warehouse workers, pick tasks (`PickTask`/`PickTaskItem`), scanning flow.
- **Settings** *(hidden section)* — opens **only** via the admin chord `Ctrl+Space+S` (see §8): firm profile, tax mode, bank/UPI, invoice prefix, FY automation, pricing, password reset, backups, automation heartbeats, AI provider, shortcut manager, data restore.

---

## 5. Inventory Engine

### The three-way stock truth

| Layer | Table | Meaning |
|---|---|---|
| **BOOK** | `Product.stockQuantity` | The sellable headline number used by guards and billing |
| **PLACEMENT** | `WarehouseStock` | Physical rows per product × warehouse (sellable + damaged pools) |
| **LEDGER** | `InventoryMovement` | Append-only movement log; the sum equals BOOK |

Invariants enforced across the codebase:

- `Σ PLACEMENT rows == BOOK` — the warehouse-mirror keeps placement rows in lock-step with every book delta (sales, GRN, returns, transfers, adjustments).
- `Σ LEDGER == BOOK` — every book change writes a movement row.
- **DOUBLED_BOOK** signature = `book == shelf ≠ ledger` — the exact doubling bug class that once hit production; a guarded in-app self-heal repairs it (verification → backup → delete fake `ADJUST-` rows → recompute → `OPENING-FIX` → re-verify to zero).
- **Negative stocking (GST firms only)**: billing past zero is allowed and the book dips into minus (customers' urgent orders are never refused); the purchase order later covers it. Placement rows and the Σ==book invariant hold even in minus. NON_GST firms keep the hard sellable-stock guard.
- **Dual pools**: sellable stock vs **Damaged Stock** quarantine — sales returns flow into damaged, never back to sellable without an explicit adjustment.

### Universal Inventory & integrations

`/inventory` is the platform-level Universal Inventory side: product catalog across firms, integration portals (`IntegrationPortal`), per-portal sync heartbeats and a durable `SyncLog` audit trail, scheduler-driven auto-sync (`InventorySyncSetting`), PO↔stock sync pipeline, warehouse-worker auth (`InventoryAuth`, `WarehouseWorker`), pick tasks, and the only place products can be permanently deleted.

---

## 6. Accounting Engine

- **Double-entry, always balanced.** `postJournal` rejects unbalanced entries at the engine level (`ERR_JOURNAL_UNBALANCED`).
- **Per-firm COA** seeded at firm creation; sub-ledger style party accounts.
- **IST-locked day windows** — `startOfDay/endOfDay/fyRange/istDayKey` anchor to IST midnight (`+05:30`), never the server clock; documents created 00:00–05:30 IST belong to the right day and FY.
- **Auto financial years** — crossing into a new FY creates the FY row on the fly when the firm allows it.
- **Reversals, never edits** — returns, notes and PO cancellations post counter-journals referencing the original document. The one sanctioned exception flow: legacy cancelled-PO stock+monetary reversals executed via the ops maintenance channel, explicitly authorized by the owner.
- **Statements derive, never store** — TB/P&L/BS compute from journals at request time; aging computes from invoices/POs minus allocations.
- **Latency-tolerant transactions** — all multi-statement writes go through `dbTx` (maxWait 30s, timeout 30 min) because production talks to a remote SQL server over WAN; a PO create legitimately runs 5–7s.

---

## 7. Security & Access Model

### Login doors (dual-gate)

| Door | Route | Credential | Notes |
|---|---|---|---|
| **Owner portal** | `POST /api/v1/auth/owner-login` | username `Kunal` + per-firm password | The password IS the firm pick; matches against **hashed** `ownerPassword`; ambiguous legacy accounts disambiguated by last-used firm |
| **Company account** | `POST /api/v1/auth/login` | firmCode + password | Plain-compared `loginPassword` (the "company gate") |

- Password resets from Settings require an **OWNER** session (server-enforced 403 otherwise), update **both** doors atomically, enforce 4–64 chars, and check password uniqueness within the firm.
- **Sessions**: `PlatformSession` rows (token = row id, role, portal, firmId). API auth via `x-session-token` header. A `SessionGuard` watchdog on the client implements the **single-active-login rule** — signing in elsewhere signs this device out.
- **Staff portals**: verification staff (`VerificationStaff`), warehouse workers, sales members — separate portals, role-gated APIs (`assertFirmScopedSession`, sales-role 403s on mutating endpoints).

### Tab-close auto logout (whole software)

`tab-session.ts` mirrors the session token into `sessionStorage` (per-tab). On app-shell boot: a persisted session **without** its mirror means the tab or browser (Chrome/Edge/Alt+F4) was closed → **auto sign-out**. Refresh and multi-tab workflows are unaffected (mirror survives refresh, is wiped on close). Closing any browsing platform therefore always ends the working firm's session.

### Hidden firms — the visibility system (Ctrl+Space+H)

Purpose: hide non-GST firms completely (e.g. off-book entities) with zero trace and zero data risk.

- **Only non-GST firms can ever be hidden.** The visibility API filters `gstMode: "NON_GST"` and rejects anything else with *"GST firms cannot be hidden"*. A boot-time invariant repair force-unhides any row that is hidden while not classified non-GST — **GST firms are always visible**, enforced even against external database manipulation.
- **Pure visibility flag.** Hiding flips `Firm.isHidden` only — no customer/product/invoice/ledger row of the firm is read, modified or deleted. Unhide restores the firm exactly as it was.
- **Total login invisibility.** Hidden firms vanish from the public directory (`/auth/accounts`), the firm list, and the owner door; their sign-ins fail with the **same generic wrong-password error** — nothing reveals the account exists.
- **The way back is a GST firm.** Managing visibility requires an active GST-firm session (server-enforced 403 for non-GST sessions): sign in to any GST firm → `Ctrl+Space+H` → unhide.
- **Settings filtering** follows the same rule — non-GST-specific surfaces stay out of a GST firm's settings view.
- **Self-heal columns.** `Firm.isHidden` / `Firm.gstMode` are added automatically on first request after a production deploy (the missing-column state once made the login panel look like "the whole database hidden" — the guard now prevents that class of outage; no data was or can be lost).

---

## 8. Hidden Features & Keyboard Chords

All chords are admin-reconfigurable in Settings (shortcut manager with capture mode). The base chord is `Ctrl + Space` with a suffix letter:

| Chord | Opens | Notes |
|---|---|---|
| `Ctrl+Space, S` | **Settings** | Settings has no sidebar entry and no palette row — it is a hidden, owner-only section |
| `Ctrl+Space, U` | **Universal Inventory** | Navigates to the `/inventory` platform side |
| `Ctrl+Space, H` | **Hide-firms panel** | Non-GST visibility management (rules in §7); requires a GST-firm session to act |
| `Cmd/Ctrl + K` | **Command palette** | Full view + action launcher |

Chord engine details: a base press that forks into suffixed actions holds a short pending window; the suffix fires it, release/timeout falls back to a shared no-suffix action. `shortcutsCaptureActive` silences the engine while the manager records a new combo.

---

## 9. Internationalization

Three languages with instant switching (header toggle): **English (EN, canonical)**, **Hindi (HI)**, **Marathi (MR)**.

- Dictionary keys derive from the EN dict; HI/MR cover the full surface with EN fallback for any gap.
- Interpolation (`{name}`, `{n}`) supported everywhere, including toasts and dialogs.
- Currency, number and date formatting is India-first (`font-money`, ₹, IST) regardless of language.

---

## 10. Architecture

```
Next.js 16 (App Router, standalone build)
├─ src/app/api/v1/**        ERP API — 194 route files, force-dynamic everywhere
├─ src/app/api/universal/v1  Universal Inventory platform API (portals, sync)
├─ src/components/erp/**     ERP shell: sidebar, app-shell, session guard,
│  └─ views/**               46 view modules (one per sidebar screen)
├─ src/components/auth/**    Login gate (owner + company doors, firm creation)
├─ src/components/inventory  Universal inventory UI
├─ src/components/verify     Staff verification portal
├─ src/app/api/v1/_lib       Shared server kit (see below)
├─ src/lib                   journal engine, gst math, i18n, scheduler,
│                            shortcut combos, tab-session, api-client
└─ prisma/                   schema.prisma (MySQL) + schema.sqlite.prisma (dev)
```

**Stack**: Next.js 16 + TypeScript (strict), Tailwind CSS 4 + shadcn/ui (New York) + Lucide, Prisma ORM, **MySQL/MariaDB in production** (Hostinger, utf8mb4_unicode_ci — migrated from Neon PostgreSQL, 26,142 rows verified identical) and **SQLite for local dev** (`db/custom.db`), Zustand (client state) + TanStack Query (server state), z-ai-web-dev-sdk for AI features (backend only), jspdf/html2canvas for exports, xlsx/jszip for bulk files, recharts for visuals.

**Server kit (`src/app/api/v1/_lib`)**: `BusinessError` + `handleApiError` (structured error codes, DB-unreachable mapping to a clean 503), `ok()/fail()` envelopes, `resolveFirm` (60s TTL firm cache + lazy column guards), `assertActiveSession`/`assertFirmScopedSession` (session + firm isolation), double-entry `postJournal`, invoice/PO/salesReturn mutation kernels, warehouse-mirror, staged-upload engines, and the family of self-heal column guards.

**Client kit**: `apiGet/apiPost` with `ApiError` codes, toasts for every mutation, skeleton loading states, `useErpStore` (view, active firm, sidebar), per-firm cache invalidation after writes.

---

## 11. Data Model — 62 Tables

| Domain | Models |
|---|---|
| **Platform & firms** | Firm, FinancialYear, AppSettings, PlatformSession, DeletedRecord |
| **Catalog & pricing** | Product, FirmProductPrice, PricingRule |
| **Parties** | Customer, Vendor, SalesMember, WarehouseWorker, VerificationStaff |
| **Stock** | Warehouse, WarehouseStock, InventoryMovement, StockAdjustment, StockTransferInvoice, StockTransferInvoiceItem |
| **Sales** | Invoice, InvoiceLineItem, SalesOrder, SalesOrderItem, Estimate, EstimateItem, SalesReturn, SalesReturnItem, CustomerReceipt, ReceiptAllocation, ExpressPlan, RecurringTemplate, RecurringTemplateItem, StagedOrderUpload, StagedItem |
| **Purchase** | PurchaseOrder, PurchaseOrderItem, PurchaseReturn, PurchaseReturnItem, VendorPayment, PaymentAllocation, StagedPurchaseUpload, StagedPurchaseItem, PoVerification, PoVerificationItem |
| **Compliance** | Gstr2bRecord |
| **Books** | ChartOfAccount, JournalEntry, JournalLine, LedgerEntry |
| **Logistics** | DeliveryRoute, Trip, TripStop, TripSettlementEntry |
| **Expenses** | ExpenseCategory, ExpenseVoucher |
| **Universal inventory / integration** | IntegrationPortal, SyncLog, InventorySyncSetting, InventoryAuth, PickTask, PickTaskItem |
| **AI** | AiSettings |

Key relationships: every business row carries `firmId`; invoices ↔ customers ↔ receipts through allocation tables; POs ↔ GRN/returns through verification and return items; products ↔ warehouses through `WarehouseStock`; every stock delta has an `InventoryMovement`.

---

## 12. API Surface

All ERP routes live under `/api/v1/**` (`force-dynamic`, session-guarded, firm-scoped). 194 route files across:

`ai` · `auth` (accounts, login, owner-login) · `backup` · `customer-receipts` · `customers` · `dashboard` · `db-setup` · `deleted-data` · `estimates` · `expenses` · `express-billing` · `finance` · `firm-prices` · `firms` (incl. `password-reset`, `visibility`) · `gstr2b` · `inventory` (auth, sync, integrations, movements, transfers) · `invoices` · `ledger` (aging, statements, daybook) · `logistics` · `maintenance` · `meta` · `products` · `purchase-orders` (incl. `staged`) · `purchase-returns` · `recurring` (scheduler) · `reports` · `sales-orders` (incl. PDF staging/parse) · `sales-returns` · `sales-team` · `seed` · `settings` · `stock` · `vendor-payments` · `vendors` · `verification` · `warehouse` — plus the Universal Inventory API at `/api/universal/v1/**`.

Conventions: JSON envelope `{ ok, data }` / `{ ok:false, error, code }`; writes validate firm ownership server-side; money in ₹ with `round2`; every mutating route invalidates the firm cache.

---

## 13. Deployment & Self-Heal Operations

**Production pattern**: the bundle ships the Prisma schema but the host **never runs `prisma db push`**. Schema additions reach production through **runtime column guards** — memoized `information_schema` probes + `ALTER TABLE` on first request, fired from the cold-start warmup in `lib/db.ts` and awaited on hot paths. Guards exist for: finance split columns, firm payment columns, firm login column, express billing columns, owner-sheet product columns, vendor company column, staged price columns, invoice discount columns, sales-return columns, **firm visibility columns (`isHidden`/`gstMode` + GST-always-visible invariant)**.

**Data safety operations** (owner-authorized only):
- JSON backup envelope per firm (firm profile, masters, documents, allocations, journals, inventory trail, GSTR-2B) from Settings → Data & Backup.
- Deleted-data audit + restore.
- Stock-doubling repair pipeline (verify → backup → delete fake adjustments → recompute → verify zero).
- Ops maintenance channel: guarded SQL execution for production fixes (used for the doubling repair and legacy cancelled-PO reversals).

**Environment**: `DATABASE_URL` (MySQL in production, `file:` SQLite in dev), AI provider keys. Multiple schema variants maintained: `schema.prisma` (MySQL), `schema.sqlite.prisma` (dev), `schema.postgres.prisma` (legacy).

**Scripts**: `dev` (port 3000, logs to `dev.log`) · `build`/`start` (standalone) · `lint` · `db:push` · `db:push:dev` · `db:generate` · `db:migrate` · `db:reset`.

**Repos**: `dmkmart/dmkmarterp` and `Ishwar-Mule-Main/DMK-Mart` (origin) — both kept in sync on `main`.

---

## 14. Development Workflow

1. `bun run dev` — dev server on port 3000 with SQLite (`db/custom.db`); logs stream to `dev.log` (read the tail for errors).
2. `bun run lint` — ESLint gate before every commit.
3. Schema change loop: edit `prisma/schema.prisma` → `bun run db:push` (dev) → code → verify golden path in a real browser (login → module → mutation → data shown), not just a clean build.
4. Production change loop: schema addition **must** ship with a runtime column guard + warmup wiring; write paths must go through `dbTx`; verify the guard on the production host after deploy (first request adds the column).
5. Never edit monetary history directly; every fix to books is a posted journal or an explicitly authorized, backed-up, verified SQL operation.

---

## 15. Non-Negotiable Rules

1. **Never destroy monetary data.** Financial records are immutable; corrections are posted reversals. (Only exception path: owner-authorized SQL operations with backup + verification.)
2. **Firm isolation always.** No cross-firm reads or writes, ever.
3. **Hidden-firm data safety.** Hide/unhide is a pure flag — the firm's data must remain byte-identical through hide, unhide, and any number of cycles.
4. **GST firms stay visible and working.** Only non-GST firms can be hidden; the invariant is self-repaired at boot.
5. **Soft delete by default**; permanent deletes limited to products via Universal Inventory.
6. **Private software.** No public distribution, no crawler access, no demo data leaves the deployment.
7. **IST everywhere.** Day windows, FY boundaries, aging buckets — all anchored to Asia/Kolkata.

---

## 16. Recent Feature History

| Commit | Feature |
|---|---|
| `f7ca0b1f` | Hidden-firm columns self-heal — fixed the production "all firms hidden" crash class (missing columns on deploy); GST-firms-always-visible invariant; GSTIN badge in the hide panel (EN/HI/MR) |
| `5434b7b1` | Negative stocking (GST firms) with latent NaN-bug fix; Express Billing 0-stock product panel; tab-close auto logout via sessionStorage mirror; hidden non-GST firms (Ctrl+Space+H) |
| `09f225de` | Sales orders: deterministic PDF order parser replaces AI deep-scan as primary engine |
| `ca9bbd73` | Sales orders: exact PDF ingestion — SKU extraction, doc prices, auto customer popup (prefill + confirm/edit) |
| `6ee53273` | Settings: direct password reset for all firms (no old password), per-firm or bulk |
| `b53d1b56` | Vendor company picker + PO company-scoped search + sales return receipt (A4 + roll) + doubling repair SQL |
| `9e14f472` | PO hard-delete with full reversal + Stock Transfer Invoice system + destination search fix |
| earlier | Firm-warehouse-product ownership audit, real-time consistency checks, ops maintenance channel, doubling self-heal, universal inventory integrations |

---

## 17. Documentation Map

| File | Contents |
|---|---|
| `README.md` | Install, first login, VPS/Docker/cloud deployment, env vars, npm scripts, project structure |
| `PROJECT.md` | This document — product & engineering bible |
| `PRODUCTION.md` | Production operations notes |
| `CHANGELOG.md` | Version history |
| `worklog.md` | Task-by-task engineering log |
| `docs/FIRM-WAREHOUSE-PRODUCTS-AUDIT-2026-12-01.md` | Firm→warehouse→product ownership audit |
| `SECURITY.md` / `CONTRIBUTING.md` / `CODE_OF_CONDUCT.md` / `LICENSE` | Governance |
