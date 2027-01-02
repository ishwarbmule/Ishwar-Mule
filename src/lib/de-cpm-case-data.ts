import { resolveMediaUrl } from './media-resolver';

export type DeCpmDomainGroup =
  | 'survival-finance'
  | 'tax-compliance'
  | 'site-labor-fleet'
  | 'procurement-billing'
  | 'governance-docs';

export type DeCpmScreenshotGroup =
  | 'platform'
  | 'admin'
  | 'site-ops'
  | 'procurement'
  | 'billing'
  | 'finance-tax'
  | 'reports'
  | 'mobile';

export interface ProblemPoint {
  code: string;
  text: string;
}

export interface ProblemCategory {
  number: string;
  title: string;
  group: DeCpmDomainGroup;
  riskTag: string;
  moduleRef: string;
  resolution: string;
  problems: ProblemPoint[];
}

export interface CompoundLoop {
  title: string;
  chain: string;
  impact: string;
}

export interface BeforeAfterRow {
  job: string;
  before: string;
  after: string;
  recovered: string;
}

export interface DeCpmScreenshot {
  file: string;
  url: string;
  title: string;
  group: DeCpmScreenshotGroup;
  groupLabel: string;
  device: 'desktop' | 'mobile';
  caption: string;
}

export interface DeCpmLeakageBar {
  label: string;
  range: string;
  note: string;
  pct: number;
}

export interface DeCpmPipelineStage {
  step: string;
  title: string;
  role: string;
  control: string;
}

export interface DeCpmStoryChapter {
  id: string;
  number: string;
  kicker: string;
  title: string;
  problemTag: string;
  problemStat: string;
  summary: string;
  howItWorks: string[];
  outcome: string;
  heroShot: string;
  secondaryShots: string[];
  categoriesSolved: string;
}

export const DE_CPM_ASSETS = {
  heroDashboardUrl: resolveMediaUrl('/assets/de-cpm/dashboard.jpg', { width: 1600 }),
  deckPdfUrl: resolveMediaUrl('/assets/aistudio/DE-CPM-Presentation__3__263853bb.pdf'),
  deckPdfFilename: 'DE-CPM-Demo-Pitch-Deck.pdf',
  deckSlideCount: 38,
  linkedinPdfUrl: resolveMediaUrl('/assets/DE-CPM-LinkedIn-Case-Study-Square.pdf'),
  linkedinPdfFilename: 'DE-CPM-Case-Study-Square.pdf',
  linkedinPdfPages: 14,
  liveDemoUrl: 'https://cpm-software.vercel.app/',
};

export const DE_CPM_LEAKAGE_BARS: DeCpmLeakageBar[] = [
  { label: 'Diesel Theft & Fleet Variance', range: 'Rs 50 to 150 Cr', note: '30 to 50 rigs, 10% siphoning', pct: 88 },
  { label: 'Ghost Labor & Inflated Hazri', range: 'Rs 30 to 100 Cr', note: '5% to 15% unverified headcount', pct: 64 },
  { label: 'Material Wastage (No BOQ Check)', range: 'Rs 75 to 90 Cr', note: '5% loss at Rs 3,000 Cr scale', pct: 58 },
  { label: 'Unclaimed Price Escalation', range: 'Rs 150+ Cr', note: '10% to 20% contract material hikes', pct: 94 },
  { label: 'Off-Book Scrap Sales', range: 'Rs 5 to 15 Cr', note: 'Unrecorded steel and cable sales', pct: 18 },
];

export const DE_CPM_PIPELINE_STAGES: DeCpmPipelineStage[] = [
  { step: '01', title: 'Site Request', role: 'Site Engineer', control: 'BOQ-linked indent, zero pricing shown' },
  { step: '02', title: 'Approval', role: 'PM / CEO', control: 'Rate contract check before PO release' },
  { step: '03', title: 'Vendor Dispatch', role: 'Vendor Portal', control: 'Mandatory truck, driver, and material photos' },
  { step: '04', title: 'Gate Weighbridge', role: 'Supervisor', control: 'Gross, tare, net weight and inward pass' },
  { step: '05', title: 'Pricing-Blind Receipt', role: 'Site Engineer', control: 'Verifies quantity and quality without rates' },
  { step: '06', title: 'GRN 3-Way Match', role: 'Finance Desk', control: 'PO vs Gate vs Invoice before payment clears' },
];

