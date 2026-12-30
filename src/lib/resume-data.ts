export type ExperienceTrack = 'all' | 'engineering' | 'growth';

export type ProjectCategory = 'all' | 'erp-saas' | 'commerce-brand' | 'institutional';

export type ProductSpecId = 'dmk-erp' | 'de-cpm' | 'techguild';

export interface ProfileInfo {
  fullName: string;
  headline: string;
  subline: string;
  phone: string;
  email: string;
  agencyEmail: string;
  location: string;
  linkedinLabel: string;
  linkedinUrl: string;
  photoPath: string;
  summary: string;
  docNumber: string;
  revision: string;
  periodLabel: string;
}

export interface KeyVariableMetric {
  code: string;
  label: string;
  value: string;
  formulaNote: string;
}

export interface ProductSpecRecord {
  id: ProductSpecId;
  code: string;
  name: string;
  status: string;
  period: string;
  tagline: string;
  liveUrl?: string;
  secondaryUrl?: string;
  stack: string;
  summary: string;
  metrics: { code: string; label: string; value: string }[];
  architectureNotes: string[];
  moduleGroups: { name: string; count: string; detail: string }[];
  securityControls: string[];
  sourceDoc: string;
}

export interface ExperienceSubRole {
  title: string;
  meta: string;
  highlights: string[];
}

export interface ExperienceEntry {
  id: string;
  role: string;
  company: string;
  locationAndType: string;
  period: string;
  startYear: number;
  startMonth: number;
  endYear: number;
  endMonth: number;
  track: Exclude<ExperienceTrack, 'all'>;
  intro?: string;
  subRoles?: ExperienceSubRole[];
  highlights: string[];
  linkedProducts?: ProductSpecId[];
}

export interface WebBuildItem {
  id: string;
  code: string;
  title: string;
  url: string;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  period: string;
  scope: string;
  description: string;
  stackOrNotes: string;
}

export interface CompetencyGroup {
  code: string;
  title: string;
  items: string[];
}

export interface CredentialItem {
  title: string;
  issuer: string;
  detail?: string;
}

export const PROFILE: ProfileInfo = {
  fullName: 'Ishwar B. Mule',
  headline: 'Full-Stack Digital Marketing Lead | AI-Augmented Software & Web Developer | SEO, GEO, GSO, AIO',
  subline: 'On-Page, Off-Page, Technical SEO | Google Ads, Meta Ads, GA4, GSC | Next.js 16, TypeScript, Prisma, MySQL | AI Automation',
  phone: '+91 95294 33664',
  email: 'ishwar.mule007@gmail.com',
  agencyEmail: 'ishwar@domainexpansion.in',
  location: 'Latur, Maharashtra, India',
  linkedinLabel: 'linkedin.com/in/ishwarmule',
  linkedinUrl: 'https://linkedin.com/in/ishwarmule',
  photoPath:
    '/assets/aistudio/ishwar_mule_profile_photo_digital_marketing_and_branding_and_web_dev_and_software_development_ca86d674.png',
  summary:
    'Full-stack digital marketing specialist and product builder with 6+ years of experience across SEO (On-Page, Off-Page, Technical), GEO/AEO/GSO/AIO, Google Ads, Meta Ads, GA4, GSC, and marketing automation. Over the past 18 months, expanded from running multi-channel growth campaigns and leading 12-member teams into shipping full-stack web apps, custom ERP systems, and multi-tenant SaaS products using AI-augmented development workflows. Delivered a 62-table GST-compliant ERP, a 4,700+ SKU B2B e-commerce platform, a 9-portal construction management system, and 6+ live websites alongside 43% organic traffic growth, 2,700+ qualified B2B leads, and 10M+ audience touchpoints across India, the US, the UK, and the UAE.',
  docNumber: 'RES-IM-2026',
  revision: 'REV 05',
  periodLabel: '2020 to 2026',
};

export const KEY_VARIABLES: KeyVariableMetric[] = [
  { code: 'Y1', label: 'experience', value: '6+ yrs', formulaNote: 'jan 2020 to present' },
  { code: 'P1', label: 'software-products', value: '3', formulaNote: 'dmk erp, de-cpm, techguild' },
  { code: 'W1', label: 'live-websites', value: '6+', formulaNote: 'may to dec 2026' },
  { code: 'O1', label: 'organic-growth', value: '43%', formulaNote: 'data-hat ai monthly' },
  { code: 'G1', label: 'qualified-leads', value: '2,700+', formulaNote: 'b2b multi-channel' },
  { code: 'T1', label: 'touchpoints', value: '10M+', formulaNote: 'india, us, uk, uae' },
];

