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
  driveId: string;
  url: string;
  title: string;
  group: DeCpmScreenshotGroup;
  groupLabel: string;
  device: 'desktop' | 'mobile';
  caption: string;
}

function gdriveImg(id: string, width: number): string {
  return `https://lh3.googleusercontent.com/d/${id}=w${width}`;
}

export const DE_CPM_ASSETS = {
  deckPdfUrl: '/assets/aistudio/DE-CPM-Presentation__3__263853bb.pdf',
  deckPdfFilename: 'DE-CPM-Demo-Pitch-Deck.pdf',
  deckSlideCount: 38,
  linkedinPdfUrl: '/assets/DE-CPM-LinkedIn-Case-Study-Square.pdf',
  linkedinPdfFilename: 'DE-CPM-Case-Study-Square.pdf',
  linkedinPdfPages: 18,
  driveDesktopFolderUrl: 'https://drive.google.com/drive/folders/1lGnbBfQPiKbzc2W8KjFyFKMgsD_KMZPT',
  driveMobileFolderUrl: 'https://drive.google.com/drive/folders/1AnSZcHK5RT5_LHr317DB2jzUsYzb9Ukp',
  liveDemoUrl: 'https://cpm-software.vercel.app/',
};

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
  { id: 'all-desktop', label: 'All Desktop (65)' },
  { id: 'platform', label: 'Platform & Entry (6)' },
  { id: 'admin', label: 'Admin Control Room (8)' },
  { id: 'site-ops', label: 'Site Operations (11)' },
  { id: 'procurement', label: 'Procurement & Match (6)' },
  { id: 'billing', label: 'Billing & Vasuli (6)' },
  { id: 'finance-tax', label: 'Finance, Tax & Banking (16)' },
  { id: 'reports', label: 'Reports & Read-Only (12)' },
  { id: 'mobile', label: 'Mobile PWAs (19)' },
];

const d = (
  file: string,
  driveId: string,
  title: string,
  group: DeCpmScreenshotGroup,
  groupLabel: string,
  caption: string,
): DeCpmScreenshot => ({
  file,
  driveId,
  url: gdriveImg(driveId, 1400),
  title,
  group,
  groupLabel,
  device: 'desktop',
  caption,
});

const m = (
  file: string,
  driveId: string,
  title: string,
  caption: string,
): DeCpmScreenshot => ({
  file,
  driveId,
  url: gdriveImg(driveId, 800),
  title,
  group: 'mobile',
  groupLabel: 'Mobile PWA',
  device: 'mobile',
  caption,
});