export const DE_CPM_CHAPTERS: DeCpmStoryChapter[] = [
  {
    id: 'ch-control',
    number: '01',
    kicker: 'Single Point of Failure',
    title: 'Replacing One Overloaded Brain With Nine Isolated Doors',
    problemTag: 'Cats 01 & 14',
    problemStat: '14 to 16 hrs/day CEO bottleneck',
    summary:
      'When every payment, rate decision, and project update lives inside one owner head, taking 3 days off stalls the business. DE-CPM breaks that bottleneck by giving every role its own isolated login URL and database scope.',
    howItWorks: [
      'Nine separate portals: CEO Admin, Project Manager, Site Engineer, Supervisor, Machine Operator, Finance, Vendor Partner, CPM Analyst, and Read-Only Auditor.',
      'Project Hub isolates one firm and one active project at a time so GST and Non-GST/Exempt books never bleed into each other.',
      'Every team member and supplier gets one role, one scope, and zero visibility outside their job.',
    ],
    outcome: 'Delegation stops being a security risk. Decisions flow without exposing total firm margins or bank balances.',
    heroShot: 'app-hub.jpg',
    secondaryShots: ['login-hub.jpg', 'admin-overview.jpg', 'admin-team-accounts.jpg'],
    categoriesSolved: 'CAT 01 · CAT 14',
  },
  {
    id: 'ch-site',
    number: '02',
    kicker: 'Site Command, Labor & Diesel',
    title: 'Four-Minute Hazri and Same-Day Diesel Variance Flags',
    problemTag: 'Cats 05, 06, 07 & 15',
    problemStat: 'Rs 80 to 250 Cr combined labor & fuel exposure',
    summary:
      'Paper roll calls and handwritten diesel slips invite silent leakage across 40+ active sites. DE-CPM captures gang counts, site diary notes, petty cash spends, and machine running hours directly from the ground every morning.',
    howItWorks: [
      'Unified Approvals Queue puts pending materials, subcontractor bills, fuel refills, and petty cash into a single review screen.',
      'Labor & Mistri Hazri pairs per-shift headcounts with site photos before feeding payroll and wage calculations.',
      'Machinery & Diesel Logbook compares actual liters filled against expected L/hr running timers and raises variance flags the same day.',
    ],
    outcome: 'Morning hazri for 90 workers drops from 45 minutes on paper to 4 minutes on mobile. Fuel siphoning surfaces in week one instead of month-end.',
    heroShot: 'approvals-queue.jpg',
    secondaryShots: ['daily-workbook.jpg', 'labor-attendance.jpg', 'machinery-logbook.jpg', 'site-petty-cash.jpg'],
    categoriesSolved: 'CAT 05 · CAT 06 · CAT 07 · CAT 15',
  },
  {
    id: 'ch-material',
    number: '03',
    kicker: 'Material & Fraud Control',
    title: 'Closing the 6-Stage Loop From Indent to 3-Way Match',
    problemTag: 'Cats 04, 08 & 09',
    problemStat: 'Rs 75 to 90 Cr annual wastage risk at 5%',
    summary:
      'Phone-call procurement creates short deliveries, inflated supplier bills, and conflicting rates across sites. DE-CPM turns every truckload into an auditable chain that stops mismatched invoices before money leaves the bank.',
    howItWorks: [
      'Vendors upload driver details, vehicle numbers, loaded truck photos, and dispatch challans inside their own isolated portal.',
      'Gate & Weighbridge records gross, tare, and net weights on arrival while pricing-blind site engineers verify physical quantities.',
      'GRN 3-Way Matching cross-checks Purchase Order, Gate entry, and Vendor Invoice automatically, locking payment queues on mismatches.',
      'Subcontractor management tracks Thekedar bills, issued material recoveries, machinery deductions, and retention in one ledger.',
    ],
    outcome: 'Short deliveries and duplicate vendor billing get flagged the same day rather than during year-end reconciliation.',
    heroShot: 'grn-matching.jpg',
    secondaryShots: ['material-requests.jpg', 'gate-register.jpg', 'vendor-invoices.jpg', 'subcontractors.jpg'],
    categoriesSolved: 'CAT 04 · CAT 08 · CAT 09',
  },
  {
    id: 'ch-billing',
    number: '04',
    kicker: 'Billing, Vasuli & Retention',
    title: 'Tracking Stuck Client Bills Desk by Desk Across Government & Private',
    problemTag: 'Cat 16 & Cat 02',
    problemStat: 'Rs 400+ Cr stuck Vasuli · Rs 150 Cr blocked retention',
    summary:
      'Contractors frequently borrow at 14% to 18% interest while their own earned bills sit forgotten across JE, EE, SE, Accounts, and Treasury desks. DE-CPM gives every rupee billed a visible owner, aging bucket, and release date.',
    howItWorks: [
      'RA Bills & Client Invoices produce GST-format Running Account bills linked to Measurement Book notes and retention deductions.',
      'Receivables Aging surfaces overdue balances immediately so follow-ups happen on schedule instead of from memory.',
      'Govt File Movement Tracker logs exactly which desk holds a bill and how many days it has been sitting there.',
      'Retention & EMD Vault tracks bank guarantees, security deposits, and Defect Liability release dates automatically.',
    ],
    outcome: 'Zero forgotten EMDs or stalled RA bills. Working capital borrowing drops because Vasuli follow-up runs systematically.',
    heroShot: 'receivables-aging.jpg',
    secondaryShots: ['client-invoices.jpg', 'file-tracker.jpg', 'retention-emd.jpg'],
    categoriesSolved: 'CAT 02 · CAT 16',
  },
  {
    id: 'ch-finance',
    number: '05',
    kicker: 'Finance, Tax & Liquidity',
    title: 'Live Project-Wise P&L Without Mixing GST and Non-GST Books',
    problemTag: 'Cats 02, 03 & 11',
    problemStat: 'Rs 200 to 400 Cr annual GST exposure',
    summary:
      'Waiting 3 weeks after month-end to learn whether a project is making or losing money burns margins silently. Daily site entries in DE-CPM roll straight into ex-GST project P&L, cash liquidity, and Indian statutory compliance.',
    howItWorks: [
      'Project-Wise P&L separates direct site cost (material, labor, diesel, subcontractors) from office overhead in real time.',
      'GST Filing (GSTR-1, 3B, 9) and ITC Reconciliation Register flag suppliers who received payment without filing returns.',
      'TDS Register handles Section 194C deductions, Form 16A tracking, and 26AS checks ahead of monthly deposit dates.',
      'Bank & Cash Management unifies live balances across Current, OD, and CC accounts beside loan and EMI alerts.',
    ],
    outcome: 'Tax filing day shifts from a 2-day panic to a structured review day with clean vendor ITC visibility.',
    heroShot: 'pnl.jpg',
    secondaryShots: ['gst-filing.jpg', 'itc-register.jpg', 'tds-register.jpg', 'bank-cash.jpg'],
    categoriesSolved: 'CAT 02 · CAT 03 · CAT 11',
  },
  {
    id: 'ch-reports',
    number: '06',
    kicker: 'Reports & Read-Only Governance',
    title: 'Monday-Morning MIS, Auto PPTs, and Zero-Edit Auditor Portals',
    problemTag: 'Cats 12 & 13',
    problemStat: 'Replaces 3-to-4-week year-end audit scrambles',
    summary:
      'Leadership should not spend Sunday night assembling site slides from WhatsApp photos. DE-CPM packages live data into board-ready MIS exports, server-generated PowerPoint reports, and read-only audit portals.',
    howItWorks: [
      'Executive MIS aggregates physical progress, pending approvals, cash health, and attendance into one printable briefing.',
      'Automated Project PPT Builder generates formatted PowerPoint progress decks using live metrics and project media.',
      'Auditor Portal exposes full money trails, bills, and immutable AuditLog histories with zero edit or delete controls.',
    ],
    outcome: 'Banks, CAs, and government inspectors verify records directly without pulling project managers off active sites.',
    heroShot: 'reports-mis.jpg',
    secondaryShots: ['project-ppt.jpg', 'auditor-desktop.jpg'],
    categoriesSolved: 'CAT 12 · CAT 13',
  },
];