export const PRODUCT_SPECS: Record<ProductSpecId, ProductSpecRecord> = {
  'dmk-erp': {
    id: 'dmk-erp',
    code: 'DMK-ERP-001',
    name: 'DMK Mart ERP & B2B Platform',
    status: 'Production',
    period: 'May 2026 to Dec 2026',
    tagline: 'Multi-company GST-compliant trading, distribution, and double-entry bookkeeping ERP.',
    liveUrl: 'https://b2b.dmkmart.com/',
    stack: 'Next.js 16 (App Router) · TypeScript · Prisma · MySQL/MariaDB · Tailwind CSS 4 · shadcn/ui · Zustand · TanStack Query',
    summary:
      'Private GST-compliant multi-company ERP built for Indian wholesale and retail distribution (May 2026 to Dec 2026). Covers purchase, inventory, sales orders, billing, delivery logistics, and double-entry accounting. Migrated 26,142 production records from PostgreSQL to MySQL with runtime schema guards for zero-downtime deployments, and launched the companion B2B wholesale store (4,700+ products, 5-tier pricing, doorstep delivery) at b2b.dmkmart.com.',
    metrics: [
      { code: 'T1', label: 'Database tables', value: '62' },
      { code: 'R1', label: 'API routes', value: '194' },
      { code: 'V1', label: 'UI modules', value: '46' },
      { code: 'S1', label: 'B2B catalog', value: '4,700+ SKUs' },
      { code: 'M1', label: 'Migrated rows', value: '26,142 verified' },
      { code: 'L1', label: 'Languages', value: 'EN / HI / MR' },
    ],
    architectureNotes: [
      'Three-way stock truth invariant: Book stock (Product.stockQuantity), physical placement (WarehouseStock), and append-only ledger (InventoryMovement) stay locked in step with drift detection and self-repair for DOUBLED_BOOK signatures.',
      'Dual tax modes (GST and Non-GST) enforce CGST/SGST vs IGST auto-routing, HSN handling, GSTR-2B reconciliation, Express Billing, and GST-only negative stocking.',
      'Deterministic PDF sales order parser extracts SKUs, quantities, and document prices with customer phone/name matching and prefilled new-customer confirmation dialogs.',
      'Self-healing schema layer uses memoized information_schema probes and runtime ALTER TABLE guards so production hosts never depend on manual prisma db push.',
      'IST-locked accounting windows (+05:30) anchor every daybook, financial year boundary, and aging bucket to Asia/Kolkata.',
    ],
    moduleGroups: [
      {
        name: 'Sales & Billing',
        count: '9',
        detail: 'Fast Billing (B2B), B2C Counter POS, Sales Orders (PDF parse), Invoice Register, Sales Returns (damaged quarantine), Customers, Receipts, Recurring Billing, Express Billing.',
      },
      {
        name: 'Purchase & Logistics',
        count: '11',
        detail: 'PO lifecycle with full reversal, Fast PO, Staff PO Verification, Purchase Returns, Vendor Payments, Vendors, Unassigned Orders, Trip Planner, Trips & Settlement, Drivers.',
      },
      {
        name: 'Inventory & Universal Sync',
        count: '7',
        detail: 'Products (5-tier & pack pricing), Stock Levels, Stock Movements, Stock Transfer Invoices, Bulk CSV/XLSX Upload (dry-run), Low Stock Alerts, Firm Pricing.',
      },
      {
        name: 'Finance, Compliance & Docs',
        count: '12',
        detail: 'Double-entry Journals, Chart of Accounts, Party Ledgers, Trial Balance, P&L, Balance Sheet, Day Book, AR/AP Aging, GSTR-2B Recon, A4 Tax Invoices with UPI QR, Estimates, Credit/Debit Notes.',
      },
    ],
    securityControls: [
      'Dual login gates (Owner portal with hashed passwords and Company account gate) with PlatformSession tokens and single-active-login SessionGuard watchdog.',
      'Tab-close auto logout via sessionStorage mirror survives refresh while signing out on browser or tab close.',
      'Hidden non-GST firm visibility system (Ctrl+Space+H) with server-enforced rule keeping GST firms always visible.',
      'Non-destructive soft deletes storing full snapshots in DeletedRecord; financial records stay immutable with counter-journal reversals.',
    ],
    sourceDoc: 'PROJECT.md (DMK Mart ERP, private & proprietary)',
  },
  'de-cpm': {
    id: 'de-cpm',
    code: 'DE-CPM-001',
    name: 'DE-CPM Construction Project Management',
    status: '3 Editions',
    period: 'May 2026 - Present',
    tagline: 'Role-scoped construction project management system built around one firm, one project, isolated data.',
    liveUrl: 'https://cpm-software.vercel.app/',
    stack: 'Next.js 16 (App Router) · TypeScript 5 · Prisma ORM · SQLite / Neon Postgres · Tailwind CSS 4 · shadcn/ui · Recharts · pptxgenjs',
    summary:
      'Product developed under Domain Expansion to unify site operations, financial ledgers, and government file tracking for Indian construction firms. Solves five primary leakage points: phantom labor (hazri), diesel theft, double entry, PO-to-payment gaps, and missing executive MIS one-pagers.',
    metrics: [
      { code: 'A1', label: 'Admin sections', value: '47' },
      { code: 'P1', label: 'Role portals', value: '9 (per-portal PWA)' },
      { code: 'D1', label: 'Prisma models', value: '50+' },
      { code: 'R1', label: 'API route groups', value: '40+' },
      { code: 'E1', label: 'Saleable editions', value: '3 (1 codebase)' },
      { code: 'L1', label: 'Languages', value: 'EN / HI / MR' },
    ],
    architectureNotes: [
      '6-stage material-to-money pipeline: Request (with vendor pick) -> Accept -> Dispatch (vehicle/material photos + invoice) -> Transit -> Site Receipt (pricing-blind) -> Final Approval (auto-posts to Finance & Accounting).',
      'Edition routing runs three products from one codebase using signed session ed claims and AsyncLocalStorage database switching: Live Demo (db/demo.db), One-Time License (db/one-time.db), and Subscription Cloud (db/saas.db).',
      'Per-portal PWA manifests (/manifest/[portal]) install Admin, Site Engineer, Manager, Machine Operator, and Vendor apps directly on Android and iOS home screens.',
      'Server-side PowerPoint report engine (pptxgenjs) renders project progress decks from 5 templates using each project media library.',
      'Embedded AI assistant (Shiv) produces firm- and role-scoped project briefings, live commands, and voice transcription logged in BriefingLog.',
    ],
    moduleGroups: [
      {
        name: 'Daily Site Operations',
        count: '7',
        detail: 'Daily Workbook, Task Broadcast, Material Receipt & Issue, Gate & Weighbridge Log, Labor & Mistri Hazri, Machinery Logbook (fuel deviation), Site Petty Cash.',
      },
      {
        name: 'Projects & Procurement',
        count: '11',
        detail: 'Project Hub gate, New Project, Site Progress & Photos, Milestones, Sub-Contractors, Team Assignment, Requirements & BOQ Masters, Vendor Directory, Rate Contracts & POs, GRN 3-Way Match, Vendor Invoices.',
      },
      {
        name: 'Client Billing & Finance',
        count: '13',
        detail: 'RA Bills, Receivables Aging, Govt File Movement Tracker, Receipts & TDS Certificates, Retention & EMD Vault, Project-wise P&L, WIP Tracker, Bank & Cash, Scrap Income, Staff Payroll, Daybook/Journals.',
      },
      {
        name: 'Tax, Banking & Reports',
        count: '12',
        detail: 'GSTR-1/3B/9 prep (GST mode only), ITC Recon, TDS Register, Tax Calendar, Bank Account Register, Loans, EMI Calendar, Executive MIS, Financial/Operational Reports, Export Center, Project Report PPTs.',
      },
    ],
    securityControls: [
      'Server-edge financial blindness strips all monetary fields from API responses for SITE_ENGINEER, SUPERVISOR, and MACHINE_OPERATOR roles.',
      'Dedicated sign-in URLs for all 9 portals reject cross-portal accounts without incrementing lockout counters.',
      'scrypt-hashed passwords (salt:hash), constant-time verification, HMAC-signed 12-hour httpOnly cookies, 5-attempt lockout, and immutable AuditLog.',
      'Subscription Cloud tenant gating blocks EXPIRED/SUSPENDED/REVOKED tenants before password checking and isolates SAAS_OPERATOR super admin cookies.',
    ],
    sourceDoc: 'DE-CPM-Complete-Product-Documentation.md (v1.0)',
  },
  techguild: {
    id: 'techguild',
    code: 'TG-MKT-001',
    name: 'TechGuild',
    status: 'In Development',
    period: 'May 2026 to Present',
    tagline: 'AI-verified B2B freelance marketplace currently in active development.',
    stack: 'Architecture and release scope in progress [TBD]',
    summary:
      'AI-verified B2B freelance marketplace currently in active development, built alongside internal AI marketing systems including an ElevenLabs AI outbound calling agent, an EEAT-aligned SEO/AEO/GEO content pipeline, and automated social creative workflows.',
    metrics: [
      { code: 'ST', label: 'Status', value: 'In Development' },
      { code: 'MKT', label: 'Model', value: 'AI-Verified B2B' },
      { code: 'PUB', label: 'Release', value: '[TBD]' },
    ],
    architectureNotes: [
      'Core product requirements and marketplace architecture are actively being drafted and implemented.',
      'Detailed production metrics, schema counts, and launch URLs remain marked [TBD] until deployment completes.',
    ],
    moduleGroups: [
      {
        name: 'Current Phase',
        count: 'Active',
        detail: 'Ongoing design and full-stack build parallel to client ERP delivery and DE-CPM productization.',
      },
    ],
    securityControls: [
      'Production security controls and access specs will be published on release [TBD].',
    ],
    sourceDoc: 'Project brief (in development)',
  },
};