export const DE_CPM_SCREENSHOTS: DeCpmScreenshot[] = [
  // Platform & Entry (6)
  d('landing-hero.png', '1P0K2ZjrjU-Ao-CykMse0oZTef4FqFFnu', 'Product Landing Hero', 'platform', 'Platform & Entry', 'Public DE-CPM storefront and edition introduction.'),
  d('landing-flow.png', '1vyQEU6vOSoMII-qI2mkoGhiYVnCTeF7p', 'Contact & Agency Section', 'platform', 'Platform & Entry', 'Closing inquiry section inviting contractors to talk with the build team.'),
  d('landing-portals.png', '1Hiw6ZR8wjeaAqndQRtohkSpuoVhQHVcO', 'Field Hierarchy & Material Flow', 'platform', 'Platform & Entry', 'Overview of role-scoped field apps and the 6-stage material pipeline.'),
  d('login-hub.png', '19LZntVU1m_DF98ynWBzPo8zdk-6jdtBb', 'Nine-Door Sign-In Hub', 'platform', 'Platform & Entry', 'Dedicated role login entry separating team and vendor access.'),
  d('login-admin.png', '1B984bFB3XA7DmjHC3mrMZywToKC-ZvRz', 'CEO Admin Sign-In', 'platform', 'Platform & Entry', 'Separate owner control-room authentication URL.'),
  d('app-hub.png', '1GBBqCOCZHH7SgVWoHiyIvK8jo0kwETHB', 'Project Hub (6 Demo Sites)', 'platform', 'Platform & Entry', 'Unified firm launcher showing all active demo sites scoped to tax mode.'),

  // Admin Control Room (8)
  d('admin-Overview.png', '1kuENV0daoWVW7ealEhuSmqMmQLfOp3qi', 'Admin Overview', 'admin', 'Admin Control Room', 'Live account counters, projects, vendor app status, and activity feed.'),
  d('admin-TeamAccounts.png', '1sKcgVth19ynGrlXtSx9X55PvO4FAElp5', 'Team Accounts', 'admin', 'Admin Control Room', 'One account, one role, one project scope per staff member.'),
  d('admin-VendorAccess.png', '1da46I2FYdNK5l1D8eU7JqiAM5t2yXbLI', 'Vendor Portal Access', 'admin', 'Admin Control Room', 'Grant, reset, or revoke isolated Vendor App credentials.'),
  d('admin-FirmDetails.png', '16L7V595kZy4tjIRdYmMOp0hBSaZwygLP', 'Firm Details & Tax Mode', 'admin', 'Admin Control Room', 'GSTIN, PAN, state, and address driving GST invoice headers.'),
  d('admin-ProjectDetails.png', '1NQC04HbO0bpSxYVbQIRHKhGeunJ-zEL_', 'Project Details Master', 'admin', 'Admin Control Room', 'Contract values, clients, dates, and Govt/Private badges.'),
  d('admin-MastersRequirements.png', '17pT0Wgymdt9dkBQ0fzyjzJMrqx8fOK9a', 'Masters & Requirements', 'admin', 'Admin Control Room', 'Shared materials, machinery, units, and rate heads.'),
  d('admin-Security.png', '1FKFruauDNvC9FhrCb2-QmyzmOqhpITkR', 'Security & Audit Policy', 'admin', 'Admin Control Room', 'scrypt hashing, 12-hour HMAC sessions, and 5-attempt lockout.'),
  d('firm-settings.png', '1I5E9PN1sAVjg-xDJDaBwTVr3eFWEPJPI', 'Firm Settings', 'admin', 'Admin Control Room', 'Tenant configuration, preferences, and edition controls.'),

  // Site Operations (11)
  d('project-hub.png', '1IqpWygFbbF47wocMccWY4sz-PX797yB3', 'Project Hub', 'site-ops', 'Site Operations', 'One firm, one project at a time: switch context cleanly across sites.'),
  d('new-project.png', '1M03hk2UddsBTKC60VPhbeOIfANHKU9vP', 'Create New Project', 'site-ops', 'Site Operations', 'Setup workflow for Govt, Private, NGO, or PPP contracts.'),
  d('dashboard.png', '1ZC8scOUeNmmaFCbCufS_hlKsqPEhOaao', 'Project Operations Dashboard', 'site-ops', 'Site Operations', 'Contract value, cash strip, machine status, fuel flags, and 30-day deadlines.'),
  d('approvals-queue.png', '1l3-mLJD4JUejXCWbGqhMOsW0XVD0iJRx', 'Approvals Queue', 'site-ops', 'Site Operations', 'Single decision queue for materials, petty cash, fuel, and bills.'),
  d('daily-workbook.png', '1QAjfXzbETBkM8opKzuIWUGVR_ud5Jm0-', 'Daily Workbook', 'site-ops', 'Site Operations', 'Searchable digital site diary replacing paper logs.'),
  d('broadcast-tasks.png', '1HfNp1966Xr9y-gRQ07O9QqEKAI0Ez91m', 'Task Broadcast', 'site-ops', 'Site Operations', 'Assign tasks by priority and due date with mandatory photo proof.'),
  d('material-requests.png', '13nV4-B9HncGel9GHK2SpW5BpDe_wNS3c', 'Material Receipt & Issue', 'site-ops', 'Site Operations', '6-stage material pipeline tracking indents from request to site receipt.'),
  d('gate-register.png', '15_Orh0HQ8ZXX3FwRSP3Ab6dhRAU-8nRv', 'Gate & Weighbridge Log', 'site-ops', 'Site Operations', 'Inward/outward passes recording vehicle, gross/tare/net weight, and photos.'),
  d('labor-attendance.png', '19esNCOnz-zWqnespExNdmK_LjGaiE2bS', 'Labor & Mistri Hazri', 'site-ops', 'Site Operations', 'Per-shift gang counts with photo proof feeding wage calculation.'),
  d('machinery-logbook.png', '1NtZAOLMD-lcihU3GWS7Xkia_rxuQVBhD', 'Machinery & Diesel Logbook', 'site-ops', 'Site Operations', 'Automatic fuel-variance flags comparing actual L filled vs expected hours.'),
  d('site-petty-cash.png', '1WJzFkzhyYIzYx6PgRPbVeZ2glGfLcAw6', 'Site Petty Cash Wallet', 'site-ops', 'Site Operations', 'Categorized loose site spends with wallet balance and refill approvals.'),

  // Procurement & Match (6)
  d('vendor-directory.png', '1RKFN_svjkG3o5Ur76lmVqI0rfwtdNeuZ', 'Vendor Master Directory', 'procurement', 'Procurement & Match', 'Supplier GSTIN, categories, terms, and performance context.'),
  d('purchase-orders.png', '1VvAIwf1I-qB-AXYY9JQu2f3ARELjeF90', 'Rate Contracts & POs', 'procurement', 'Procurement & Match', 'Approved purchase orders locked to agreed material rates.'),
  d('grn-matching.png', '1BjH48ucGgTEROib5sMHpFmu-1E3G7p4v', 'GRN & 3-Way Matching', 'procurement', 'Procurement & Match', 'Matches PO vs Gate Weighbridge entry vs Goods Received Note.'),
  d('vendor-invoices.png', '1Zo3fjlWL_PnnmMlZM9jEUrGKCgiMCUjL', 'Vendor Invoices & Matching', 'procurement', 'Procurement & Match', 'Blocks mismatched invoices before they reach the payment queue.'),
  d('vendor-payments.png', '1THC89vw2wsfgFMO-btjrA8-rSmepVI7L', 'Vendor Payment Management', 'procurement', 'Procurement & Match', 'Scheduled settlement runs with TDS handled line by line.'),
  d('subcontractors.png', '1DB2bRwdWUxVHVhUrK_dgk0Wqk1_2Afic', 'Subcontractors Management', 'procurement', 'Procurement & Match', 'Tracks Thekedar bills, issued material, machinery deductions, and retention.'),

  // Billing & Vasuli (6)
  d('client-invoices.png', '1Ssihb8mlYj8hp1UOOXsDsvpaWRQlBWs-', 'RA Bills & Client Invoices', 'billing', 'Billing & Vasuli', 'GST-format Running Account bills with retention and MB note tracking.'),
  d('receivables-aging.png', '1t09SUmEQvZ5WWqT3DE4Ui-bPgTnak2b0', 'Receivables Aging (Vasuli)', 'billing', 'Billing & Vasuli', 'Aging buckets surfacing overdue client balances clearly.'),
  d('file-tracker.png', '1XNRPYh5M9FD-QaWF8KEgrxy4Qp8gZVuZ', 'Govt File Movement Tracker', 'billing', 'Billing & Vasuli', 'Tracks bill movement desk by desk across JE, EE, SE, Accounts, and Treasury.'),
  d('client-receipts.png', '10bMUjJUljuGJWXmCv7FGmXWrAQCs_kQ7', 'Client Receipts & TDS Certs', 'billing', 'Billing & Vasuli', 'Logs collections alongside Form 16A certificate collection status.'),
  d('retention-emd.png', '1X0yGnN5pX_kysD7IIQ8WnhPCkutn1q9L', 'Retention & EMD Vault', 'billing', 'Billing & Vasuli', 'Monitors blocked retention money, BGs, and Defect Liability release dates.'),
  d('advances-emd.png', '1uDYbn59DT3Knfv9Yz2xVmC5BXO7z43m6', 'Mobilization Advances & EMD', 'billing', 'Billing & Vasuli', 'Tracks advance recoveries and security deposits per contract.'),

  // Finance, Tax & Banking (16)
  d('pnl.png', '1IIYlzftYTRy3Pm08OT30tW2CN1ISM-zm', 'Project-Wise P&L (ex-GST)', 'finance-tax', 'Finance, Tax & Banking', 'Live revenue vs material, labor, fuel, and subcontractor expense shares.'),
  d('wip-tracker.png', '1dGbvda-DdX1WoxWmW6gEKREqQVmFuOez', 'WIP Tracker', 'finance-tax', 'Finance, Tax & Banking', 'Tracks cost incurred vs revenue billed for accurate bank reporting.'),
  d('daybook.png', '1W5sEwqt22Zi9zhUWTeBc5lcGIa6cona7', 'Daybook & Journals', 'finance-tax', 'Finance, Tax & Banking', 'Chronological financial posting ledger linked to site approvals.'),
  d('accounts.png', '1Y29FuF3V54Sj7FQsyFSHtCWSktDs7Yzc', 'Chart of Accounts & Ledgers', 'finance-tax', 'Finance, Tax & Banking', 'Structured accounting heads keeping overhead separate from site costs.'),
  d('gst-filing.png', '1PlNU1NPfJEn9XymyBZZelpS1vrcTs8bz', 'GST Filing (GSTR-1, 3B, 9)', 'finance-tax', 'Finance, Tax & Banking', 'Output tax, ITC, net payable, and 90-day filing checklist.'),
  d('itc-register.png', '1MGvRCQLAN4ft-Sar1-LI6kMBumOvH5gP', 'ITC Reconciliation Register', 'finance-tax', 'Finance, Tax & Banking', 'Flags vendors who took payment without filing GST returns.'),
  d('tds-register.png', '1jgb7X84IIGfAtkJVpDAx27hshMKr9FSt', 'TDS Register (194C / 26AS)', 'finance-tax', 'Finance, Tax & Banking', 'Centralizes deducted, payable, and certificate-collected TDS rows.'),
  d('tax-calendar.png', '1TFxmkuRUQizj0MrXPIrcmsLhNdB0jMYL', 'Tax Compliance Calendar', 'finance-tax', 'Finance, Tax & Banking', 'Upcoming GST, TDS, and advance tax due dates ahead of deadlines.'),
  d('bank-cash.png', '18jlgymWPiufGfzhrav2S9vjQ9_RNwlRc', 'Bank & Cash Management', 'finance-tax', 'Finance, Tax & Banking', 'Live consolidated balances across Current, OD, and CC accounts.'),
  d('bank-accounts.png', '1qX3LoPU9WxW39ZBwVPaDDNj9gu1gLdMe', 'Bank Account Register', 'finance-tax', 'Finance, Tax & Banking', 'Multi-bank account directory with inflows and outflows.'),
  d('loan-management.png', '1_-DrS15vgbiIPaX1bCy8S1dJ9PwkvAPv', 'Loan Management', 'finance-tax', 'Finance, Tax & Banking', 'Term loans, equipment financing, and total debt visibility.'),
  d('emi-calendar.png', '1aZeGl1V180AAeSB4dAC2o88pghSMC-ON', 'EMI Calendar', 'finance-tax', 'Finance, Tax & Banking', 'Scheduled loan repayments with advance due alerts.'),
  d('payroll.png', '1-USGmd9xFm_x-pFOueYgvL1A2Yxo6wxn', 'Staff Payroll', 'finance-tax', 'Finance, Tax & Banking', 'Attendance-fed payroll tracking wages, staff check-ins, and statutory items.'),
  d('scrap-income.png', '1LB7-bwaKokm0q2-6hv3jrO_8xkyhV05v', 'Scrap & Waste Income', 'finance-tax', 'Finance, Tax & Banking', 'Logs authorized scrap sales directly into project financials.'),
  d('finance-desktop.png', '14sqOe58aK4OGrpB8d-YLmHaKC19spnQB', 'Finance Portal Home', 'finance-tax', 'Finance, Tax & Banking', 'Dedicated Finance & Accounts desk isolated from admin security.'),
  d('alerts-notifications.png', '19nLrPith6sFeTHb2DEilqAi24IqqfSzm', 'Alerts & Notifications', 'finance-tax', 'Finance, Tax & Banking', 'Automated flags for deadlines, fuel anomalies, and approvals.'),

  // Reports & Read-Only (12)
  d('reports-mis.png', '18jAFA52AOdU2ty3r6wPcZT0UDoIJ5iH5', 'Executive MIS Reports', 'reports', 'Reports & Read-Only', 'One-page project progress, pending approvals, and attendance summaries.'),
  d('reports-financial.png', '1v8PVruhfvGkWeCfH6lbKT5V-4Nh-n055', 'Financial Reports', 'reports', 'Reports & Read-Only', 'Filterable P&L, receivables, payables, and tax exports.'),
  d('reports-operational.png', '1fhUbeGM-PVs-N8ilTffH-8SgtCKkdev6', 'Operational Reports', 'reports', 'Reports & Read-Only', 'Site logs, machine utilization, diesel variance, and hazri audits.'),
  d('reports-export.png', '1fh2j72MXD8ZSJvN4QsX-vo77PjxdKKsD', 'Export Center', 'reports', 'Reports & Read-Only', 'One-click Excel and PDF bundles for CAs, banks, and clients.'),
  d('project-ppt.png', '1kEY6ZI2RRe2Grp1P5wEgUMr06TPFh1aD', 'Automated Project PPTs', 'reports', 'Reports & Read-Only', 'Server-side PowerPoint report builder using project media.'),
  d('document-vault.png', '1MJd3t34dvHlGPPFa6yWthqzqv_pX-8w3', 'Document Vault', 'reports', 'Reports & Read-Only', 'Searchable repository for contracts, BOQs, drawings, and NOCs.'),
  d('milestones.png', '1SvpOO-pxMijqm7STICzTcR4CLj4Md31W', 'Project Milestones', 'reports', 'Reports & Read-Only', 'Milestone weights driving physical completion percentages.'),
  d('site-progress.png', '1yWsDEmnebjKZ3FIsVKbslBtGklY5Uull', 'Site Progress & Photos', 'reports', 'Reports & Read-Only', 'Timestamped, project-tagged site evidence archive.'),
  d('requirements.png', '1O2SD0-kzKOfBUKLs7x1ypFeoRIoQ_cdw', 'BOQ & Requirements', 'reports', 'Reports & Read-Only', 'Baseline BOQ specs tied to material consumption tracking.'),
  d('project-team.png', '1NEkLX99p_cqZtmVAiqlpMzgSgX-36w1s', 'Project Team Assignment', 'reports', 'Reports & Read-Only', 'Maps engineers, supervisors, and operators to exact projects.'),
  d('analyst-console.png', '1Rb2XfHh6Kj-JDtRJZ2tDuoS5_LW9-hYl', 'CPM Analyst Console', 'reports', 'Reports & Read-Only', 'Read-only cross-project monetary charts and cash analytics.'),
  d('auditor-desktop.png', '1uVM3wEhCyiGN--lL5uBdHCcYfZfenLxb', 'Auditor Portal (Read-Only)', 'reports', 'Reports & Read-Only', 'Full visibility into records and money trails with zero edit buttons.'),

  // Mobile PWAs (19)
  m('m-login-hub.png', '16RtIWfrl8hTDvjy0hG8-yBSrip4xtXi4', 'Mobile Sign-In Hub', 'Role-specific PWA install screen for Android and iOS.'),
  m('m-engineer-home.png', '1GQnyNXR65eVnMwxaZ9_kS5YAPYBQOZ6O', 'Site Engineer: Home', 'Incoming deliveries and tasks with zero pricing exposed.'),
  m('m-engineer-actions.png', '14XqMIQwwWpyaBL9hIvRoOoEbcqswwvQ-', 'Site Engineer: Actions', 'Quick mobile field entry actions and photo proof capture.'),
  m('m-engineer-requests.png', '1hnIh7f5hmty5JNFZBF2gXcZQpfksE-nW', 'Site Engineer: Requests', 'Track material requests from indent to site arrival.'),
  m('m-engineer-workbook.png', '19WxFHG-XwMs712jM2sFf4jDeEpFJXtjo', 'Site Engineer: Workbook', 'Log daily work, hours, and site notes in under a minute.'),
  m('m-operator-shift.png', '1CJywYacUhtUqYLBJr0WdJXMC2zTQCwoC', 'Operator: Machine Ready', 'One-tap shift start with fuel request and breakdown trigger.'),
  m('m-operator-shift-running.png', '1gOKQ2EI52p9BYs2Tak9JzSkotc1usXqx', 'Operator: Active Shift', 'Live running shift timer visible to the admin console.'),
  m('m-operator-tasks.png', '1p7IdkF1dUCkwb1NxMquvli4dAyau5ew1', 'Operator: Tasks', 'Daily machine assignments scoped to the operator.'),
  m('m-operator-logbook.png', '1V59gYasSTsPUPkFHuGm1Lyw7ryIr_Qwc', 'Operator: Logbook', 'Historical hours, diesel fills, and variance flags.'),
  m('m-manager-home.png', '1UTjx8UJthJwBhmL2p-R-PUeZUWF-PD8V', 'Manager: Home', 'Project Hub switching directly from the manager phone.'),
  m('m-manager-approvals.png', '1YpHUd5GIx1p9zfRiUlETJTslpmeHeRDP', 'Manager: Approvals', 'Approve or reject site requests between meetings.'),
  m('m-manager-attendance.png', '1rjMNzPqoNXU2znp2NWgd9JZ5VqQSBNoU', 'Manager: Attendance', 'Verify team and labor hazri counts from site.'),
  m('m-vendor-requests.png', '1z_pCedYU5wMwb8eks8rbBOOy0rma_woE', 'Vendor: New Requests', 'Isolated supplier queue showing only their own orders.'),
  m('m-vendor-dispatch.png', '1CpdR2Gy6ewvkOxRqGkcC-zVOUWjZWQLU', 'Vendor: Dispatch Queue', 'Accepted deliveries awaiting vehicle dispatch.'),
  m('m-vendor-dispatch-form.png', '1Mt6t_9Y5d0-_1hpCpAl7F4nOE1pRLapj', 'Vendor: Dispatch Form', 'Mandatory driver, vehicle, loaded truck, and material photos.'),
  m('m-vendor-history.png', '1thp0FPoNcrBDi5F5q2AIc8pLVd1RdcDV', 'Vendor: Delivery History', 'Completed dispatch log isolated from other suppliers.'),
  m('m-finance-home.png', '13vUjkYHOV557D5JSVtO-r3E0bKLoqIFY', 'Finance: Mobile Desk', 'Billing, payables, and GST snapshots on mobile.'),
  m('m-supervisor-home.png', '1gt-sKuETww5TGBtx31edzOQSncaVRFFb', 'Supervisor: Field Home', 'Daily site labor, task, and photo reporting screen.'),
  m('m-auditor-home.png', '1hg4e0Ylx09mYo0SGQ7qGLkXrcWfdYp0m', 'Auditor: Read-Only App', 'Mobile read-only access to firm records and trails.'),
];