export const DE_CPM_CORE_CRISIS = {
  eyebrow: 'OPERATIONAL PROBLEM AUDIT · ₹3,000 CR SCALE',
  headline: 'A ₹3,000 Crore construction firm running on one human brain.',
  subhead:
    'Before DE-CPM, projects across Government, Private, NGO, and PPP sectors ran on memory, paper diaries, and scattered WhatsApp messages. No software. No audit trail. One single point of failure.',
  ultimateQuote:
    'That brain is tired. That brain cannot scale. That brain is one illness, one accident, or one forgotten deadline away from operational chaos. The business does not have a system problem. It has a survival problem.',
  impactStrip: [
    { label: 'Annual Project Scale', value: '₹3,000 Cr', note: 'Govt, Private, NGO, PPP' },
    { label: 'Est. Annual Leakage', value: '₹127 to 275 Cr', note: 'Cumulative compounding risk' },
    { label: 'Stuck Receivables', value: '₹400+ Cr', note: 'Delayed client Vasuli' },
    { label: 'Blocked Retention', value: '₹150 Cr', note: '5% to 10% across contracts' },
    { label: 'Crisis Categories', value: '16', note: '84 documented failure points' },
    { label: 'Live App Screens', value: '84', note: '65 desktop + 19 mobile PWA' },
  ],
  domainGroups: [
    { id: 'all', label: 'All 16 Categories' },
    { id: 'survival-finance', label: 'Survival & Finance' },
    { id: 'tax-compliance', label: 'Tax & Compliance' },
    { id: 'site-labor-fleet', label: 'Site, Labor & Fleet' },
    { id: 'procurement-billing', label: 'Procurement & Billing' },
    { id: 'governance-docs', label: 'Governance & Docs' },
  ] as const,
};