export const EXPERIENCE_ENTRIES: ExperienceEntry[] = [
  {
    id: 'exp-2026-freelance',
    role: 'Independent Growth Consultant & AI-Augmented Product Developer',
    company: 'Remote | Maharashtra, India',
    locationAndType: 'Freelance Client & Independent Product Builds',
    period: 'May 2025 - Present',
    startYear: 2025,
    startMonth: 5,
    endYear: 2026,
    endMonth: 12,
    track: 'engineering',
    linkedProducts: ['dmk-erp', 'de-cpm', 'techguild'],
    intro:
      'Working directly with trading, SaaS, event, and B2B clients across India and the US on growth marketing, AI automation, custom software systems, and website builds.',
    subRoles: [
      {
        title: 'DMK Mart - Custom ERP & B2B E-Commerce Platform',
        meta: 'Freelance Client, May 2026 - Dec 2026',
        highlights: [
          'Built a private, GST-compliant, multi-company ERP for Indian wholesale and retail distribution covering purchase, inventory, sales orders, billing, delivery logistics, and accounting across 46 UI modules, 62 database tables, and 194 API routes (Next.js 16, TypeScript, Prisma, MySQL, Tailwind CSS, shadcn/ui).',
          'Implemented real-time double-entry accounting (Trial Balance, P&L, Balance Sheet, AR/AP aging), GSTR-2B reconciliation, automatic CGST/SGST vs. IGST tax routing, a 3-way stock verification engine (book, warehouse placement, movement ledger), B2C POS, deterministic PDF sales order parsing, and English/Hindi/Marathi UI.',
          'Migrated 26,142 production records from PostgreSQL to MySQL with runtime schema guards for zero-downtime deployments, and launched the companion B2B wholesale store (4,700+ products, 5-tier pricing, doorstep delivery) at b2b.dmkmart.com.',
        ],
      },
      {
        title: 'DE-CPM, TechGuild & AI Automation Systems',
        meta: 'Independent Product Builds, May 2026 - Present',
        highlights: [
          'Designed and built DE-CPM (cpm-software.vercel.app), a construction project management platform with 47 admin sections, 9 role-specific installable PWA apps (Android/iOS), 50+ database models, GST and Non-GST company modes, 3 languages, and an embedded AI project assistant.',
          'Engineered a 6-stage material-to-money workflow (request, vendor dispatch with photo/invoice proof, pricing-blind site receipt, one-click admin approval posting straight to finance), automated PowerPoint progress reports, and 3 isolated commercial editions (Live Demo, One-Time License, Multi-Tenant SaaS) from one codebase.',
          'Architecting TechGuild, an AI-verified B2B freelance marketplace currently in active development, alongside internal AI marketing systems including an ElevenLabs AI outbound calling agent, an EEAT-aligned SEO/AEO/GEO content pipeline, and automated social creative workflows.',
        ],
      },
    ],
    highlights: [
      'Built a private, GST-compliant, multi-company ERP for Indian wholesale and retail distribution covering purchase, inventory, sales orders, billing, delivery logistics, and accounting across 46 UI modules, 62 database tables, and 194 API routes (Next.js 16, TypeScript, Prisma, MySQL, Tailwind CSS, shadcn/ui).',
      'Implemented real-time double-entry accounting (Trial Balance, P&L, Balance Sheet, AR/AP aging), GSTR-2B reconciliation, automatic CGST/SGST vs. IGST tax routing, a 3-way stock verification engine (book, warehouse placement, movement ledger), B2C POS, deterministic PDF sales order parsing, and English/Hindi/Marathi UI.',
      'Migrated 26,142 production records from PostgreSQL to MySQL with runtime schema guards for zero-downtime deployments, and launched the companion B2B wholesale store (4,700+ products, 5-tier pricing, doorstep delivery) at b2b.dmkmart.com.',
      'Designed and built DE-CPM (cpm-software.vercel.app), a construction project management platform with 47 admin sections, 9 role-specific installable PWA apps (Android/iOS), 50+ database models, GST and Non-GST company modes, 3 languages, and an embedded AI project assistant.',
      'Engineered a 6-stage material-to-money workflow (request, vendor dispatch with photo/invoice proof, pricing-blind site receipt, one-click admin approval posting straight to finance), automated PowerPoint progress reports, and 3 isolated commercial editions (Live Demo, One-Time License, Multi-Tenant SaaS) from one codebase.',
      'Architecting TechGuild, an AI-verified B2B freelance marketplace currently in active development, alongside internal AI marketing systems including an ElevenLabs AI outbound calling agent, an EEAT-aligned SEO/AEO/GEO content pipeline, and automated social creative workflows.',
    ],
  },
  {
    id: 'exp-2026-polymint',
    role: 'Head of Digital Marketing & Branding',
    company: 'PolyMint (Newco Polymer Intel Pvt Ltd)',
    locationAndType: 'Fixed-Term Contract',
    period: 'Feb 2026 to May 2026',
    startYear: 2026,
    startMonth: 2,
    endYear: 2026,
    endMonth: 5,
    track: 'growth',
    highlights: [
      'Directed a 12-member cross-functional team across marketing, sales, design, and development for international event campaigns (PRCA 2026) across Asian markets, generating 7.4M+ impressions, 48K+ clicks, 2,700+ qualified B2B leads, 200+ delegate registrations, 50+ speakers, and 100+ award nominations.',
      'Built AI agent workflows for email, WhatsApp, and outbound calling that improved lead generation performance by 40%, delivering 600K+ WhatsApp messages and 2.08M+ promotional emails.',
      'Increased social media traffic by 25% and audience engagement by 80% through targeted campaigns across LinkedIn, Meta Ads, and Google Ads.',
    ],
  },
  {
    id: 'exp-2025-datahat',
    role: 'Marketing Lead',
    company: 'Data-Hat AI (DataDon LLC)',
    locationAndType: 'California, USA | Independent Contractor',
    period: 'May 2025 to Jan 2026',
    startYear: 2025,
    startMonth: 5,
    endYear: 2026,
    endMonth: 1,
    track: 'growth',
    highlights: [
      'Built and maintained the Data-Hat AI website, handling technical setup, CMS updates, and on-page/technical SEO to support US, UK, and UAE product launches.',
      'Ranked 200+ keywords on Google page one (across 600+ tracked keywords) and expanded visibility in LLM/GPT search via Technical SEO, GEO, GSO, and AIO, increasing monthly organic traffic by 43% and social engagement by 22% using GA4 and GSC insights.',
      'Ran Google Ads and Meta Ads campaigns at 48% CTR, under $0.10 CPC, and $70 CPL (10+ qualified leads on lean budgets), promoted 6+ international webinars (20+ attendees each), and built enterprise outreach on LinkedIn with key decision-makers.',
    ],
  },
  {
    id: 'exp-2024-flynaut',
    role: 'SEO Specialist',
    company: 'Flynaut Infotech Private Limited',
    locationAndType: 'Pune, India (Charlotte, USA Clients)',
    period: 'Jul 2024 to Apr 2025',
    startYear: 2024,
    startMonth: 7,
    endYear: 2025,
    endMonth: 4,
    track: 'growth',
    highlights: [
      'Drove organic growth for 10 US-based clients through On-Page, Off-Page, and Technical SEO, securing 5 to 9 first-page rankings for high-intent commercial keywords.',
      'Grew monthly new visitors by 37% and improved conversion rates by 3% through technical fixes and targeted content optimization.',
      'Managed $800/month Google Ads campaigns generating 20% weekly signup growth, 22% weekly traffic growth, and 12% weekly lead conversion growth, supported by monthly GA4 and GSC competitor reporting.',
    ],
  },
  {
    id: 'exp-2023-kubera',
    role: 'Digital Marketing Manager',
    company: 'Kubera Communications',
    locationAndType: 'Pune, India',
    period: 'Jun 2023 to Jul 2024',
    startYear: 2023,
    startMonth: 6,
    endYear: 2024,
    endMonth: 7,
    track: 'growth',
    highlights: [
      'Managed SEO, social media, lead generation, and website operations for 5+ client accounts, growing overall website traffic by 22%.',
      'Ranked 15+ client keywords on Google page one and increased social reach by 50% and engagement by 12% through algorithm-focused content and targeted campaigns.',
    ],
  },
  {
    id: 'exp-2022-matisha',
    role: 'Digital Marketing Executive',
    company: 'Matisha Dotcom Enterprises Pvt Ltd',
    locationAndType: 'Gurugram, Haryana, India',
    period: 'Aug 2022 to Jun 2023',
    startYear: 2022,
    startMonth: 8,
    endYear: 2023,
    endMonth: 6,
    track: 'growth',
    highlights: [
      'Managed $45,000/month in Google Ads and social media budgets for gaming applications, delivering 800% ROI through structured bid testing and funnel optimization.',
      'Handled keyword research, conversion tracking, and performance analysis with design and content teams to increase installs and brand visibility.',
    ],
  },
  {
    id: 'exp-2021-organo',
    role: 'Digital Marketing Executive',
    company: 'Organo India',
    locationAndType: 'New Delhi, India',
    period: 'Aug 2021 to Aug 2022',
    startYear: 2021,
    startMonth: 8,
    endYear: 2022,
    endMonth: 8,
    track: 'growth',
    highlights: [
      'Executed SEO, content marketing, and social media campaigns to grow organic search traffic and customer acquisition.',
    ],
  },
  {
    id: 'exp-2020-freelance',
    role: 'Digital Marketing Assistant',
    company: 'Upwork, Fiverr, Freelancer',
    locationAndType: 'Remote',
    period: 'Jan 2020 to May 2021',
    startYear: 2020,
    startMonth: 1,
    endYear: 2021,
    endMonth: 5,
    track: 'growth',
    highlights: [
      'Delivered SEO, content writing, and social media management support for international small-business clients.',
    ],
  },
];

