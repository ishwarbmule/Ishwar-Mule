# DE-CPM — Complete Product & Project Documentation

**DE-CPM (Domain Expansion — Construction Project Management)**
*"One system for the site, the ledger and the file."*

| | |
| --- | --- |
| **Product** | DE-CPM — Construction Project Management Software |
| **Company** | Domain Expansion (proprietary concern of Ishwar Mule, Founder & CEO) |
| **Location** | Kolhapur, Maharashtra, India |
| **Contact** | ishwar@domainexpansion.in · +91 95294 33664 · domainexpansion.in |
| **GSTIN** | 27DSRPM4459M1ZQ |
| **Stack** | Next.js 16 (App Router) · TypeScript 5 · Prisma ORM · SQLite (Neon Postgres optional) · Tailwind CSS 4 · shadcn/ui |
| **Status** | Fully working prototype + three saleable editions (Live Demo / One-Time License / Subscription Cloud) |
| **Document version** | 1.0 — full product reference (whole project, whole product) |

---

## Table of Contents

1. [What is DE-CPM?](#1-what-is-de-cpm)
2. [The problem it solves](#2-the-problem-it-solves)
3. [Design principles](#3-design-principles)
4. [People, roles & the 9 portals](#4-people-roles--the-9-portals)
5. [The 5 saleable apps (client deliverable)](#5-the-5-saleable-apps-client-deliverable)
6. [Firm modes — GST & Non-GST](#6-firm-modes--gst--non-gst)
7. [Languages — English, Hindi, Marathi](#7-languages--english-hindi-marathi)
8. [The 47 working sections — complete reference](#8-the-47-working-sections--complete-reference)
9. [The material-to-money pipeline (6 stages)](#9-the-material-to-money-pipeline-6-stages)
10. [Money, billing & compliance deep-dive](#10-money-billing--compliance-deep-dive)
11. [Reports, MIS & Project PPT generation](#11-reports-mis--project-ppt-generation)
12. [Shiv — the built-in AI assistant](#12-shiv--the-built-in-ai-assistant)
13. [Platform experience](#13-platform-experience)
14. [Technical architecture](#14-technical-architecture)
15. [The data model (50+ Prisma models)](#15-the-data-model-50-prisma-models)
16. [API surface (40+ route groups)](#16-api-surface-40-route-groups)
17. [Security model](#17-security-model)
18. [Editions, licensing & the Super Admin panel](#18-editions-licensing--the-super-admin-panel)
19. [Commercial pricing summary](#19-commercial-pricing-summary)
20. [Demo dataset & credentials](#20-demo-dataset--credentials)
21. [Deployment & operations](#21-deployment--operations)
22. [Repository map](#22-repository-map)
23. [Downloadable assets catalog](#23-downloadable-assets-catalog)
24. [Roadmap (proposed)](#24-roadmap-proposed)
25. [License, legal & disclaimers](#25-license-legal--disclaimers)

---

## 1. What is DE-CPM?

DE-CPM is a **role-scoped construction project management system** built around one
discipline:

> **One firm, one project, its own data — nothing ever mixes.**

It unifies the three worlds of an Indian construction firm that usually live in three
different places (a register at the site gate, a ledger in the accountant's Excel, and
a pile of files in the office):

- **The site** — hazri (labor attendance), machinery logbooks, gate & weighbridge,
  daily work diary, site photos, progress, petty cash
- **The ledger** — material pipeline with vendor partners, GRN 3-way matching, vendor
  invoices & payments, client RA bills & vasuli, P&L, WIP, bank & cash, payroll
- **The file** — government file movement tracking, retention money & EMD vault,
  document vault, GST filing registers, TDS, tax calendar

After signing in, the whole screen becomes a **project gate** — every module then
operates strictly inside the selected project's scope. The product ships as **two demo
firms** — *Domain Expansion* (GST-registered) and *Domain Expansion 2* (Non-GST, where
no GST vocabulary ever appears) — with complete data isolation between them.

**Headline numbers**

| Metric | Value |
| --- | --- |
| Working admin sections | **47** |
| Role portals / team apps | **9** (each with its own login URL) |
| Firm tax modes | **2** (GST / Non-GST) |
| Languages | **3** (English, हिंदी, मराठी) |
| Database models | **50+** |
| Saleable editions | **3** (Live Demo, One-Time License, Subscription Cloud) |
| Demo showcase projects | Skyline Tower ₹182 Cr · NH-48 ₹96 Cr · Metro U-4 ₹58 Cr |

---

## 2. The problem it solves

Construction firms in India leak money in five predictable places — DE-CPM closes each
one:

1. **Ghost mazdoor (phantom labor).** Paper hazri registers are inflated; the firm pays
   for workers who never came. DE-CPM's *Labor & Mistri Hazri* module ties every gang
   to a named category, shift and entered-by account, with the manager's approval on
   top — the attendance that reaches payroll is the attendance a manager signed.
2. **Diesel theft ("JCB diesel ka raaz").** Machine fuel is siphoned between the pump
   and the tank. The *Machinery Logbook* records hours, km and diesel per shift and
   surfaces the deviation per machine per operator, so the same JCB that somehow drank
   40 L for 4 hours of work gets flagged the same day.
3. **Entry-ek-baar failure (double entry).** The gate register, the store book and the
   accountant's ledger each get their own handwritten copy of the same transaction —
   three chances to disagree. DE-CPM enters the material once (request → dispatch →
   receipt → approval) and the money posts itself into Finance automatically.
4. **PO se payment fog.** Vendor bills arrive without a PO reference, get paid on
   memory, and disputes follow. *Rate Contracts & POs*, *GRN & 3-Way Matching* and
   *Vendor Payment Management* force the PO → GRN → invoice chain before a rupee moves.
5. **Boss-ka-one-pager vacuum.** The owner asks "kya chal raha hai?" and gets a
   40-page WhatsApp scroll. The *Executive MIS Reports* center and the one-click
   *Project Report PPTs* produce the one-pager: contract value, billed, received,
   outstanding, net position — per project or whole firm.

Plus the compliance layer most firms do manually: GSTR-1/3B/9 preparation, ITC
reconciliation, TDS registers, and the government *file movement* tracker that knows
exactly which clerk's desk the RA bill is lying on this week.

---

## 3. Design principles

| Principle | What it means in the product |
| --- | --- |
| **One firm, one project, its own data** | Every API query carries `firmId`; project-scoped modules resolve the active `projectId` from the session's project gate. No cross-project or cross-firm view exists. |
| **Project gate** | After sign-in the whole screen becomes a project picker. Every module then operates strictly inside that project's scope. |
| **Financial blindness** | `SITE_ENGINEER`, `SUPERVISOR` and `MACHINE_OPERATOR` roles are stripped of all monetary fields **at the server edge** — not merely hidden in the UI. Field roles never see a rupee of pricing. |
| **A separate URL for every team** | Each of the 9 portals signs in at its own URL. Credentials belonging to another team are rejected with a "wrong portal" hint and never count toward the lockout counter. |
| **Vendor is a first-class user, not a login to share** | Vendors get their own app, their own signed cookie, and see only their own deliveries and payments. |
| **Analysts see money, nothing else** | The Reports & Analysis portal is read-only and monetary-only — it cannot touch site data. |
| **Everything is audited** | Logins, lockouts, account changes, firm/project edits, vendor access grants and approvals are recorded immutably in the audit trail. |
| **Real software, three skins** | One codebase, three saleable editions with separate databases, separate session cookies and separate login URLs — demo data can never leak into a paid edition. |

---

## 4. People, roles & the 9 portals

Nine role portals, each with its own sign-in URL and its own focused feature set.
Focused portals are **server-enforced** — the API rejects accounts that belong to
another portal.

| # | Portal | URL | Who | What they get |
| --- | --- | --- | --- | --- |
| 1 | **Sign-in hub** | `/login` | Any team account + vendor tab | Password chooses the firm; portal directory with all 9 doors |
| 2 | **Admin Panel** (separate console) | `/login/admin` | CEO / firm owner only | Team accounts, vendor app access, firm details, project details, security |
| 3 | **Reports & Analysis** | `/login/analyst` | CPM Analyst only | Read-only monetary console — one project, several projects, or the whole firm |
| 4 | **Vendor Partner App** | `/login/vendor` | Vendors | Delivery requests, dispatch with photos & invoice, payment history |
| 5 | **Site Engineer App** | `/login/site-engineer` | Site Engineers | Tasks, hazri, progress photos, material receipts (pricing-blind) |
| 6 | **Project Manager App** | `/login/manager` | Managers | Workbench, attendance oversight, approvals, procurement follow-up |
| 7 | **Supervisor App** | `/login/supervisor` | Supervisors | Task execution, hazri entry support, gate log |
| 8 | **Machine Operator App** | `/login/operator` | Operators | Shift start/stop, machine logbook (hours + diesel), assigned tasks |
| 9 | **Finance / Auditor logins** | `/login/finance` · `/login/auditor` | Finance / Accounts · Auditors (read-only) | Ledger, vendor payments, banking · audit desktop |

Internal roles in the database: `CEO`, `MANAGER`, `SITE_ENGINEER`, `SUPERVISOR`,
`MACHINE_OPERATOR`, `FINANCE`, `AUDITOR` — plus external `VENDOR` accounts, the
`CPM Analyst` portal account, and the Cloud `SAAS_OPERATOR` (super admin) who is not a
firm user at all.

Every portal **installs to the phone's home screen as its own app** (per-portal PWA:
own name, own icon, bottom-tab navigation) — no app store needed. This is also how the
five saleable mobile apps are delivered for **Android and iOS** (see §5 and §19).

### The separate Admin Panel (`/login/admin`)

The firm owner's control room, kept apart from day-to-day operations:

- **Team Accounts** — create, edit, delete, activate/deactivate any account; set the
  access level (role); reset passwords; tick exactly which projects an operational
  member may enter.
- **Vendor Access** — grant or revoke a vendor's Vendor App login; reset credentials.
- **Firm Details** — edit firm name, GSTIN/PAN, state, address (tax treatment is fixed
  at registration by design).
- **Project Details** — correct anything on a project: client, contacts, contract
  value, dates, category, status.
- **Security** — self-service password change (available to every member in Settings),
  scrypt-hashed passwords, signed 12-hour sessions, 5-attempt lockout, immutable audit
  trail.

### The Reports & Analysis portal (`/login/analyst`)

A dedicated, read-only monetary console for the analyst account. Pick **one project,
several projects, or the whole firm** — the console aggregates exactly that scope:
contract value, billed, received, outstanding receivables, vendor invoicing & payments,
PO commitments, net position, monthly income/expense trend and category mixes
(Recharts visualizations).

---

## 5. The 5 saleable apps (client deliverable)

The client-facing commercial offer packages DE-CPM as **the main web platform plus five
mobile applications**, each delivered for **Android and iOS** as installable per-portal
PWA apps (own name, icon, bottom tabs; native wrappers can be added later — see
§24). This is the ₹2,20,000 scope split in §19.

### 5.1 Admin App (Owner / CEO)

The owner's pocket control room.

- Full workspace: Dashboard, Approvals Queue, all 47 sections with pricing visible
- Team account management: create/edit/deactivate, role assignment, per-project access
  ticks, password resets
- Vendor App access: grant/revoke vendor logins, reset vendor credentials
- Firm details & project details editors
- One-approval material flow: a single approval closes a material request and posts
  its money straight into Finance & Accounting
- Security center: password change, audit trail review
- Alerts & notifications for every money event (request approved, dispatch arrived,
  invoice due, subscription status)

### 5.2 Site Engineer App

The field officer's daily driver — **pricing-blind by design**.

- Daily Workbook: work done, labor used, machine hours, photos — the site's diary
- Labor & Mistri Hazri: gang-wise attendance entry with categories and shifts
- Material Receipt & Issue: receive dispatched material, photograph unloading, confirm
  arrival — no rates, no invoice amounts, ever (server-enforced)
- Site Progress & Photos: progress entries plus a dated photo timeline
- Task Broadcast: receive, execute and update tasks; verification requests
- Gate support: vehicle arrival photos for the Gate & Weighbridge log
- Bottom-tab navigation, installable PWA on Android & iOS

### 5.3 Machine Operator App

For every JCB, poclain, roller and batching plant operator.

- Shift start/stop with machine selection
- Machine Logbook: hours, km and diesel per shift — the fuel-deviation record
- Assigned tasks and shift status
- Own entries only; deviation is computed and flagged for the manager, not the operator
- Installable PWA on Android & iOS

### 5.4 Manager App

The site manager's oversight cockpit.

- Attendance oversight: approve/correct hazri before it reaches payroll
- Task Broadcast: create, broadcast and chase tasks
- Approvals: material requests and site decisions in one queue
- Procurement follow-up: request status from raise to receipt
- Site progress review with photo evidence
- Installable PWA on Android & iOS

### 5.5 Vendors App (Vendor Partner App)

The vendor sees only his own world — his own signed session, his own data.

- Requests: material requests addressed to the vendor, with notifications
- Dispatch declaration: vehicle details, vehicle photos, material photos and the
  invoice upload
- Delivery history: everything sent, per site, per project
- Payment visibility: invoice status and payments received against his own bills
- Installable PWA on Android & iOS

*(The platform also ships four additional portals beyond the five saleable apps —
Supervisor, Finance, Auditor and the Analyst console — included in the main software.)*

---

## 6. Firm modes — GST & Non-GST

DE-CPM ships **two firm tax modes**, selected at registration and fixed by design:

| | **GST mode** (e.g. *Domain Expansion*) | **Non-GST mode** (e.g. *Domain Expansion 2*) |
| --- | --- | --- |
| Registration | GSTIN + PAN captured | PAN optional; exemption reason & reference recorded |
| Tax vocabulary | Full GST everywhere | **No GST vocabulary ever appears** — the Tax & Compliance group (GST Filing, ITC Register, Tax Calendar) is *hidden entirely* |
| Billing | Tax invoices with GST breakup | Plain invoices without tax lines |
| Filing support | GSTR-1, GSTR-3B, GSTR-9 preparation centers | Not shown |
| Data isolation | Complete — one firm's data never renders inside the other's session | Same |

This mirrors the real market: a large share of small contractors and suppliers run
Non-GST, and showing them GST screens destroys trust in the demo.

---

## 7. Languages — English, Hindi, Marathi

- Full UI switcher across **every portal**: English, हिंदी, मराठी.
- **Pass-through dictionary design**: the English UI string itself is the dictionary
  key — any string not yet translated simply stays English, so the app never breaks or
  shows raw keys.
- Choice persists in localStorage (`decpm-lang`) and is mirrored onto `<html lang>`
  so Devanagari font stacks kick in.
- Dictionary modules: `dict-common`, `dict-portals`, `dict-admin`, `dict-sections`,
  `dict-sections2`, `dict-auto`.

---

## 8. The 47 working sections — complete reference

All sections live in the admin/owner workspace, are project-gated, role-filtered and
firm-isolated. Grouped exactly as the product presents them.

### 8.1 Daily Site Operations (7)

| Section | What it does |
| --- | --- |
| **Daily Workbook** | The site's daily diary — work done, labor deployed, machine hours, photos; feeds both progress and money. |
| **Task Broadcast** | Broadcast tasks to any team member; status tracking from assigned → done; verification requests. |
| **Material Receipt & Issue** | Material requests with vendor selection, receipts at site, issue to work fronts; photos at every step. |
| **Gate & Weighbridge Log** | Vehicle entry/exit register, weighbridge slips, driver & vehicle photos — the site gate's memory. |
| **Labor & Mistri Hazri** | Gang-wise labor attendance with categories and shifts — the anti-ghost-mazdoor register. |
| **Machinery Logbook** | Per-machine shift log: hours, km, diesel — surfaces fuel deviation per machine per operator. |
| **Site Petty Cash** | Site-level small expenses with limits, entered at site, approved at office. |

### 8.2 Projects (6)

| Section | What it does |
| --- | --- |
| **Project Hub** | The gate: pick the project; every module then operates inside its scope. |
| **New Project** | Create a project — client, contacts, contract value, dates, category, status. |
| **Site Progress & Photos** | Progress entries plus a dated photo timeline from engineers and visitors. |
| **Custom Milestone Tracker** | Milestones with weights, % complete and dates. |
| **Sub-Contractor Management** | Subcontractors, their work, and their bills. |
| **Team & Project Assignment** | Who works on which project; per-project access ticks. |

### 8.3 Vendors & Procurement (5)

| Section | What it does |
| --- | --- |
| **Requirements & Masters** | Material / labor / machinery masters and project requirements (BOQ). |
| **Vendor Master Directory** | All vendors with categories, contacts, app-access status. |
| **Rate Contracts & POs** | Purchase orders and rate contracts — the paper behind every payment. |
| **GRN & 3-Way Matching** | Goods Receipt Notes matched against PO and invoice — the 3-way check. |
| **Vendor Invoices & Matching** | Vendor bills matched to POs/GRNs and posted to the ledger. |

### 8.4 Vendor Payments (1)

| Section | What it does |
| --- | --- |
| **Vendor Payment Management** | Payment scheduling, TDS deduction, payment history per vendor. |

### 8.5 Client Billing & Vasuli (5)

| Section | What it does |
| --- | --- |
| **RA Bills & Invoices** | Running-account bills to clients with item breakup. |
| **Receivables Aging** | Who owes what, how old — 30/60/90 buckets. |
| **Govt File Movement Tracker** | Which desk holds the RA bill / government file this week — the file's journey. |
| **Client Receipts & TDS Certificates** | Money received against bills plus TDS certificate records. |
| **Retention Money & EMD Vault** | Retention % held, EMD and deposit positions, releases due. |

### 8.6 Finance & Accounting (7)

| Section | What it does |
| --- | --- |
| **Project-wise P&L** | Profit & loss per project — income, expense, net position. |
| **Work-In-Progress (WIP) Tracker** | WIP valuation across projects. |
| **Advances, EMD & Deposits** | Advances given/taken, EMD and deposit ledger. |
| **Bank & Cash Management** | Cash book and bank book with running balances. |
| **Scrap & Waste Income** | Scrap sales — the income nobody records. |
| **Staff Payroll** | Salaries tied to approved attendance. |
| **Daybook / Journal Entries** | Journal entries with ledger posting. |

### 8.7 Tax & Compliance (4 — GST firms only)

| Section | What it does |
| --- | --- |
| **GST Filing (GSTR-1, 3B, 9)** | Filing-ready summaries for the three returns. |
| **ITC Reconciliation Register** | Input tax credit reconciled vendor-wise. |
| **TDS Deducted & Payable** | TDS deducted on payments, payable positions, certificate tracking. |
| **Tax Calendar** | Due-date calendar for all filings. |

*(This entire group is hidden for Non-GST firms.)*

### 8.8 Banking & Loans (3)

| Section | What it does |
| --- | --- |
| **Bank Account Register** | All firm bank accounts with signatory and balance detail. |
| **Loan Management** | Machinery/project loans: lender, amount, schedule. |
| **EMI Calendar & Alerts** | Every EMI on one calendar with alerts. |

### 8.9 Reports & Analytics (5)

| Section | What it does |
| --- | --- |
| **Executive MIS Reports** | The boss's one-pager: contract value, billed, received, outstanding, net. |
| **All Financial Reports** | Financial report center. |
| **All Operational Reports** | Operational report center. |
| **Export Center** | Export everything to CSV/Excel for the CA. |
| **Project Report PPTs** | Design-aligned PowerPoint reports generated from each project's media library (5 templates). |

### 8.10 Top-level (4 + consoles)

| Section | What it does |
| --- | --- |
| **Dashboard** | Firm-wide health at a glance. |
| **Approvals Queue** | The owner's pending decisions — one approval closes a request and posts its money. |
| **Document Vault** | All documents with folders and permissions. |
| **Alerts & Notifications** | Every event that needs eyes, in one stream. |
| **All Accounts & Logins** | Team account management (shared engine with the Admin Panel). |
| **Firm Profile & Preferences** | Firm identity and preferences. |

---

## 9. The material-to-money pipeline (6 stages)

The product's signature flow — one entry, six stages, money posts itself:

```
1. REQUEST      Admin or Site Engineer raises a material request, SELECTING THE VENDOR.
2. ACCEPT       The vendor gets the request in the Vendor App with a notification and ACCEPTS it.
3. DISPATCH     The vendor declares vehicle details and UPLOADS vehicle photos,
                material photos AND the invoice.
4. TRANSIT      Admins and site engineers are notified that the vehicle is on its way.
5. SITE RECEIPT The site engineer photographs the unloading and confirms arrival —
                NO PRICING is ever shown to field roles (enforced server-side).
6. APPROVAL     An admin gives final approval; the request closes and all monetary data
                posts AUTOMATICALLY into Finance & Accounting (ledger / vendor invoices).
```

Downstream, the money chain continues inside Finance: vendor invoice → GRN 3-way match
→ payment with TDS deduction → ledger entry → project P&L. The same material that the
engineer photographed at the gate is now a reconciled rupee in the ledger — entered
once.

---

## 10. Money, billing & compliance deep-dive

### Client side (billing & vasuli)

- **RA Bills & Invoices** — running-account bills with item breakup per project.
- **Receivables Aging** — outstanding buckets (30/60/90) per client per project.
- **Govt File Movement Tracker** — the government-file journey log: who has it, since
  when, what is pending. The "file" in the tagline.
- **Client Receipts & TDS Certificates** — receipts against bills; TDS certificate
  register so year-end 26AS reconciliation is not a surprise.
- **Retention Money & EMD Vault** — retention held per bill, EMD/deposit positions,
  release due dates.

### Vendor side (procurement to payment)

- Rate Contracts & POs → GRN & 3-Way Matching → Vendor Invoices & Matching →
  Vendor Payment Management (with TDS) → ledger posting. Every payment traces to a PO,
  a GRN and an invoice — or it does not happen.

### Internal finance

- Ledger, Daybook/Journal, Bank & Cash, Advances/EMD/Deposits, Scrap Income, Staff
  Payroll (attendance-linked), WIP Tracker, Project-wise P&L, Bank Account Register.

### Tax & compliance (GST firms)

- **GSTR-1 / GSTR-3B / GSTR-9** preparation centers with filing-ready summaries.
- **ITC Reconciliation Register** — vendor-wise input credit reconciliation.
- **TDS Deducted & Payable** register with certificate tracking.
- **Tax Calendar** with due-date alerts.
- *(Non-GST firms never see any of this — the group is hidden entirely.)*

### Banking & loans

- Bank Account Register, Loan Management (lender/amount/schedule), EMI Calendar &
  Alerts — because machinery loans and their EMIs are as real as any site expense.

---

## 11. Reports, MIS & Project PPT generation

- **Executive MIS Reports** — the owner's one-pager per project or whole firm.
- **All Financial Reports / All Operational Reports** — dedicated report centers.
- **Export Center** — CSV/Excel export for the CA and audits.
- **Project Report PPTs** — every project carries its own media library (logo,
  documents, site photos from engineers and visitors) and generates **design-aligned
  PowerPoint reports from 5 templates**: progress reports "till current date" with a
  timeline of what happened, plus completion reports for finished projects. Generated
  decks are snapshotted in the report history and re-downloadable. Server-side
  generation via `pptxgenjs`.
- **Analyst console** — Recharts-powered read-only money analytics with a scope picker
  (one project / several projects / whole firm).

---

## 12. Shiv — the built-in AI assistant

Shiv is DE-CPM's embedded AI assistant (powered by `z-ai-web-dev-sdk` on the server):

- **Briefings** — natural-language project briefings assembled from live firm data.
- **Commands** — ask for the state of any project, vendor or ledger inside your
  permission scope.
- **Transcription** — voice notes to text for field users.
- Every request is firm- and role-scoped: Shiv answers from data the signed-in user is
  already allowed to see, and every briefing is logged (`BriefingLog`).

---

## 13. Platform experience

| Feature | Detail |
| --- | --- |
| **Dark mode, done properly** | A warm stone-charcoal dark theme (not a lazy gray inversion) across every portal — login screens, admin panel, analyst charts, field apps. The choice is remembered. |
| **Per-portal PWA** | Every team app installs to the phone's home screen with its own name, icon and bottom-tab navigation (`manifest/[portal]`, service worker `/sw.js`) — its own app on Android & iOS without an app store. |
| **Three languages** | English / हिंदी / मराठी switcher everywhere (§7). |
| **Notifications** | In-app notification stream per user (`Notification` model) — requests, dispatches, approvals, alerts. |
| **Delegations** | Approval delegation when the owner is away (`Delegation` model). |
| **Project gate** | Sign-in lands on the project picker; everything after is project-scoped. |
| **Responsive everywhere** | Desktop workbench for the office; mobile-first field apps with bottom tabs for the site. |
| **Public website** | Landing page with features, screenshots, app showcase, pricing and FAQ; legal pages under `/legal/...` (privacy, terms, refund & cancellation, delivery, contact & grievance). |

---

## 14. Technical architecture

### Stack

| Layer | Choice |
| --- | --- |
| Framework | **Next.js 16 (App Router) + TypeScript 5** — one client app, REST API routes |
| Database | **Prisma ORM + SQLite** — 50+ models, firm-scoped queries everywhere; each edition resolves to its own SQLite file in `db/` (Neon Postgres optional for very large teams) |
| Media | **Cloudinary (optional)** — site photos, vendor proofs, documents, audio go to firm-isolated folders when configured; local-disk fallback (`public/uploads/`) keeps zero-config local development working |
| UI | **Tailwind CSS 4 + shadcn/ui (New York) + Lucide icons + sonner** |
| Charts | **Recharts** — analyst visualizations |
| Documents | **pptxgenjs** — server-side PPT generation |
| AI | **z-ai-web-dev-sdk** — Shiv (briefings, commands, transcription) — server-side only |
| Runtime | Bun (preferred) or Node 20+ |

### Edition routing (the core trick)

`src/lib/editions.ts` defines three editions sharing one codebase. Server code resolves
the edition from the signed session token's **`ed` claim**, and database requests are
routed to the right SQLite file via `AsyncLocalStorage` (`lib/db.ts`):

| Edition | Login URL | Workspace | Database | Cookie |
| --- | --- | --- | --- | --- |
| Live Demo | `/login` | `/app` | `db/demo.db` | `decpm_session` |
| One-Time License | `/real/one-time/login` | `/real/one-time/app` | `db/one-time.db` | `decpm_ot_session` |
| Subscription Cloud | `/real/saas/login` | `/real/saas/app` | `db/saas.db` | `decpm_saas_session` |

Parallel sign-ins never collide; demo data can never leak into a paid edition; the
super admin has a fourth, independent cookie (`decpm_saas_super_session`).

### Architectural notes

- **No middleware** — each route guards itself; the project gate is a UI contract on
  top of an API that already enforces scope.
- **Firm + project isolation** — every API query carries `firmId`; project-scoped
  modules resolve the active `projectId` from the session.
- **Financial blindness at the server edge** — monetary fields are stripped for field
  roles in the API response itself.
- **Uploads** — Cloudinary when configured (signed, firm-isolated folders); otherwise
  local disk under `public/uploads/`.
- **Per-portal manifests** — `manifest/[portal]/route.ts` serves each portal its own
  PWA manifest (name/icon/theme per app).

---

## 15. The data model (50+ Prisma models)

All models in `prisma/schema.prisma`, grouped by domain:

**Core (3)** — `Firm` (taxType GST/NON_GST, gstin, pan, exemption fields),
`User` (role, active, failedAttempts, lockedUntil), `Project` (+ `ProjectSite`).

**Masters (6)** — `MaterialMaster`, `LaborCategoryMaster`, `MachineryMaster`,
`MaterialSource`, `VendorMaster`, `VendorProject`, `BoqItem`.

**Material pipeline (3)** — `MaterialRequest`, `MaterialDispatch`, `MaterialReceipt`.

**Machinery (2)** — `Machine`, `MachineLog` (hours, km, diesel per shift).

**Site operations (8)** — `AttendanceRecord` (hazri), `StaffAttendance`,
`PettyCashEntry`, `DailyWorkbookEntry`, `SitePhoto`, `ProgressEntry`, `GatePass`,
`BroadcastTask`.

**Work management (4)** — `Task`, `TaskAssignment`, `VerificationRequest`, `Milestone`
(+ `ProjectAssignment`).

**Vendors & procurement (4)** — `PurchaseOrder`, `GoodsReceipt` (GRN), `VendorInvoice`,
`Subcontractor` (+ `SubcontractorBill`).

**Client billing (2)** — `ClientInvoice`, `FileTracker` (government file movement).

**Finance (4)** — `LedgerEntry`, `BankAccount`, `Loan`, `LoanEmi`, `ScrapSale`.

**Governance (4)** — `Approval`, `Delegation`, `AuditLog`, `Notification`.

**Media & AI (3)** — `Document`, `ProjectMedia`, `BriefingLog`.

**Commercial editions (4)** — `Subscription` (per firm), `SaasOperator` (super admin),
`License` (one-time keys) — plus demo seeding assets.

---

## 16. API surface (40+ route groups)

REST API under `src/app/api/` (all edition- and firm-scoped):

`ai` · `analyst` · `approvals` · `attendance` · `audit` · `auth` · `bank-accounts` ·
`broadcast-tasks` · `daily-workbook` · `dashboard` · `delegations` · `download` ·
`file-tracker` · `finance` · `firms` · `gate-passes` · `grn` · `invoices` · `ledger` ·
`loans` · `machines` · `masters` · `material-sources` · `milestones` · `notifications`
· `petty-cash` · `progress` · `projects` · `real` (one-time + saas sub-APIs) ·
`reports` · `requests` · `scrap-sales` · `subcontractor-bills` · `subcontractors` ·
`tasks` · `tax` · `uploads` · `users` · `vendor-invoices` · `vendor-portal` ·
`vendors` · `verifications`

Key sub-surfaces:

- **`/api/auth/*`** — sign-in per portal, session check, password change, lockout.
- **`/api/real/saas/*`** — tenant login (subscription-gated), super admin session,
  tenant CRUD + lifecycle PATCH actions.
- **`/api/real/one-time/*`** — license status check, activation (Firm + CEO in one
  transaction, key marked ACTIVATED).
- **`/api/download`** — serves this folder's downloadable assets (see §23).

---

## 17. Security model

| Control | Implementation |
| --- | --- |
| **Password storage** | scrypt-hashed, salted (`salt:hash` hex format), constant-time comparison (`timingSafeEqual`). |
| **Sessions** | HMAC-signed httpOnly cookies, 12-hour expiry; bearer-token fallback for embedded previews. Signed with `AUTH_SECRET`. |
| **Edition isolation** | Every token carries an edition claim (`ed`); per-edition cookie names; parallel sign-ins never collide; demo and paid editions never share sessions or data. |
| **Vendor sessions** | Separate signed cookie for vendor sessions; vendors can only ever query their own records. |
| **Portal enforcement** | Focused portals reject credentials belonging to another team with a "wrong portal" hint — and never count toward the lockout counter. |
| **Brute-force lockout** | 5 failed attempts → account locked (`lockedUntil`), visible to the admin. |
| **Financial blindness** | `SITE_ENGINEER` / `SUPERVISOR` / `MACHINE_OPERATOR` responses have monetary fields stripped server-side. |
| **Firm + project scoping** | Every query carries `firmId`; project scope comes from the session gate. Cross-firm/cross-project reads are structurally impossible. |
| **Audit trail** | Immutable `AuditLog` of logins, lockouts, account changes, firm/project edits, vendor access grants and approvals. |
| **Super admin separation** | The Cloud super admin uses an independent cookie and cannot access firm data routes — it manages tenants, not tenant data. |
| **Subscription gating** | Cloud tenants with EXPIRED / SUSPENDED / REVOKED status are refused **before the password is checked** (blocked tenants never increment lockout counters); mid-session expiry re-checked on every `/api/auth/me` poll. |
| **License enforcement** | One key = one activation; ACTIVATED and REVOKED keys refused; unknown keys refused; activation wizard checks status up front. |
| **Upload isolation** | Cloudinary uploads land in firm-isolated folders; without Cloudinary, local disk fallback keeps everything on the buyer's machine. |
| **Secrets** | `.env` is gitignored; only `DATABASE_URL`, `DIRECT_DATABASE_URL`, `CLOUDINARY_*`, `AUTH_SECRET` are read. |

---

## 18. Editions, licensing & the Super Admin panel

### Three editions, one codebase

| Edition | Who it is for | Highlights |
| --- | --- | --- |
| **Live Demo** | Prospects exploring the product | `db/demo.db` seeded with showcase data (Skyline Tower ₹182 Cr, NH-48 ₹96 Cr, Metro U-4 ₹58 Cr). **A sales asset, not a deliverable** — never shipped to buyers. |
| **One-Time License** | Firms that want a perpetual, self-hosted copy | Clean empty `db/one-time.db`; buyer activates a `DECPM-XXXX-XXXX-XXXX` key at `/real/one-time/activate`, provisions Firm + first CEO in one transaction; owns the install. Suggested **₹49,999 perpetual**, 1 year of updates included. |
| **Subscription Cloud (SaaS)** | Firms on a monthly plan, operated by DE-CPM | Clean `db/saas.db`; super admin provisions tenants at `/real/saas/super`; login gated by subscription status. Plans: **Basic ₹2,999/mo · Pro ₹5,999/mo · Enterprise ₹11,999/mo**. |

### One-Time License mechanics

- Key format: `DECPM-XXXX-XXXX-XXXX` (random bytes, stored UNACTIVATED).
- `bun run license:new "M/s Company Name" ["note"]` issues a key.
- One key = one activation; ACTIVATED / REVOKED keys refused with clear messages.
- End-to-end sale: issue key → buyer activates at `/real/one-time/activate` (key +
  company name + admin account with 8+ char password) → sign in at
  `/real/one-time/login`.

### Subscription Cloud mechanics

- **Super admin panel** at `/real/saas/super` (credentials seeded by
  `bun run seed:saas`; change the default password immediately; override with
  `SAAS_SUPER_USERNAME` / `SAAS_SUPER_PASSWORD`).
- **Tenant lifecycle** — provisioning creates Firm + CEO + Subscription in one
  transaction: `create → trial (default 14 days, up to 90) → active (up to 36 months)
  → renew → suspend / resume / expire / revoke`.
- **Lifecycle actions** — activate (extends from the later of now and current expiry),
  extend, set-plan (BASIC/PRO/ENTERPRISE), suspend, resume, expire, revoke,
  reset-password.
- **Login gating** — only TRIAL/ACTIVE with future `expiresAt` can sign in; blocked
  tenants get clear billing messages before the password is checked; mid-session
  expiry enforced on every session poll.
- **Super admin API** — `POST/GET/DELETE /api/real/saas/super/session`,
  `GET/POST /api/real/saas/super/tenants`, `PATCH /api/real/saas/super/tenants/[id]`.
- **Daily runbook** — new sale: create tenant → plan + ACTIVE + 12 months → send CEO
  credentials. Trial first, convert on payment. Renewal via Activate/Extend.
  Non-payer: Suspend. Forgotten password: reset-password.
- **Backup** — the whole tenant database is one file: copy `db/saas.db` (while idle).

### Why this architecture sells fast

- **Sell one-time?** Issue a key, hand over the repo + clean DB. Done in minutes.
- **Sell subscription?** Create the tenant in the super panel, pick plan + months.
  Done in minutes.
- **Both at once?** They never touch: separate DBs, separate cookies, separate login
  URLs.

---

## 19. Commercial pricing summary

### Client project offer (the ₹2,20,000 proposal)

| Component | Scope | Price |
| --- | --- | --- |
| **Main software creation** | The full DE-CPM web platform — all 47 sections, Admin Panel, Analyst console, Finance/Auditor portals, all backends, all UI/UX, GST + Non-GST modes, 3 languages, reports & PPT engine, security layer | **₹1,20,000** |
| **Five mobile apps creation** | Admin App · Site Engineer App · Machine Operator App · Manager App · Vendors App — each delivered for **Android and iOS** (installable per-portal PWA apps; own name, icon, bottom tabs) | **₹1,00,000** |
| **Total** | | **₹2,20,000** |

The full client-facing proposal (scope, timeline, payment milestones, warranty and
sign-off terms) is available as **DE-CPM-Business-Proposal.pdf** in the download
folder (§23).

### Ready-made product pricing (the sellable editions)

| Product | Price | Notes |
| --- | --- | --- |
| One-Time License | **₹49,999 perpetual** | Self-hosted, clean DB, license-key activation; 1 year of updates included |
| Cloud — Basic | **₹2,999 / month** | Subscription Cloud plan code `BASIC` |
| Cloud — Pro | **₹5,999 / month** | Plan code `PRO` |
| Cloud — Enterprise | **₹11,999 / month** | Plan code `ENTERPRISE` |

*(Suggested pricing — nothing in the code enforces price; adjust freely.)*

---

## 20. Demo dataset & credentials

The Live Demo edition ships with rich, realistic showcase data:

**Firms**

- *Domain Expansion* — GST-registered (`ishwar / 1234` signs in as CEO)
- *Domain Expansion 2* — Non-GST, no GST vocabulary anywhere (`ishwar2 / 0987`)

**Projects**

- **Skyline Tower** — ₹182 Cr
- **NH-48** — ₹96 Cr
- **Metro U-4** — ₹58 Cr

**Portal credentials (demo)**

| Portal | Username(s) | Password |
| --- | --- | --- |
| Admin Panel (CEO, Firm A) | `ishwar` | `1234` |
| Admin Panel (CEO, Firm B) | `ishwar2` | `0987` |
| Analyst console | `CPM Analyst` | `1234` |
| Vendor Partner App | `sharma` · `patil` · `balaji` | `1234` |
| Site Engineer | `rahul` · `prakash` | `1234` / `0987` |
| Manager | `rajesh` | `1234` |
| Machine Operator | `suresh` | `1234` |
| Finance | `neha` | `1234` |
| Auditor | `mehta` | `1234` |

All credentials are listed on the login screen's **Demo accounts** panel and work
after `bun run seed:demo`.

**What to show first (demo script)**

1. **Project Hub** — walk through the three showcase projects; note the project gate.
2. **Approvals Queue** — one approval closes a material request and posts its money.
3. **Material flow** — request with chosen vendor → vendor dispatch with photos &
   invoice → engineer's pricing-blind site receipt → final approval.
4. **MIS exports** — MIS / Financial / Operational / Export centers + Project PPTs.
5. **Second round** — analyst console (scope picker), Vendor App, dark mode, language
   switcher.

---

## 21. Deployment & operations

### Local (default)

```bash
bun install          # runs prisma generate (postinstall)
bun run seed:demo    # rebuild db/demo.db with the showcase dataset
bun run dev          # http://localhost:3000 — sign in at /login
```

Edition database commands:

```bash
bun run seed:demo      # rebuild db/demo.db with showcase data
bun run seed:one-time  # reset db/one-time.db to a clean, empty schema
bun run seed:saas      # reset db/saas.db and create the Cloud super admin
bun run license:new "M/s Company Name" ["note"]   # issue a one-time license key
bun run db:push        # apply the Prisma schema to the DB in DATABASE_URL
```

`DATABASE_URL` defaults to `file:./db/demo.db`; the one-time and cloud editions always
use their own files for their routes regardless.

### Cloud (Vercel + Neon + Cloudinary)

The app is fully cloud-ready — local dev and production share the same stack:

- **Database**: Neon Postgres (serverless); pooled `DATABASE_URL` + non-pooled
  `DIRECT_DATABASE_URL` for `prisma db push`.
- **Media**: Cloudinary direct browser-signed upload (photos, PDFs, audio, video).
- **Hosting**: Vercel (Next.js 16 App Router) — import the GitHub repo, add the 6
  environment variables (`DATABASE_URL`, `DIRECT_DATABASE_URL`,
  `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`,
  `AUTH_SECRET`), deploy.

### Self-host (one-time buyers)

- Runtime: Bun (preferred) or Node 20+; `bun install` runs `prisma generate`.
- Set `AUTH_SECRET` in `.env` to a strong random string.
- Run `bun run seed:one-time` once before going live; evaluate with `bun run dev`,
  serve with `bun run build && bun run start`.
- **Backup** — copy the single SQLite file (`db/one-time.db` or `db/saas.db`) while
  the server is idle for a consistent snapshot.

---

## 22. Repository map

```
src/
  app/page.tsx                    # the whole app shell: portals → gate → sections
  app/login/...                   # /login hub + 9 focused portal logins
  app/legal/[slug]                # privacy, terms, refund, delivery, contact pages
  app/real/one-time/...           # login + activate wizard + workspace
  app/real/saas/...               # tenant login + super admin panel + workspace
  app/api/                        # REST API (40+ route groups, edition-routed)
  components/app/
    login-view.tsx                # portal-aware login (main + focused role portals)
    admin-console.tsx             # separate Admin Panel (/login/admin)
    analyst-console.tsx           # Reports & Analysis portal
    admin/team-manager.tsx        # shared team CRUD (admin panel + Team Users)
    admin/project-details-editor.tsx
    admin/project-hub.tsx         # the project gate
    vendor-console.tsx            # Vendor Partner App
    engineer-view.tsx             # Site Engineer field app (pricing-blind)
    manager-view.tsx              # Project Manager app
    operator-view.tsx             # Machine Operator app
    pwa.tsx                       # per-portal installable PWA plumbing
    shiv-assistant.tsx            # AI assistant
    sections/                     # the 47 admin sections (workbench layout)
  lib/
    editions.ts                   # the three-edition engine (db, cookies, URLs)
    session.ts                    # HMAC session tokens (edition claim)
    db.ts                         # AsyncLocalStorage edition db routing
    password.ts                   # scrypt hashing
    i18n/                         # EN/HI/MR dictionaries (pass-through design)
    client.ts / server.ts / vendor-server.ts / mirror.ts / legal.ts
prisma/schema.prisma              # all 50+ models
demo/seed.ts + README.md          # Live Demo edition (showcase data)
real/one-time/seed.ts · new-license.ts · README.md
real/saas/seed.ts · README.md
scripts/seed-vendors.ts · seed-analyst.ts
docs/screenshots/                 # images used in the README
download/                         # client-facing downloadable assets (§23)
DEPLOY.md                         # Vercel + Neon + Cloudinary guide
```

---

## 23. Downloadable assets catalog

Everything in the `download/` folder is served by `/api/download` and listed in the
login page's Downloads dialog:

| File | What it is |
| --- | --- |
| **DE-CPM-Complete-Product-Documentation.md** | This document — the whole project/product in one markdown reference. |
| DE-CPM-Business-Proposal.pdf | 20-page client-facing commercial proposal — full scope of the web platform (₹1,20,000) and the five Android + iOS apps (₹1,00,000): modules, UI/UX, backend, security, 12-week timeline, payment milestones, warranty and sign-off terms. |
| DE-CPM-User-Guide.pdf | 16-page illustrated manual — every door, every role, the material-to-money pipeline and quick fixes. |
| DE-CPM-User-Guide.html | The same illustrated guide as a single web page. |
| DE-CPM-Presentation.pptx | 38-slide sales deck: every admin section, all nine team apps with real dark-mode phone screens, the 6-stage material flow and the value ledger. |
| DE-CPM-Presentation.pdf | The same 38-slide deck as a pixel-perfect PDF — the one to email or print. |
| DE-CPM-Demo-Walkthrough.mp4 | 10:00 narrated product walkthrough — the problem, the 6-step flow, all 47 admin sections in story order, procurement, billing/GST, all 9 role apps, trust and rollout. Voice + captions, 1080p. |
| DE-CPM-Demo-Walkthrough.srt | Closed captions for the walkthrough video. |
| DE-CPM-Demo-Chapters.txt | YouTube-ready chapter timestamps for the walkthrough video. |
| DE-CPM-Demo-Video.mp4 | Earlier demo video. |
| DE-CPM-Screenshots.zip | All 80+ full-resolution app screenshots used in the deck — every admin section plus every team app, all in dark mode. |
| DE-CPM-Reels-10-Videos.zip | 10 LinkedIn reels (2 min each, 9:16 vertical, Hindi voice-over + BGM + burned-in captions) with ready-made Hinglish captions, posting calendar and README. *(When present — produced by the reels pipeline.)* |

---

## 24. Roadmap (proposed)

Grounded, optional extensions — none of these are required for the current scope:

1. **Native app wrappers** — React Native/Expo shells around the five field apps for
   app-store presence and push notifications (PWA already covers installability).
2. **WhatsApp notifications** — dispatch/arrival/payment alerts to vendors and owners.
3. **Tally export** — ledger export mappings for the CA's Tally workflow.
4. **Offline-first field mode** — queue engineer/operator entries when the site has no
   network; sync on reconnect.
5. **e-Invoicing / e-Way Bill hooks** — for GST firms at scale.
6. **Multi-firm consolidation** — group-level MIS for firms running several entities.
7. **Hindi voice commands** — extend Shiv with voice-first operation for field roles.

---

## 25. License, legal & disclaimers

- **Repository license**: **DE-CPM Non-Commercial License** — free to use, modify and
  share for personal, educational and research purposes. **Commercial use requires the
  licensor's prior written permission.** See `LICENSE` in the repository.
- **Company identity** (used across public legal pages): Domain Expansion — DE-CPM
  (Construction Project Management Software), proprietor Ishwar Mule (Founder & CEO),
  GSTIN 27DSRPM4459M1ZQ, Kolhapur, Maharashtra. Support & grievance:
  ishwar@domainexpansion.in · +91 95294 33664 · Mon–Sat, 10:00–18:00 IST. Jurisdiction:
  Kolhapur, Maharashtra.
- **Public legal pages** under `/legal/...`: Privacy Policy · Terms & Conditions ·
  Refund & Cancellation · Delivery Policy · Contact & Grievance.
- **Disclaimer**: the demo edition contains fictional data and is a prototype —
  *not certified for statutory accounting or tax filing*; output registers are
  preparation aids for the firm's accountant/CA, not filings themselves.

---

<div align="center">

**DE-CPM — One system for the site, the ledger and the file.**
*47 sections · 9 portals · 2 firm modes · 3 languages · 3 saleable editions.*

</div>