export const DE_CPM_PROBLEM_CATEGORIES: ProblemCategory[] = [
  {
    number: '01',
    title: 'The Single Point of Failure',
    group: 'survival-finance',
    riskTag: 'Operational Continuity',
    moduleRef: '9 Role Portals + Admin Panel',
    resolution:
      'DE-CPM separates operational visibility across 9 role-scoped logins with strict server-side permission walls, allowing teams, vendors, and auditors to execute daily work without exposing the full financial picture or blocking decisions on one person.',
    problems: [
      {
        code: 'P1.1',
        text: 'The CEO is the sole repository of all business intelligence. If unavailable for even 3 days, payments are missed, decisions stall, vendor ties suffer, and tax deadlines break.',
      },
      {
        code: 'P1.2',
        text: 'The CEO works 14 to 16 hours daily, 7 days a week, without vacations or delegation. Every approval, verification, and payment passes through one person.',
      },
      {
        code: 'P1.3',
        text: 'No other team member sees the firm financial health, project status, or commitments safely because no structured role-based system exists.',
      },
      {
        code: 'P1.4',
        text: 'The business cannot scale. Every new site adds direct cognitive load on the CEO, capping firm growth at one person mental capacity.',
      },
    ],
  },
  {
    number: '02',
    title: 'Financial Management Chaos',
    group: 'survival-finance',
    riskTag: '₹30 Cr per 1% overrun',
    moduleRef: 'Project P&L, WIP, Cash & Escalation',
    resolution:
      'Live project-wise P&L (ex-GST), cash position strips, receivables aging, WIP tracking, and dedicated mobilization advance, EMD, and overhead separation roll up automatically from daily site entries.',
    problems: [
      {
        code: 'P2.1',
        text: 'Tracking 40+ active projects with 5 to 6 budget heads each means 200+ budget lines held in memory. A 1% overrun at ₹3,000 Cr scale equals ₹30 Cr in losses.',
      },
      {
        code: 'P2.2',
        text: 'Vendor payment schedules for 50 to 200 vendors live in paper diaries, causing missed due dates, halted work, or duplicate payouts.',
      },
      {
        code: 'P2.3',
        text: 'Client receivables (Vasuli) exceeding ₹400 Cr stay stuck as government bills sit across JE, EE, SE, Accounts, and Treasury desks. Working capital loans cost 14% to 18% interest.',
      },
      {
        code: 'P2.4',
        text: 'No real-time project-wise Profit & Loss visibility. Identifying profitable vs loss-making sites takes days of manual compilation.',
      },
      {
        code: 'P2.5',
        text: 'Cash flow projection relies on gut feeling, triggering liquidity crunches and emergency high-interest borrowing.',
      },
      {
        code: 'P2.6',
        text: 'Work-In-Progress (WIP) is untracked, hiding the gap between costs incurred and revenue recognized during bank submissions.',
      },
      {
        code: 'P2.7',
        text: 'Mobilization advances, security deposits, and Earnest Money Deposits (EMD) go untracked and uncollected long after release dates.',
      },
      {
        code: 'P2.8',
        text: 'Contractual price escalation claims are missed during 10% to 20% material hikes, representing ₹150+ Cr in unrecovered annual costs at scale.',
      },
      {
        code: 'P2.9',
        text: 'Office overhead expenses mix with direct site expenses in separate notebooks, distorting project margins and complicating filings.',
      },
      {
        code: 'P2.10',
        text: 'Fixed assets (machinery, vehicles, equipment) and Income Tax depreciation schedules are not maintained systematically.',
      },
    ],
  },
  {
    number: '03',
    title: 'Tax Compliance & Regulatory Risk',
    group: 'tax-compliance',
    riskTag: '₹200 to 400 Cr GST exposure',
    moduleRef: 'Dual Firm Isolation, GST, ITC & TDS',
    resolution:
      'Separate GST and Non-GST company databases isolate taxable and exempt books completely. GSTR-1/3B/9 prep, ITC reconciliation, TDS registers, and the 90-day tax calendar run off live billing entries.',
    problems: [
      {
        code: 'P3.1',
        text: 'Operating both a GST-registered firm and a Non-GST/Exempt firm from memory risks mixed invoices, wrong ITC claims, and regulatory penalties.',
      },
      {
        code: 'P3.2',
        text: 'GSTR-1 (11th) and GSTR-3B (20th) filings rely on verbal inputs to the CA. At ₹3,000 Cr revenue, annual GST liability reaches ₹200 to 400 Cr.',
      },
      {
        code: 'P3.3',
        text: 'ITC reconciliation is delayed until year-end, letting non-compliant vendors wipe out recoverable Input Tax Credit.',
      },
      {
        code: 'P3.4',
        text: 'Section 194C TDS (1% vs 2%), 7th-of-month deposit deadlines, and Form 16A certificates are handled manually with 1.5%/month Section 234 penalty risk.',
      },
      {
        code: 'P3.5',
        text: 'Client-deducted TDS is not reconciled regularly against Form 26AS, delaying ITR refunds and causing credit disputes.',
      },
      {
        code: 'P3.6',
        text: 'Advance tax liability (₹50 to 100 Cr annually at scale) is planned via quarterly phone calls, attracting Section 234B and 234C interest.',
      },
      {
        code: 'P3.7',
        text: 'Annual ITR preparation compresses 12 months of scattered notebooks into a 2 to 3 week scramble, risking errors and Section 234F penalties.',
      },
      {
        code: 'P3.8',
        text: 'Mandatory e-invoicing (above ₹5 Cr turnover) is managed manually, risking IRN errors and client ITC disallowance.',
      },
    ],
  },
  {
    number: '04',
    title: 'Material Management & Procurement',
    group: 'procurement-billing',
    riskTag: '₹75 to 90 Cr wastage risk',
    moduleRef: '6-Stage Pipeline, Rate Contracts & GRN',
    resolution:
      'Every material indent moves through Request, Approve, Vendor Dispatch with photo/invoice proof, Transit, Pricing-Blind Site Receipt, and GRN 3-Way Match against centralized rate contracts and POs.',
    problems: [
      {
        code: 'P4.1',
        text: 'Phone-call procurement provides zero centralized visibility into what is ordered, when it arrives, from whom, at what rate, or via which transport.',
      },
      {
        code: 'P4.2',
        text: 'Site stock estimates live in memory, enabling undetected theft, over-ordering that locks capital, and sudden stockouts.',
      },
      {
        code: 'P4.3',
        text: 'Material consumption is never reconciled against BOQ estimates. A 5% wastage rate at ₹3,000 Cr scale equals ₹75 to 90 Cr lost annually.',
      },
      {
        code: 'P4.4',
        text: 'Transport costs are not allocated to specific projects, hiding true landed material cost and distorting P&L.',
      },
      {
        code: 'P4.5',
        text: 'Without 3-way matching (PO vs GRN vs Vendor Invoice), vendors can bill undelivered quantities, inflated rates, or duplicate invoices.',
      },
      {
        code: 'P4.6',
        text: 'Vendor delivery timeliness, quality, and billing accuracy are unmeasured, keeping unreliable suppliers on active rosters.',
      },
      {
        code: 'P4.7',
        text: 'Verbal rate contracts allow different site engineers to negotiate conflicting rates with the same supplier for identical material.',
      },
    ],
  },
  {
    number: '05',
    title: 'Labor Management & Payroll',
    group: 'site-labor-fleet',
    riskTag: '₹30 to 100 Cr ghost labor risk',
    moduleRef: 'Labor & Mistri Hazri + Staff Payroll',
    resolution:
      'Per-shift digital hazri captures category counts (Mistri, Helper, Mazdoor, Bar Bender, Operator) with photo proof and manager verification. Attendance feeds wages, live payroll, and statutory compliance directly.',
    problems: [
      {
        code: 'P5.1',
        text: 'Paper attendance diaries with no photo or GPS verification allow ghost workers (5% to 15% inflation). Across ₹600 to 750 Cr annual labor cost, that risks ₹30 to 100 Cr.',
      },
      {
        code: 'P5.2',
        text: 'Verbal worker advances (Peshgi) of ₹500 to ₹2,000 spark payday disputes and accumulate ₹10 to 20 Lakh in unrecovered balances across 500+ workers.',
      },
      {
        code: 'P5.3',
        text: 'Manual month-end wage math across categories causes payment errors, disputes, and lost management time.',
      },
      {
        code: 'P5.4',
        text: 'No contractor-wise (Thekedar) tracking exists to measure headcount reliability or outstanding advances.',
      },
      {
        code: 'P5.5',
        text: 'Salaried payroll (PF 12%+12%, ESI 0.75%+3.25%, Professional Tax, TDS) calculated by hand triggers compliance penalties.',
      },
      {
        code: 'P5.6',
        text: 'Paper leave registers lack approval trails and centralized balances, causing disputes during final settlements.',
      },
    ],
  },
  {
    number: '06',
    title: 'Machinery & Fleet Management',
    group: 'site-labor-fleet',
    riskTag: '₹50 to 150 Cr fuel leakage',
    moduleRef: 'Machinery Logbook + Operator PWA',
    resolution:
      'Machine operators run timer-driven shifts from their mobile app, pause for breakdowns, and request approved diesel fills. DE-CPM flags burn variance automatically against expected L/hr consumption.',
    problems: [
      {
        code: 'P6.1',
        text: 'Tracking 30 to 50 machines across 40+ projects by phone leaves owned rigs idle at one site while duplicates are rented at another.',
      },
      {
        code: 'P6.2',
        text: 'Paper diesel logs hide siphoning. At 5 to 15 L/hr across 30 to 50 rigs, a 10% fuel theft rate represents ₹50 to 150 Cr lost annually.',
      },
      {
        code: 'P6.3',
        text: 'Maintenance depends on verbal updates with no hour-meter tracking for oil, filters, or service intervals, causing costly mid-pour breakdowns.',
      },
      {
        code: 'P6.4',
        text: 'Tire and spare part lifecycles lack installation records and project-level cost attribution.',
      },
      {
        code: 'P6.5',
        text: 'Inter-project rig shifting costs (low-bed trailer, fuel, transit idle time) are paid in cash and billed to the wrong project.',
      },
      {
        code: 'P6.6',
        text: 'No hourly utilization data exists to make objective buy-vs-rent decisions.',
      },
      {
        code: 'P6.7',
        text: 'Insurance, fitness, and pollution certificate expiries stay in memory, exposing the firm to uninsured accident liability.',
      },
    ],
  },
  {
    number: '07',
    title: 'Site Operations & Progress Tracking',
    group: 'site-labor-fleet',
    riskTag: '10x defect rework cost',
    moduleRef: 'Daily Workbook, Task Broadcast & Milestones',
    resolution:
      'Structured Daily Workbooks replace paper site diaries with searchable, project-tagged logs. Task Broadcast assigns deadlines with mandatory completion photos and surfaces overdue tasks instantly.',
    problems: [
      {
        code: 'P7.1',
        text: 'Verbal progress reports ("80% done sir") lack photo proof, measurement verification, or milestone context across 40+ sites.',
      },
      {
        code: 'P7.2',
        text: 'Site photos trapped in the CEO phone gallery lack project tags, timestamps, and geotags needed for government billing proof.',
      },
      {
        code: 'P7.3',
        text: 'Physical visits cover only 2 to 3 sites weekly, letting defects hide until rectification costs 10x more.',
      },
      {
        code: 'P7.4',
        text: 'Tasks assigned verbally or on WhatsApp leave no deadline, owner record, or proof of completion.',
      },
      {
        code: 'P7.5',
        text: 'Inconsistent Daily Progress Reports (DPR) consume 30 minutes per supervisor nightly and flood the CEO with 15+ WhatsApp messages at 10 PM.',
      },
      {
        code: 'P7.6',
        text: 'Absence of verified site check-ins makes field attendance accountability and safety oversight unreliable.',
      },
    ],
  },
  {
    number: '08',
    title: 'Gate, Weighbridge & Security',
    group: 'site-labor-fleet',
    riskTag: 'Inward/Outward Theft Control',
    moduleRef: 'Gate & Weighbridge Log',
    resolution:
      'Digital inward and outward gate passes capture vehicle number, party, gross/tare/net weight, and mandatory photos tied directly to POs. Outward scrap or transfers require admin approval before exit.',
    problems: [
      {
        code: 'P8.1',
        text: 'Paper gate registers fail to link truck entries to POs, enabling short deliveries (10 MT billed vs 8 MT unloaded).',
      },
      {
        code: 'P8.2',
        text: 'Scrap, returned goods, and inter-site transfers exit without Outward Gate Passes or management sign-off.',
      },
      {
        code: 'P8.3',
        text: 'Paper weighbridge slips get lost, damaged, or altered without digital linkage to delivery records.',
      },
    ],
  },
  {
    number: '09',
    title: 'Subcontractor Management',
    group: 'procurement-billing',
    riskTag: '₹30 to 80 L leakage / project',
    moduleRef: 'Subcontractors & Ledger Deductions',
    resolution:
      'Centralized subcontractor logs reconcile work executed against issued material, machinery hire, advances, retention, and TDS before any payout enters the approval queue.',
    problems: [
      {
        code: 'P9.1',
        text: 'Manual subcontractor settlement math (work done minus materials, machine hire, penalties, advances, TDS, retention) takes 2 to 3 days per contractor.',
      },
      {
        code: 'P9.2',
        text: 'Firm-issued cement and steel go un-deducted from subcontractor bills, leaking ₹20 to 50 Lakh annually per project.',
      },
      {
        code: 'P9.3',
        text: 'Unbilled use of firm JCBs or mixers by subcontractors leaks another ₹10 to 30 Lakh annually per project.',
      },
      {
        code: 'P9.4',
        text: 'No performance history tracks quality, schedule adherence, safety, or billing accuracy across subcontractors.',
      },
    ],
  },
  {
    number: '10',
    title: 'Scrap & Waste Management',
    group: 'procurement-billing',
    riskTag: '₹5 to 15 Cr unrecorded sales',
    moduleRef: 'Scrap Income + Outward Gate Pass',
    resolution:
      'Scrap disposals (steel cut pieces, empty cement bags, shuttering wood, old parts) pair an admin-approved Outward Gate Pass with recorded Scrap Income posted straight to project financials.',
    problems: [
      {
        code: 'P10.1',
        text: 'Steel scrap, empty bags, shuttering waste, and old parts are sold off-book. At ₹3,000 Cr scale, ₹5 to 15 Cr annually risks going unrecorded.',
      },
      {
        code: 'P10.2',
        text: 'Staff-buyer collusion enables below-market scrap sales without rate verification or competitive checks.',
      },
      {
        code: 'P10.3',
        text: 'Even recorded scrap sales often miss proper project P&L entry, creating tax compliance exposure.',
      },
    ],
  },
  {
    number: '11',
    title: 'Banking, Loans & Financial Instruments',
    group: 'survival-finance',
    riskTag: '₹100 to 200 Cr BG exposure',
    moduleRef: 'Bank & Cash, Loans, EMI & Alerts',
    resolution:
      'Consolidated bank/OD/CC balances, loan schedules, automated EMI calendars, and upcoming 30-day deadline alerts surface liquidity, debt obligations, and expiry dates inside one dashboard.',
    problems: [
      {
        code: 'P11.1',
        text: 'Tracking term loans, CC, OD, and vehicle loans in memory risks missed EMIs, 2% to 4% penal interest, and credit score damage.',
      },
      {
        code: 'P11.2',
        text: 'Bank Guarantees totaling ₹100 to 200 Cr sit in diaries. One missed expiry forfeits margin money worth ₹5 to 10 Cr.',
      },
      {
        code: 'P11.3',
        text: 'Letters of Credit for imported equipment lack systematic expiry and document tracking.',
      },
      {
        code: 'P11.4',
        text: 'No consolidated view shows total debt, debt-to-equity, or DSCR for borrowing decisions.',
      },
      {
        code: 'P11.5',
        text: 'Multi-bank cash balances require passbook checks or phone calls instead of real-time consolidated cash visibility.',
      },
    ],
  },
  {
    number: '12',
    title: 'Document Management',
    group: 'governance-docs',
    riskTag: 'Rework & Expiry Liability',
    moduleRef: 'Document Vault + Role-Based Access',
    resolution:
      'Project contracts, drawings, BOQs, NOCs, and insurance certificates move out of WhatsApp into a searchable, project-scoped Document Vault with expiry tracking and strict role access.',
    problems: [
      {
        code: 'P12.1',
        text: 'Contracts, drawings, BOQs, approvals, and NOCs sit scattered in WhatsApp chats and physical binders, lost when phones change.',
      },
      {
        code: 'P12.2',
        text: 'Zero drawing version control lets sites build from outdated revisions, causing lakhs in rework.',
      },
      {
        code: 'P12.3',
        text: 'Unmonitored expiry dates allow insurance, licenses, and fitness certificates to lapse silently.',
      },
      {
        code: 'P12.4',
        text: 'Finding a single contract clause requires digging through physical files or months of chat threads.',
      },
      {
        code: 'P12.5',
        text: 'No permission boundary separates sensitive financial contracts from general site staff.',
      },
    ],
  },
  {
    number: '13',
    title: 'Reporting & Audit Readiness',
    group: 'governance-docs',
    riskTag: '3 to 4 week audit panic',
    moduleRef: 'Executive MIS, Export Center & Audit Log',
    resolution:
      'One-click Executive MIS reports, Excel/PDF export center, automated PowerPoint progress decks (pptxgenjs), read-only Auditor portal, and an immutable AuditLog turn reporting into a review step.',
    problems: [
      {
        code: 'P13.1',
        text: 'Monthly P&L takes 15 to 20 days to assemble manually, making decisions stale before reports arrive.',
      },
      {
        code: 'P13.2',
        text: 'Client progress reports consume 2 to 3 days each cycle, delaying billing and eroding confidence.',
      },
      {
        code: 'P13.3',
        text: 'CAG, statutory, and tax audit preparation stalls operations for 3 to 4 weeks.',
      },
      {
        code: 'P13.4',
        text: 'No immutable trail records who approved major payments, weakening defense during tax assessments or disputes.',
      },
      {
        code: 'P13.5',
        text: 'Board decks, bank submissions, and tender presentations are rebuilt manually from scratch every time.',
      },
    ],
  },
  {
    number: '14',
    title: 'Approvals & Decision-Making',
    group: 'governance-docs',
    riskTag: '3 to 5 day decision lag',
    moduleRef: 'Unified Approvals Queue',
    resolution:
      'Material requests, petty cash refills, fuel fills, and subcontractor bills land in one mobile-ready Approvals Queue with attached photo proof, requester identity, and recorded decision reasons.',
    problems: [
      {
        code: 'P14.1',
        text: 'Verbal and phone approvals leave zero record of who approved what, when, and why.',
      },
      {
        code: 'P14.2',
        text: 'When the CEO travels or enters meetings, procurement, fuel, and labor payouts stall for days.',
      },
      {
        code: 'P14.3',
        text: 'No approval hierarchy separates a ₹500 petty cash request from a ₹50 Lakh vendor invoice.',
      },
      {
        code: 'P14.4',
        text: 'Phone tag stretches average approval turnaround to 3 to 5 days, straining supplier trust.',
      },
    ],
  },
  {
    number: '15',
    title: 'Petty Cash & Miscellaneous Expenses',
    group: 'survival-finance',
    riskTag: '₹150 to 240 Cr micro-leakage',
    moduleRef: 'Site Petty Cash Wallet',
    resolution:
      'Every loose site spend is photographed, categorized, and deducted from a live wallet balance. Refill requests flow through the Approvals Queue, feeding project P&L automatically.',
    problems: [
      {
        code: 'P15.1',
        text: 'Small site spends (tea, worker food, emergency fuel, tolls, hardware) are paid verbally with zero categorization or reconciliation.',
      },
      {
        code: 'P15.2',
        text: 'Loose petty cash leaks 5% to 8% of site cost. At ₹3,000 Cr scale, that reaches ₹150 to 240 Cr annually.',
      },
      {
        code: 'P15.3',
        text: 'Weekly wallet gaps (₹18,000 claimed vs ₹20,000 issued) go unexplained and accumulate to lakhs per site.',
      },
    ],
  },
  {
    number: '16',
    title: 'Client Billing & Revenue Recognition',
    group: 'procurement-billing',
    riskTag: '₹150 Cr blocked retention',
    moduleRef: 'RA Bills, Govt File Tracker & Retention Vault',
    resolution:
      'GST-format RA bills, milestone tracking, desk-by-desk Govt File Movement tracking, Receivables Aging buckets, and a Retention/EMD vault turn collections into measurable follow-ups.',
    problems: [
      {
        code: 'P16.1',
        text: 'Manual government RA bills get rejected for formatting or measurement errors, delaying cash by weeks.',
      },
      {
        code: 'P16.2',
        text: 'Private milestone invoices depend on memory, postponing revenue recognition and inflows.',
      },
      {
        code: 'P16.3',
        text: 'Retention money (5% to 10%, roughly ₹150 Cr at 5% of ₹3,000 Cr) stays blocked indefinitely after Defect Liability Periods if forgotten.',
      },
      {
        code: 'P16.4',
        text: 'Missing client Form 16A TDS certificates block ITR tax credits, causing effective double taxation.',
      },
    ],
  },
];