export const WEB_BUILDS: WebBuildItem[] = [
  {
    id: 'site-dmk-b2b',
    code: 'WEB-01',
    title: 'B2B DMK Mart',
    url: 'https://b2b.dmkmart.com/',
    category: 'erp-saas',
    categoryLabel: 'B2B / ERP',
    period: 'May to Dec 2026',
    scope: 'Full Build & ERP Sync',
    description:
      'Wholesale B2B e-commerce platform with 4,700+ products, 5-tier pricing, and doorstep delivery.',
    stackOrNotes: 'Connected to DMK Mart ERP · Tier Pricing',
  },
  {
    id: 'site-de-cpm',
    code: 'WEB-02',
    title: 'DE-CPM',
    url: 'https://cpm-software.vercel.app/',
    category: 'erp-saas',
    categoryLabel: 'SaaS Product',
    period: 'May to Dec 2026',
    scope: 'Product & Pricing Site',
    description:
      'Construction project management SaaS product and pricing website covering 9 role portals.',
    stackOrNotes: 'Next.js 16 · Prisma · 3 Editions',
  },
  {
    id: 'site-kartiki',
    code: 'WEB-03',
    title: 'Kartiki ResinArt Studio',
    url: 'https://kartiki-resinartist-studio.vercel.app/',
    category: 'commerce-brand',
    categoryLabel: 'Commerce / Brand',
    period: 'May to Dec 2026',
    scope: 'Storefront & Booking',
    description:
      'Resin art e-commerce store and workshop booking site.',
    stackOrNotes: 'Product Catalog · Workshop Booking',
  },
  {
    id: 'site-rkm',
    code: 'WEB-04',
    title: 'Raman Kant Munjal Foundation',
    url: 'https://rkmfoundation.vercel.app/',
    category: 'institutional',
    categoryLabel: 'Institutional',
    period: 'May to Dec 2026',
    scope: 'Website Revamp',
    description:
      'Non-profit charitable trust website revamp.',
    stackOrNotes: 'Non-profit · Impact Architecture',
  },
  {
    id: 'site-carmaxx',
    code: 'WEB-05',
    title: 'CarMaxx Studio',
    url: 'https://carmaxx-car-studio.vercel.app/',
    category: 'commerce-brand',
    categoryLabel: 'Service Brand',
    period: 'May to Dec 2026',
    scope: 'Website Build / Revamp',
    description:
      'Automotive detailing studio site (Garware-authorized PPF, ceramic, and graphene coating).',
    stackOrNotes: 'Local SEO · Conversion Funnel',
  },
  {
    id: 'site-rajbari',
    code: 'WEB-06',
    title: 'The Rajbari Bawali',
    url: 'https://the-rajbari-bawali-hotel.vercel.app/',
    category: 'commerce-brand',
    categoryLabel: 'Hospitality',
    period: 'May to Dec 2026',
    scope: 'Website Redesign',
    description:
      'Heritage palace resort website redesign covering stays, weddings, and dining.',
    stackOrNotes: 'Live Site · Editorial Layout',
  },
];

export const COMPETENCY_GROUPS: CompetencyGroup[] = [
  {
    code: 'C01',
    title: 'SEO & AI Search Visibility',
    items: [
      'On-Page SEO',
      'Off-Page SEO',
      'Technical SEO',
      'Keyword Research',
      'Link Building',
      'GEO',
      'AEO',
      'GSO',
      'AIO',
      'EEAT Optimization',
    ],
  },
  {
    code: 'C02',
    title: 'Paid Media & Demand Gen',
    items: [
      'Google Ads',
      'Meta Ads',
      'LinkedIn Ads',
      'Performance Marketing',
      'B2B Lead Generation',
      'Email Marketing',
      'WhatsApp Marketing',
      'ROI/ROAS Optimization',
    ],
  },
  {
    code: 'C03',
    title: 'Analytics & GTM',
    items: [
      'Google Analytics 4 (GA4)',
      'Google Search Console (GSC)',
      'Conversion Tracking',
      'Competitor & Market Research',
      'Funnel & Landing Page Optimization',
    ],
  },
  {
    code: 'C04',
    title: 'AI-Augmented Dev & Stack',
    items: [
      'Spec-Driven Product Architecture',
      'Next.js 16 (App Router)',
      'React',
      'TypeScript',
      'Tailwind CSS',
      'shadcn/ui',
      'Prisma ORM',
      'MySQL',
      'PostgreSQL',
      'SQLite',
      'REST APIs',
      'PWA (Android/iOS)',
      'Vercel & VPS Deployment',
    ],
  },
  {
    code: 'C05',
    title: 'AI & Marketing Automation',
    items: [
      'AI Workflows & Agents (Claude, GPT, Gemini, GLM)',
      'Automated SEO Content Pipelines',
      'AI Voice Calling Agents (ElevenLabs)',
      'Sales & CRM Automation',
    ],
  },
  {
    code: 'C06',
    title: 'Web, Design & Leadership',
    items: [
      'Website Design & Revamp',
      'UI/UX Direction',
      'WordPress',
      'Framer',
      'Adobe Creative Tools',
      'Cross-Functional Team Leadership (12+)',
      'Client & Project Management',
    ],
  },
];