export const DE_CPM_COMPOUND_EFFECTS: CompoundLoop[] = [
  {
    title: 'Material Theft Loop',
    chain: 'No Gate Tracking + No Stock Reconciliation + No 3-Way Match',
    impact: 'Short deliveries and excess BOQ consumption go unseen until year-end.',
  },
  {
    title: 'Fuel Theft Loop',
    chain: 'Paper Diesel Slips + No Machine Hour Timer + No Location Check',
    impact: 'Siphoning stays invisible across 30 to 50 rigs operating daily.',
  },
  {
    title: 'Ghost Worker Loop',
    chain: 'Paper Hazri Diary + No Photo Verification + No Task Proof',
    impact: 'Inflated headcounts pass directly into monthly wage payouts.',
  },
  {
    title: 'Tax Penalty Loop',
    chain: 'Dual Firm Memory + No Compliance Calendar + Manual TDS/ITC',
    impact: 'Missed credits and filing interest compound quarter over quarter.',
  },
  {
    title: 'Cash Flow Crisis Loop',
    chain: 'Stuck Vasuli Bills + No Aging Buckets + Gut-Feel Liquidity',
    impact: 'Forces 14% to 18% emergency borrowing while earned bills sit idle.',
  },
  {
    title: 'Hidden Project Loss Loop',
    chain: 'Stale Monthly P&L + Mixed Overhead + Zero Budget Alerts',
    impact: 'Loss-making projects drain cash for months before detection.',
  },
];