export const EDUCATION: CredentialItem[] = [
  {
    title: 'PGDM, Agri-Business Management (ABPM)',
    issuer: 'Indian Institute of Plantation Management (IIPM), Bengaluru',
  },
  {
    title: 'B.Sc. (Agriculture)',
    issuer: 'Mahatma Phule Krishi Vidyapeeth (MPKV), Rahuri, India',
  },
];

export const CERTIFICATIONS: CredentialItem[] = [
  { title: 'Fundamentals of Digital Marketing', issuer: 'Google Digital Garage' },
  { title: 'Google Analytics', issuer: 'Google Digital Garage' },
  { title: 'Social Media Marketing: Strategy and Optimization', issuer: 'LinkedIn' },
];

export const ACHIEVEMENTS: CredentialItem[] = [
  {
    title: 'Best Performance Certificate, Summer Internship Program 2021',
    issuer: 'Adama India Pvt Ltd',
  },
  {
    title: '1st Place, Intercollegiate Chess Tournament',
    issuer: 'Mahatma Phule Krishi Vidyapeeth (MPKV), Rahuri',
  },
];

export interface PastProjectItem {
  name: string;
  market: string;
  scope: string;
}

export const PORTFOLIO_TOTAL_SUMMARY = {
  totalLabel: '30+',
  heading: '30+ Projects Completed (India & Overseas)',
  note: 'Recent May to Dec 2026 highlights are shown first with live links. Older client and agency projects are listed by region below without links; additional engagements are not listed individually.',
  indiaNote:
    'Includes the May to Dec 2026 Indian builds, named Indian clients listed above, Kubera Communications (5+ client accounts), and additional freelance engagements.',
  overseasNote:
    'Includes named US clients listed above, UK and UAE launch support, Flynaut US SEO/Ads engagements (10 US-based clients), and international freelance accounts (Upwork, Fiverr, Freelancer).',
};