export const DE_CPM_BEFORE_AFTER: BeforeAfterRow[] = [
  {
    job: 'Morning hazri (90 workers)',
    before: '45 min paper roll call, then re-typed into wage sheets',
    after: '4 min on mobile phones, photo-backed, wage sheet ready',
    recovered: '~40 min saved every morning',
  },
  {
    job: 'Diesel reconciliation',
    before: 'Monthly guess comparing two disconnected notebooks',
    after: 'Same-day burn variance flag per machine vs running hours',
    recovered: 'Fuel leaks caught in week one',
  },
  {
    job: 'Material receipt & gate',
    before: 'Chowkidar note ("approx 2 brass") + ledger + phone call',
    after: 'Gate weight + truck photos + GRN 3-way match in one flow',
    recovered: 'Shortages flagged the same day',
  },
  {
    job: 'Project-wise P&L',
    before: 'Compiled 3 weeks after month-end from scattered records',
    after: 'Live ex-GST P&L per project straight from daily entries',
    recovered: 'Decisions made on today numbers',
  },
  {
    job: 'GST & ITC prep',
    before: '2-day panic before due dates chasing missing vendor bills',
    after: 'GSTR-1/3B/9 prep and ITC reconciliation always current',
    recovered: 'Filing day becomes review day',
  },
  {
    job: 'Executive site reports',
    before: 'Sunday night manual slides assembled from WhatsApp memory',
    after: 'One-click Executive MIS PDF/Excel + auto-generated PPTs',
    recovered: 'Leadership weekends returned',
  },
];

export const DE_CPM_GALLERY_GROUPS: { id: DeCpmScreenshotGroup | 'all-desktop'; label: string }[] = [
  { id: 'all-desktop', label: 'All Desktop (27)' },
  { id: 'platform', label: 'Entry & Admin (5)' },
  { id: 'site-ops', label: 'Site Ops (5)' },
  { id: 'procurement', label: 'Material & Match (5)' },
  { id: 'billing', label: 'Billing & Vasuli (4)' },
  { id: 'finance-tax', label: 'Finance & Tax (5)' },
  { id: 'reports', label: 'Reports & Audit (3)' },
  { id: 'mobile', label: 'Mobile PWAs (6)' },
];

const localDesktop = (
  file: string,
  title: string,
  group: DeCpmScreenshotGroup,
  groupLabel: string,
  caption: string,
): DeCpmScreenshot => ({
  file,
  url: resolveMediaUrl(`/assets/de-cpm/${file}`, { width: 1400 }),
  title,
  group,
  groupLabel,
  device: 'desktop',
  caption,
});

const localMobile = (file: string, title: string, caption: string): DeCpmScreenshot => ({
  file,
  url: resolveMediaUrl(`/assets/de-cpm/${file}`, { width: 720 }),
  title,
  group: 'mobile',
  groupLabel: 'Mobile PWA',
  device: 'mobile',
  caption,
});