export const INDIA_PROJECT_ROSTER: PastProjectItem[] = [
  { name: 'DMK Mart', market: 'India', scope: 'ERP & B2B e-commerce platform' },
  { name: 'PolyMint (PRCA)', market: 'India & Asia', scope: 'Brand, events & AI lead workflows' },
  { name: 'Shachi United', market: 'India', scope: 'Digital marketing client' },
  { name: 'AgriStox', market: 'India', scope: 'Digital marketing client' },
  { name: 'Organo India', market: 'India', scope: 'SEO, content & social growth' },
  { name: 'AKC Foods', market: 'India', scope: 'Digital marketing client' },
  { name: 'Meat Me Foods', market: 'India', scope: 'Digital marketing client' },
  { name: 'Kubera Communications', market: 'India', scope: 'SEO, social & 5+ client accounts' },
  { name: 'Teegolf', market: 'India', scope: 'Digital marketing client' },
  { name: 'Matisha Dotcom Enterprises', market: 'India', scope: 'Google Ads & gaming growth' },
];

export const OVERSEAS_PROJECT_ROSTER: PastProjectItem[] = [
  { name: 'Data-Hat AI (DataDon LLC)', market: 'US / UK / UAE', scope: 'Website, SEO, GEO & paid ads' },
  { name: 'Periship', market: 'United States', scope: 'US client engagement' },
  { name: 'Find Me Eats', market: 'United States', scope: 'US client engagement' },
  { name: 'Reyleaf', market: 'United States', scope: 'US client engagement' },
  { name: 'House Escort', market: 'United States', scope: 'US client engagement' },
  { name: 'Whats The Buz', market: 'United States', scope: 'US client engagement' },
  { name: 'SNAG Parking', market: 'United States', scope: 'US client engagement' },
  { name: 'CCO', market: 'United States', scope: 'US client engagement' },
  { name: 'PSS', market: 'United States', scope: 'US client engagement' },
];

export const CLIENT_ROSTER = {
  india: [
    'DMK Mart',
    'PolyMint (PRCA)',
    'Shachi United',
    'AgriStox',
    'Organo India',
    'AKC Foods',
    'Meat Me Foods',
    'Kubera Communications',
    'Teegolf',
  ],
  us: [
    'Data-Hat AI',
    'Periship',
    'Find Me Eats',
    'Reyleaf',
    'House Escort',
    'Whats The Buz',
    'SNAG Parking',
    'CCO',
    'PSS',
  ],
};