export const DE_CPM_SCREENSHOTS: DeCpmScreenshot[] = [
  // Feature & Entry / Admin (5)
  localDesktop('dashboard.jpg', 'Main Project Operations Dashboard', 'platform', 'Entry & Admin', 'Live contract value, cash position, machine status, fuel flags, 30-day deadlines, and pending approvals.'),
  localDesktop('app-hub.jpg', 'Project Hub (6 Demo Sites)', 'platform', 'Entry & Admin', 'Unified firm launcher showing all active sites isolated by GST or Non-GST tax mode.'),
  localDesktop('login-hub.jpg', 'Nine-Door Sign-In Hub', 'platform', 'Entry & Admin', 'Dedicated role login entry separating internal teams, vendors, and auditors.'),
  localDesktop('admin-overview.jpg', 'Admin Control Room Overview', 'platform', 'Entry & Admin', 'Live account counters, projects, vendor app status, and activity feed.'),
  localDesktop('admin-team-accounts.jpg', 'Role-Scoped Team Accounts', 'platform', 'Entry & Admin', 'One account, one role, one project scope per staff member.'),

  // Site Ops (5)
  localDesktop('approvals-queue.jpg', 'Unified Approvals Queue', 'site-ops', 'Site Ops', 'Single decision queue for materials, petty cash, fuel refills, and subcontractor bills.'),
  localDesktop('daily-workbook.jpg', 'Daily Workbook (Digital Site Diary)', 'site-ops', 'Site Ops', 'Searchable site diary replacing handwritten paper logs.'),
  localDesktop('labor-attendance.jpg', 'Labor & Mistri Hazri', 'site-ops', 'Site Ops', 'Per-shift gang counts with photo proof feeding wage sheets.'),
  localDesktop('machinery-logbook.jpg', 'Machinery & Diesel Logbook', 'site-ops', 'Site Ops', 'Automatic fuel-variance flags comparing actual liters filled against expected running hours.'),
  localDesktop('site-petty-cash.jpg', 'Site Petty Cash Wallet', 'site-ops', 'Site Ops', 'Categorized loose site spends with wallet balance and refill approvals.'),

  // Material & Match (5)
  localDesktop('material-requests.jpg', 'Material Receipt & Issue Pipeline', 'procurement', 'Material & Match', '6-stage material pipeline tracking indents from request to site receipt.'),
  localDesktop('gate-register.jpg', 'Gate & Weighbridge Log', 'procurement', 'Material & Match', 'Inward and outward passes capturing vehicle, gross, tare, and net weights with photos.'),
  localDesktop('grn-matching.jpg', 'GRN & 3-Way Matching', 'procurement', 'Material & Match', 'Matches PO vs Gate Weighbridge entry vs Goods Received Note before payout.'),
  localDesktop('vendor-invoices.jpg', 'Vendor Invoices & Hold Rules', 'procurement', 'Material & Match', 'Blocks mismatched or duplicate vendor bills before they enter payment runs.'),
  localDesktop('subcontractors.jpg', 'Subcontractors Management', 'procurement', 'Material & Match', 'Tracks Thekedar bills, issued material recoveries, machinery deductions, and retention.'),

  // Billing & Vasuli (4)
  localDesktop('client-invoices.jpg', 'RA Bills & Client Invoices', 'billing', 'Billing & Vasuli', 'GST-format Running Account bills with retention and Measurement Book tracking.'),
  localDesktop('receivables-aging.jpg', 'Receivables Aging (Vasuli)', 'billing', 'Billing & Vasuli', 'Aging buckets surfacing overdue client balances across active contracts.'),
  localDesktop('file-tracker.jpg', 'Govt File Movement Tracker', 'billing', 'Billing & Vasuli', 'Tracks bill movement desk by desk across JE, EE, SE, Accounts, and Treasury.'),
  localDesktop('retention-emd.jpg', 'Retention & EMD Vault', 'billing', 'Billing & Vasuli', 'Monitors blocked retention money, bank guarantees, and Defect Liability release dates.'),

  // Finance & Tax (5)
  localDesktop('pnl.jpg', 'Project-Wise P&L (ex-GST)', 'finance-tax', 'Finance & Tax', 'Live revenue versus material, labor, fuel, and subcontractor cost shares.'),
  localDesktop('gst-filing.jpg', 'GST Filing (GSTR-1, 3B, 9)', 'finance-tax', 'Finance & Tax', 'Output tax, ITC balance, net payable, and 90-day filing checklist.'),
  localDesktop('itc-register.jpg', 'ITC Reconciliation Register', 'finance-tax', 'Finance & Tax', 'Flags suppliers who received payment without filing GST returns.'),
  localDesktop('tds-register.jpg', 'TDS Register (194C / 26AS)', 'finance-tax', 'Finance & Tax', 'Centralizes deducted, payable, and Form 16A certificate-collected TDS entries.'),
  localDesktop('bank-cash.jpg', 'Bank & Cash Management', 'finance-tax', 'Finance & Tax', 'Live consolidated balances across Current, OD, and CC accounts.'),

  // Reports & Audit (3)
  localDesktop('reports-mis.jpg', 'Executive MIS Reports', 'reports', 'Reports & Audit', 'One-page project progress, pending approvals, and attendance briefing.'),
  localDesktop('project-ppt.jpg', 'Automated Project PPT Builder', 'reports', 'Reports & Audit', 'Server-side PowerPoint report generator using live metrics and project photos.'),
  localDesktop('auditor-desktop.jpg', 'Auditor Portal (Read-Only)', 'reports', 'Reports & Audit', 'Full visibility into records and money trails with zero edit buttons.'),

  // Mobile Field PWAs (6)
  localMobile('m-login-hub.jpg', 'Mobile Sign-In Hub', 'Role-specific PWA install screen for Android and iOS.'),
  localMobile('m-engineer-home.jpg', 'Site Engineer App', 'Pricing-blind incoming deliveries and field tasks.'),
  localMobile('m-operator-shift-running.jpg', 'Operator Active Shift', 'Live running shift timer linked to diesel logs.'),
  localMobile('m-manager-approvals.jpg', 'Manager Approvals', 'Approve or reject site requests between site visits.'),
  localMobile('m-vendor-dispatch-form.jpg', 'Vendor Dispatch Form', 'Mandatory driver, vehicle, truck, and material photos.'),
  localMobile('m-auditor-home.jpg', 'Auditor Mobile App', 'Read-only mobile access to firm records and trails.'),
];

export const DE_CPM_SCREENSHOT_MAP: Record<string, DeCpmScreenshot> = Object.fromEntries(
  DE_CPM_SCREENSHOTS.map((s) => [s.file, s]),
);
