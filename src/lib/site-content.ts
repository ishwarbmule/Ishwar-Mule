export type CaseStudyCategory = 'all' | 'software' | 'web' | 'growth';

export type SpecimenTheme =
  | 'commerce'
  | 'institutional'
  | 'growth'
  | 'search'
  | 'database'
  | 'workflow'
  | 'automation'
  | 'newsroom';

export interface MediaAsset {
  src?: string;
  alt: string;
  caption?: string;
  fit?: 'cover' | 'contain';
  bgColor?: string;
  specimenTheme?: SpecimenTheme;
  specimenCode?: string;
  specimenLabel?: string;
}

export interface CaseStudyRecord {
  slug: string;
  code: string;
  title: string;
  shortTitle: string;
  client: string;
  category: Exclude<CaseStudyCategory, 'all'>;
  categoryLabel: string;
  period: string;
  role: string;
  liveUrl?: string;
  secondaryUrl?: string;
  status: string;
  summary: string;
  challenge: string;
  approach: string[];
  deliverables: string[];
  stack: string[];
  metrics: { label: string; value: string; note?: string }[];
  outcomes: string[];
  media: MediaAsset;
  featured?: boolean;
  linkedWebBuildId?: string;
  linkedProductId?: 'dmk-erp' | 'de-cpm' | 'techguild';
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  directAnswer?: string;
  entityNames?: string;
  canonicalUrl?: string;
  jsonLdType?: string;
  faqText?: string;
}

export type BlogCategory = 'all' | 'seo-ai' | 'engineering' | 'growth' | 'newsroom';

export interface BlogPostSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface BlogPostRecord {
  slug: string;
  code: string;
  title: string;
  category: Exclude<BlogCategory, 'all'>;
  categoryLabel: string;
  publishedDate: string;
  readTime: string;
  excerpt: string;
  media: MediaAsset;
  keyTakeaways: string[];
  sections: BlogPostSection[];
  featured?: boolean;
}

export const CASE_STUDIES: CaseStudyRecord[] = [
  {
    slug: 'dmk-mart-erp',
    code: 'CS-01',
    title: 'DMK Mart Custom ERP & Multi-Company Accounting System',
    shortTitle: 'DMK Mart ERP',
    client: 'DMK Mart (Private Client)',
    category: 'software',
    categoryLabel: 'Software & ERP',
    period: 'May 2026 to Dec 2026',
    role: 'Product Architect & AI-Augmented Full-Stack Developer',
    liveUrl: 'https://b2b.dmkmart.com/',
    status: 'Production',
    featured: true,
    linkedProductId: 'dmk-erp',
    summary:
      'A private, GST-compliant, multi-company ERP engineered for Indian wholesale and retail distribution across 46 UI modules, 62 database tables, and 194 API routes.',
    challenge:
      'Wholesale distribution operations suffered from split spreadsheets across billing, physical warehouse counts, delivery trip settlements, and accounting ledgers. Manual GST routing and PDF order entry created reconciliation delays and stock drift between book inventory and shelf quantities.',
    approach: [
      'Designed a three-way stock truth invariant keeping Product.stockQuantity, WarehouseStock placements, and the append-only InventoryMovement ledger synchronized with automatic drift checks.',
      'Built dual tax handling supporting GST and Non-GST firm modes with automatic CGST/SGST versus IGST routing, HSN validation, and GSTR-2B reconciliation.',
      'Implemented a deterministic PDF sales order parser that extracts SKUs, quantities, and unit prices while matching existing customer records by phone or name.',
      'Migrated 26,142 live production records from PostgreSQL to MySQL with memoized information_schema probes and runtime schema guards for zero-downtime releases.',
    ],
    deliverables: [
      '46 ERP UI modules across sales, purchase, inventory, logistics, and accounting',
      '62 normalized database tables with Prisma ORM and MySQL/MariaDB runtime guards',
      '194 REST API endpoints covering POS, B2B billing, PDF parsing, and double-entry ledgers',
      'Trial Balance, Profit & Loss, Balance Sheet, Day Book, AR/AP aging, and A4 tax invoices with UPI QR',
      'English, Hindi, and Marathi interface switching locked to IST (+05:30) accounting windows',
    ],
    stack: ['Next.js 16', 'TypeScript', 'Prisma ORM', 'MySQL / MariaDB', 'Tailwind CSS 4', 'Zustand', 'TanStack Query'],
    metrics: [
      { label: 'Database Tables', value: '62', note: 'Normalized relational schema' },
      { label: 'API Routes', value: '194', note: 'Protected REST endpoints' },
      { label: 'UI Modules', value: '46', note: 'Across 4 operational groups' },
      { label: 'Migrated Records', value: '26,142', note: 'Verified PostgreSQL to MySQL' },
    ],
    outcomes: [
      'Consolidated purchase, billing, delivery logistics, and double-entry finance into one private web platform.',
      'Eliminated silent inventory mismatches through automated 3-way stock verification and immutable counter-journal reversals.',
      'Connected directly with the live B2B wholesale store serving 4,700+ SKUs with 5-tier pricing.',
    ],
    media: {
      src: '/assets/aistudio/DMK_Mart_ERP_Software_created_by_Ishwar_Mule_81f4f500.png',
      alt: 'DMK Mart ERP Platform dashboard displaying month sales, receivables, payables, cash and bank balance, inventory value, GSTR-2B reconciliation, and payment due watchlist',
      caption: 'FIG. CS-01 · Live DMK Mart ERP dashboard showing receivables, payables, GST reconciliation, and payment watchlist',
      fit: 'contain',
      bgColor: '#0b1220',
    },
  },
  {
    slug: 'de-cpm',
    code: 'CS-02',
    title: 'DE-CPM Construction Project Management Platform',
    shortTitle: 'DE-CPM',
    client: 'Domain Expansion (Proprietary Product)',
    category: 'software',
    categoryLabel: 'Software & SaaS',
    period: 'May 2026 to Present',
    role: 'Creator, System Architect & Lead Developer',
    liveUrl: 'https://cpm-software.vercel.app/',
    status: '3 Editions',
    featured: true,
    linkedProductId: 'de-cpm',
    linkedWebBuildId: 'site-de-cpm',
    summary:
      'Role-scoped construction project management software engineered to replace single-person memory, paper diaries, and WhatsApp operations across ₹3,000 Cr scale contracting firms: 47 admin sections, 9 installable PWA portals, 50+ database models, 84 live screens, and 3 commercial editions from one codebase.',
    challenge:
      'A construction firm handling roughly ₹3,000 Cr in annual projects across Government, Private, NGO, and PPP sectors operated entirely out of one CEO brain, paper diaries, and scattered WhatsApp threads. Across 16 operational categories (from ghost labor hazri and diesel siphoning to ₹400+ Cr stuck receivables, unfiled ITC, missed price escalations, and ₹150 Cr blocked retention), cumulative unaddressed leakage reaches an estimated ₹127 to 275 Cr annually.',
    approach: [
      'Replaced the single point of failure with 9 role-isolated portals (CEO Admin, Project Manager, Site Engineer, Supervisor, Machine Operator, Finance, Vendor Partner, CPM Analyst, and read-only Auditor) backed by server-edge permission walls and immutable AuditLog entries.',
      'Engineered a 6-stage material-to-money workflow: Request, Approve, Vendor Dispatch with loaded-truck and material photo proof, Transit, Pricing-Blind Site Receipt, and GRN 3-Way Match posting straight into project finance.',
      'Eliminated field-side rate exposure with server-edge financial blindness so site engineers, supervisors, and machine operators never receive monetary fields from API responses.',
      'Isolated GST and Non-GST/Exempt firms with separate database scopes, automated GSTR-1/3B/9 prep, ITC reconciliation, TDS 194C/26AS tracking, and a 90-day compliance calendar.',
      'Shipped Live Demo, One-Time License, and Multi-Tenant SaaS editions from a single repository using signed-claim AsyncLocalStorage database switching, plus per-portal Android/iOS PWAs and automated pptxgenjs project decks.',
    ],
    deliverables: [
      '47 working admin sections spanning daily site ops, procurement, RA billing, GST/TDS, banking, and MIS',
      '9 dedicated role portals with isolated login URLs and installable Android/iOS PWA manifests',
      '50+ Prisma models and 40+ API route groups enforcing GST and Non-GST company isolation',
      '38-slide interactive demo pitch presentation (downloadable PDF on this sheet)',
      '33 curated real software screenshots embedded locally (27 desktop + 6 mobile PWA views) with 14-slide square LinkedIn deck',
      'Automated PowerPoint progress report generator (pptxgenjs) and public pricing site on Vercel',
    ],
    stack: ['Next.js 16', 'TypeScript 5', 'Prisma ORM', 'SQLite / Neon Postgres', 'Tailwind CSS 4', 'Recharts', 'pptxgenjs'],
    metrics: [
      { label: 'Admin Sections', value: '47', note: 'Site ops to tax compliance' },
      { label: 'Role Portals', value: '9', note: 'Per-portal Android/iOS PWA' },
      { label: 'Prisma Models', value: '50+', note: 'Isolated per firm and project' },
      { label: 'Live Screens', value: '84', note: '65 desktop + 19 mobile PWA' },
    ],
    outcomes: [
      'Compresses morning hazri for 90 workers from 45 minutes of paper roll call into 4 minutes on mobile phones with photo proof.',
      'Flags diesel burn variance against running hours the same day, catching silent fuel siphoning in week one rather than at month-end.',
      'Unifies gate weighbridge weights, 3-way invoice matching, GST/ITC reconciliation, RA bills, Govt file tracking, retention vaults, and live ex-GST project P&L inside one system.',
      'Turns Sunday-night manual reporting and 3-week audit scrambles into one-click Executive MIS PDF/Excel exports and automated PowerPoint decks.',
    ],
    media: {
      src: '/assets/de-cpm/dashboard.jpg',
      alt: 'DE-CPM realtime main project operations dashboard showing Rs 182 Cr contract value, cash position, machine status, fuel variance flags, upcoming deadlines, and pending approvals',
      caption: 'FIG. CS-02 · Realtime DE-CPM project operations dashboard showing contract value, cash position, fuel flags, and approvals',
    },
    seoTitle: 'DE-CPM Case Study: Construction ERP for Rs 3,000 Cr Firms',
    seoDescription:
      'How DE-CPM replaces WhatsApp and paper across Rs 3,000 Cr construction firms with 47 modules, 9 role PWAs, GST isolation, and 3-way matching.',
    seoKeywords:
      'DE-CPM, construction project management software India, construction ERP case study, GST Non-GST construction software, 3-way matching GRN construction, diesel theft tracking software, RA billing Vasuli software, Ishwar B. Mule, Domain Expansion',
    directAnswer:
      'DE-CPM is a role-scoped construction project management platform built by Ishwar B. Mule at Domain Expansion to replace memory, paper diaries, and WhatsApp operations in Indian contracting firms handling up to Rs 3,000 Cr in annual projects. It ships 47 admin sections, 9 isolated role PWAs, 50+ Prisma database models, a 6-stage material-to-money pipeline with GRN 3-way matching, and strict GST vs Non-GST database isolation from a single codebase.',
    entityNames:
      'DE-CPM, Domain Expansion, Ishwar B. Mule, Construction Project Management Software India, Next.js 16, Prisma ORM, GSTR-1, GSTR-3B, TDS 194C, GRN 3-Way Match, Running Account Bills',
    jsonLdType: 'SoftwareApplication',
    faqText: [
      'Q: What problem does DE-CPM solve for construction firms?\nA: DE-CPM eliminates the single-person operational bottleneck where a contracting firm managing Rs 3,000 Cr across Government, Private, NGO, and PPP projects relies on one CEO memory, paper diaries, and scattered WhatsApp threads. It documents and addresses 16 crisis categories and 84 failure points responsible for an estimated Rs 127 to 275 Cr in annual leakage.',
      'Q: How does DE-CPM stop material theft, ghost labor, and diesel siphoning?\nA: Every material indent follows a 6-stage pipeline from request to vendor dispatch with truck photos, weighbridge weights, pricing-blind site receipt, and GRN 3-way matching. Morning hazri for 90 workers compresses from 45 minutes to 4 minutes with photo proof, and machine operator shifts flag abnormal diesel burn per running hour on the same day.',
      'Q: Can field engineers or vendors see project profit margins and rates?\nA: No. DE-CPM enforces server-side financial blindness. Site engineers, supervisors, and machine operators never receive monetary fields from API responses, and vendors only see their own assigned orders and dispatch forms.',
      'Q: How does DE-CPM handle firms running both GST and Non-GST projects?\nA: DE-CPM isolates GST-registered and Non-GST or Exempt firms in separate database scopes using signed-claim AsyncLocalStorage switching. Teams switch cleanly between firms without mixing GSTR-1, GSTR-3B, ITC reconciliation, or TDS 194C entries.',
      'Q: How fast can leadership track stuck client bills and retention money?\nA: DE-CPM includes dedicated RA billing, Receivables Aging (Vasuli) buckets, a desk-by-desk Government File Movement Tracker (JE, EE, SE, Accounts, Treasury), and a Retention and EMD Vault tracking bank guarantees and Defect Liability release dates.',
      'Q: What commercial editions and technology stack power DE-CPM?\nA: DE-CPM runs on Next.js 16, TypeScript 5, Prisma ORM, SQLite or Neon Postgres, Tailwind CSS 4, Recharts, and pptxgenjs. One codebase ships three editions: Live Demo, One-Time License, and Multi-Tenant SaaS with installable Android and iOS PWAs for all 9 roles.',
    ].join('\n\n'),
  },
  {
    slug: 'b2b-dmk-mart',
    code: 'CS-03',
    title: 'B2B DMK Mart Wholesale E-Commerce Storefront',
    shortTitle: 'B2B DMK Mart',
    client: 'DMK Mart',
    category: 'web',
    categoryLabel: 'Web Build & Commerce',
    period: 'May 2026 to Dec 2026',
    role: 'Full-Stack Web Developer & ERP Integration',
    liveUrl: 'https://b2b.dmkmart.com/',
    status: 'Live Site',
    linkedWebBuildId: 'site-dmk-b2b',
    summary:
      'High-volume wholesale B2B ordering platform integrated directly with the DMK Mart ERP, serving 4,700+ products with 5-tier pricing and doorstep delivery scheduling.',
    challenge:
      'Retail shopkeepers previously submitted wholesale orders over phone calls and ad-hoc WhatsApp images, causing SKU confusion, outdated pricing quotes, and heavy back-office order entry.',
    approach: [
      'Connected storefront catalog, stock availability, and 5-tier customer pricing directly to the central MySQL ERP database.',
      'Structured fast category browsing, pack-size clarity, and bulk repeat ordering tuned for mobile-first Indian shopkeepers.',
      'Streamlined checkout straight into the ERP unassigned order queue for immediate trip planning and dispatch settlement.',
    ],
    deliverables: [
      'Live B2B ordering storefront supporting 4,700+ wholesale SKUs',
      'Dynamic 5-tier pricing rules synced from ERP master tables',
      'Mobile-responsive catalog search and cart flow',
      'Direct order injection into ERP billing and delivery trip planner',
    ],
    stack: ['Next.js 16', 'TypeScript', 'Prisma ORM', 'MySQL', 'Tailwind CSS 4'],
    metrics: [
      { label: 'Catalog Scale', value: '4,700+', note: 'Active wholesale SKUs' },
      { label: 'Pricing Tiers', value: '5', note: 'Customer-specific rate cards' },
      { label: 'Sync Model', value: 'Direct', note: 'Connected to ERP database' },
      { label: 'Fulfillment', value: 'Doorstep', note: 'Trip planner integration' },
    ],
    outcomes: [
      'Moved repeat wholesale procurement from manual messaging to structured self-service ordering.',
      'Eliminated manual double-entry between storefront orders, tax invoicing, and warehouse dispatch.',
    ],
    media: {
      src: '/assets/aistudio/B2B_Ecommerce_website_created_by_Ishwar_Mule_f7f1f62c.png',
      alt: 'DMK Mart B2B Wholesale Marketplace storefront featuring multi-department navigation, SKU search bar, brand directory, cart, and promotional banner',
      caption: 'FIG. CS-03 · Live DMK Mart B2B wholesale marketplace storefront synced to the central ERP catalog',
      fit: 'contain',
      bgColor: '#ffffff',
    },
  },
  {
    slug: 'the-rajbari-bawali',
    code: 'CS-04',
    title: 'The Rajbari Bawali Heritage Palace Resort Redesign',
    shortTitle: 'The Rajbari Bawali',
    client: 'The Rajbari Bawali',
    category: 'web',
    categoryLabel: 'Web Redesign & Hospitality',
    period: 'May 2026 to Dec 2026',
    role: 'Web Designer & Frontend Developer',
    liveUrl: 'https://the-rajbari-bawali-hotel.vercel.app/',
    status: 'Live Site',
    linkedWebBuildId: 'site-rajbari',
    summary:
      'Editorial hospitality redesign showcasing heritage suites, destination weddings, dining experiences, and estate history with crisp visual hierarchy.',
    challenge:
      'A heritage palace property requires digital presentation that preserves architectural restraint while guiding visitors clearly toward room reservations, wedding inquiries, and dining bookings.',
    approach: [
      'Organized the information architecture into clear visitor intents: Stays, Weddings, Dining, and Heritage Experiences.',
      'Balanced generous editorial pacing with high-contrast imagery and direct inquiry entry points across desktop and mobile viewports.',
      'Engineered fast static-friendly rendering with semantic HTML structure and SEO-ready metadata.',
    ],
    deliverables: [
      'Full website redesign covering stays, destination weddings, and dining',
      'Responsive editorial layouts optimized for mobile discovery',
      'Direct reservation and event inquiry navigation paths',
      'Production deployment on Vercel',
    ],
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Vercel'],
    metrics: [
      { label: 'Core Flows', value: '3', note: 'Stays, Weddings, Dining' },
      { label: 'Layout System', value: 'Editorial', note: 'Responsive heritage grid' },
      { label: 'Status', value: 'Live', note: 'Deployed on Vercel' },
      { label: 'Scope', value: 'Redesign', note: 'Full UX and frontend rebuild' },
    ],
    outcomes: [
      'Delivered a calm, structured digital showcase matching the property character while simplifying inquiry paths.',
    ],
    media: {
      src: '/assets/aistudio/the_rajbari_bawali_website_portfolio_by_ishwar_mule_b25a8e64.png',
      alt: 'The Rajbari Bawali heritage palace resort website homepage with editorial hero typography, stay and wedding navigation, and inline room booking bar',
      caption: 'FIG. CS-04 · Live homepage of The Rajbari Bawali heritage palace resort with direct booking bar',
      fit: 'contain',
      bgColor: '#26211c',
    },
  },
  {
    slug: 'carmaxx-studio',
    code: 'CS-05',
    title: 'CarMaxx Studio Automotive Detailing Website',
    shortTitle: 'CarMaxx Studio',
    client: 'CarMaxx Studio',
    category: 'web',
    categoryLabel: 'Service Brand & Local SEO',
    period: 'May 2026 to Dec 2026',
    role: 'Web Developer & Local SEO Strategist',
    liveUrl: 'https://carmaxx-car-studio.vercel.app/',
    status: 'Live Site',
    linkedWebBuildId: 'site-carmaxx',
    summary:
      'Conversion-focused automotive detailing studio site highlighting Garware-authorized PPF, ceramic coating, and graphene protection packages.',
    challenge:
      'Local car owners comparing high-ticket PPF and coating packages need clear technical differences, trust signals, and fast booking links rather than cluttered image galleries.',
    approach: [
      'Structured clear service comparison sections separating Paint Protection Film (PPF), ceramic coating, and graphene treatments.',
      'Highlighted Garware-authorized studio credentials directly adjacent to booking CTAs for local conversion trust.',
      'Implemented semantic local SEO structure and fast mobile image delivery.',
    ],
    deliverables: [
      'Service brand website build and revamp',
      'Structured protection package breakdowns (PPF, ceramic, graphene)',
      'Local SEO metadata and mobile conversion funnel',
      'Live Vercel production deployment',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Local SEO', 'Vercel'],
    metrics: [
      { label: 'Service Tracks', value: '3', note: 'PPF, Ceramic, Graphene' },
      { label: 'Authorization', value: 'Garware', note: 'Verified studio positioning' },
      { label: 'Primary Goal', value: 'Bookings', note: 'Local lead funnel' },
      { label: 'Status', value: 'Live', note: 'Deployed on Vercel' },
    ],
    outcomes: [
      'Gave the studio a sharper technical presentation tailored for high-intent local search visitors.',
    ],
    media: {
      src: '/assets/aistudio/Camaxx_Studio_website_created_by_Ishwar_Mule_b9475f1a.png',
      alt: 'CarMaxx Studio car detailing website homepage showcasing Garware-authorized PPF studio badge, 4.7 Google rating, Latur location, and booking CTAs',
      caption: 'FIG. CS-05 · Live CarMaxx Studio detailing website with Garware PPF credentials and booking funnel',
      fit: 'contain',
      bgColor: '#121318',
    },
  },
  {
    slug: 'kartiki-resinart-studio',
    code: 'CS-06',
    title: 'Kartiki ResinArt Studio Storefront & Workshop Booking',
    shortTitle: 'Kartiki ResinArt Studio',
    client: 'Kartiki ResinArt Studio',
    category: 'web',
    categoryLabel: 'Commerce & Brand',
    period: 'May 2026 to Dec 2026',
    role: 'Web Designer & Full-Stack Builder',
    liveUrl: 'https://kartiki-resinartist-studio.vercel.app/',
    status: 'Live Site',
    linkedWebBuildId: 'site-kartiki',
    summary:
      'Independent art commerce storefront combining custom resin product browsing with structured studio workshop booking flows.',
    challenge:
      'Handcrafted art studios often split sales between direct messages and manual calendars, making it difficult for buyers to inspect pieces or reserve workshop seats clearly.',
    approach: [
      'Unified product catalog browsing and hands-on workshop booking inside one cohesive storefront layout.',
      'Designed clean neutral surfaces so vibrant epoxy resin textures stay the dominant visual focal point.',
      'Optimized mobile checkout and inquiry paths for social-first traffic coming from Instagram and WhatsApp.',
    ],
    deliverables: [
      'Custom resin art e-commerce storefront',
      'Workshop booking flow and session structure',
      'Responsive gallery and product detail layouts',
      'Live deployment on Vercel',
    ],
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Vercel'],
    metrics: [
      { label: 'Revenue Tracks', value: '2', note: 'Product sales + Workshops' },
      { label: 'Audience', value: 'Mobile', note: 'Social-first discovery flow' },
      { label: 'Design System', value: 'Gallery', note: 'Neutral frame, vibrant work' },
      { label: 'Status', value: 'Live', note: 'Deployed on Vercel' },
    ],
    outcomes: [
      'Replaced scattered manual catalog threads with a clean, self-contained digital storefront and workshop guide.',
    ],
    media: {
      src: '/assets/aistudio/Eommerce_website_created_by_Ishwar_Mule_07ec44dd.png',
      alt: 'Kartiki ResinArt Studio e-commerce website homepage presenting resin raw materials, pigments, moulds, order bag, and WhatsApp inquiry button',
      caption: 'FIG. CS-06 · Live Kartiki ResinArt Studio e-commerce storefront with order bag and WhatsApp support',
      fit: 'contain',
      bgColor: '#fbf7f4',
    },
  },
  {
    slug: 'rkm-foundation',
    code: 'CS-07',
    title: 'Raman Kant Munjal Foundation Website Revamp',
    shortTitle: 'RKM Foundation',
    client: 'Raman Kant Munjal Foundation',
    category: 'web',
    categoryLabel: 'Institutional',
    period: 'May 2026 to Dec 2026',
    role: 'UX Architect & Frontend Developer',
    liveUrl: 'https://rkmfoundation.vercel.app/',
    status: 'Live Site',
    linkedWebBuildId: 'site-rkm',
    summary:
      'Structured institutional website revamp for a non-profit charitable trust, clarifying programs, community impact, and stakeholder access.',
    challenge:
      'Non-profit stakeholders, donors, and community applicants require clear, trustworthy navigation to locate active initiatives without fighting dense legacy pages.',
    approach: [
      'Rebuilt the page hierarchy around clear program pillars, institutional credibility, and readable impact summaries.',
      'Applied accessible contrast, calm typographic hierarchy, and clean semantic HTML across every viewport.',
    ],
    deliverables: [
      'Complete institutional site revamp and information architecture',
      'Accessible responsive layouts across desktop and mobile',
      'Clear initiative and impact storytelling sections',
      'Live Vercel deployment',
    ],
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Vercel'],
    metrics: [
      { label: 'Sector', value: 'Non-Profit', note: 'Charitable trust revamp' },
      { label: 'Focus', value: 'Clarity', note: 'Program & impact architecture' },
      { label: 'Accessibility', value: 'WCAG AA', note: 'High-contrast typography' },
      { label: 'Status', value: 'Live', note: 'Deployed on Vercel' },
    ],
    outcomes: [
      'Modernized the public digital presence with clear navigation for partners, beneficiaries, and readers.',
    ],
    media: {
      src: '/assets/aistudio/The_RKM_Foundations_website_portfolio_created_by_Ishwar_Mule_e576599c.png',
      alt: 'Raman Kant Munjal Foundation website homepage showing rural development impact report card, scholarships CTA, and accessible institutional layout',
      caption: 'FIG. CS-07 · Live Raman Kant Munjal Foundation website featuring audited FY 2023-24 impact metrics',
      fit: 'contain',
      bgColor: '#f6f1e7',
    },
  },
  {
    slug: 'polymint-prca-2026',
    code: 'CS-08',
    title: 'PolyMint (PRCA 2026) Event Growth & AI Lead Automation',
    shortTitle: 'PolyMint PRCA 2026',
    client: 'PolyMint (Newco Polymer Intel Pvt Ltd)',
    category: 'growth',
    categoryLabel: 'Growth & Automation',
    period: 'Feb 2026 to May 2026',
    role: 'Head of Digital Marketing & Branding (Contract)',
    status: 'Completed',
    summary:
      'Led a 12-member cross-functional team driving international B2B conference campaigns across Asian markets, paired with AI email, WhatsApp, and calling workflows.',
    challenge:
      'Scaling delegate registrations, speaker onboarding, and award nominations across competitive Asian B2B markets required disciplined multi-channel execution without inflating manual follow-up overhead.',
    approach: [
      'Directed 12 specialists across marketing, sales, design, and web development under unified weekly campaign sprints.',
      'Ran enterprise LinkedIn targeting high-value B2B accounts alongside Meta Ads and high-intent Google Ads campaigns.',
      'Built automated AI workflows for email sequences, WhatsApp follow-ups, and AI outbound calling to accelerate lead qualification.',
    ],
    deliverables: [
      'End-to-end branding and multi-channel acquisition for PRCA 2026',
      'Enterprise LinkedIn, Meta Ads, and Google Ads campaign engines',
      'AI-powered email, WhatsApp, and outbound calling automation workflows',
      'Large-scale outreach operations across 99 campaign sessions',
    ],
    stack: ['LinkedIn Ads', 'Meta Ads', 'Google Ads', 'WhatsApp API', 'Email Automation', 'AI Calling Agents'],
    metrics: [
      { label: 'Ad Impressions', value: '7.4M+', note: 'Across Asian B2B markets' },
      { label: 'Qualified Leads', value: '2,700+', note: 'Multi-channel pipeline' },
      { label: 'Lead Efficiency', value: '+40%', note: 'Via AI automation workflows' },
      { label: 'Team Led', value: '12', note: 'Sales, Mktg, Dev, Design' },
    ],
    outcomes: [
      'Delivered 48K+ total ad clicks, 200+ delegate registrations, 50+ industry speakers, and 100+ award nominations.',
      'Executed 600K+ WhatsApp messages and 2.08M+ promotional emails while cutting outreach overhead.',
      'Lifted social media traffic by 25% and audience engagement by nearly 80%.',
    ],
    media: {
      alt: 'Architectural growth specimen visualizing 7.4M impressions, 2.08M emails, and 40% automation efficiency lift',
      caption: 'FIG. CS-08 · Multi-channel acquisition and AI automation outreach architecture',
      specimenTheme: 'growth',
      specimenCode: 'PRCA-26',
      specimenLabel: '7.4M+ Impressions · 2,700+ Leads',
    },
  },
  {
    slug: 'data-hat-ai-geo',
    code: 'CS-09',
    title: 'Data-Hat AI Search Visibility, GEO/GSO & Paid Pipeline',
    shortTitle: 'Data-Hat AI',
    client: 'Data-Hat AI (DataDon LLC, USA)',
    category: 'growth',
    categoryLabel: 'SEO, GEO & Paid Media',
    period: 'May 2025 to Jan 2026',
    role: 'Marketing Lead (Independent Contractor)',
    status: 'Completed',
    summary:
      'Combined technical website maintenance, SEO, GEO/GSO/AIO optimization, and lean paid media to grow US, UK, and UAE organic and enterprise pipeline.',
    challenge:
      'Competing for B2B AI search demand across US, UK, and UAE markets with lean acquisition budgets meant organic rankings and LLM answer visibility had to carry compounding pipeline value.',
    approach: [
      'Maintained the Data-Hat AI website end to end, tightening page speed, technical SEO structure, schema markup, and analytics instrumentation.',
      'Executed SEO, GEO, GSO, and AIO keyword clustering and content alignment to earn visibility across both Google SERPs and LLM/GPT answer surfaces.',
      'Layered lean Google Ads and LinkedIn outreach with international webinar promotion to convert decision-makers.',
    ],
    deliverables: [
      'Website maintenance, technical SEO, GA4, and Search Console instrumentation',
      'GEO, GSO, and AIO optimization roadmap for US, UK, and UAE markets',
      'Google Ads and LinkedIn acquisition campaigns with enterprise outreach',
      '6+ international webinars hosted and promoted organically',
    ],
    stack: ['Technical SEO', 'GEO / GSO / AIO', 'Google Ads', 'LinkedIn Ads', 'GA4', 'Search Console'],
    metrics: [
      { label: 'Page-1 Keywords', value: '200+', note: 'Across 600+ tracked terms' },
      { label: 'Organic Growth', value: '12-43%', note: 'Month-over-month lift' },
      { label: 'Ad CTR', value: '48%', note: 'Average $70 CPL, <$0.10 CPC' },
      { label: 'Webinars', value: '6+', note: '20+ international attendees each' },
    ],
    outcomes: [
      'Improved organic traffic by 12% to 43% month-over-month and social engagement by 22%.',
      'Generated 10+ qualified B2B paid leads on lean budgets and built 5+ qualified enterprise LinkedIn opportunities within six months.',
    ],
    media: {
      alt: 'Search visibility diagram specimen illustrating 200+ page-one rankings and GEO/GSO indexing across US, UK, and UAE',
      caption: 'FIG. CS-09 · Traditional SERP and LLM/GPT citation visibility framework',
      specimenTheme: 'search',
      specimenCode: 'DHT-GEO',
      specimenLabel: '200+ Page-1 Rankings · US/UK/UAE',
    },
  },
];

export const BLOG_POSTS: BlogPostRecord[] = [
  {
    slug: 'geo-gso-aio-vs-traditional-seo',
    code: 'BLG-01',
    title: 'GEO, GSO, and AIO: Structuring Sites for Search Engines and LLMs',
    category: 'seo-ai',
    categoryLabel: 'SEO & AI Search',
    publishedDate: 'Dec 18, 2026',
    readTime: '6 min read',
    featured: true,
    excerpt:
      'Practical notes from ranking 200+ keywords on page one and earning citations inside generative search across US, UK, and UAE B2B markets.',
    media: {
      src: '/assets/blog-ai-search-geo.jpg',
      alt: 'Strategist desk with laptop displaying entity node graph, grid notebook, and fountain pen by window',
      caption: 'FIG. BLG-01 · Entity graph planning and structured answer architecture',
    },
    keyTakeaways: [
      'Answer core user intent in the first two sentences of every landing or technical page.',
      'Replace filler paragraphs with verified numbers, units, timeframes, and explicit entities.',
      'Ship clean semantic HTML5 and accurate JSON-LD schemas for Organization, Service, Article, and FAQPage.',
    ],
    sections: [
      {
        heading: 'Why traditional keyword stuffing fails answer engines',
        paragraphs: [
          'Search engines still crawl HTML structure, internal links, and page speed, but generative engines synthesize passages directly. Pages packed with vague marketing claims rarely get cited because language models cannot extract verifiable facts from them.',
          'Across Data-Hat AI campaigns targeting US, UK, and UAE buyers, pages built around concrete answers, comparison tables, and structured headings consistently outperformed generic long-form blog posts.',
        ],
      },
      {
        heading: 'Information density and entity clarity',
        paragraphs: [
          'Treat every technical page like an engineering specification sheet. Name the exact product, market, stack, metric, and date instead of hiding outcomes behind broad adjectives.',
        ],
        bullets: [
          'Place primary facts directly beneath H1 and H2 headings so crawlers and readers parse them immediately.',
          'Keep FAQ blocks focused on real buyer objections using concise question-and-answer pairs.',
          'Audit Google Search Console queries alongside brand citations inside ChatGPT, Perplexity, and Gemini monthly.',
        ],
      },
      {
        heading: 'A practical execution checklist',
        paragraphs: [
          'Start with crawlability and Core Web Vitals before writing a single new article. Fix canonical tags, broken links, XML sitemaps, and heading hierarchy first, then build topical clusters anchored by real case study data.',
        ],
      },
    ],
  },
  {
    slug: 'migrating-26142-rows-postgres-to-mysql',
    code: 'BLG-02',
    title: 'Zero-Downtime Migration: Moving 26,142 ERP Records from PostgreSQL to MySQL',
    category: 'engineering',
    categoryLabel: 'Engineering',
    publishedDate: 'Dec 04, 2026',
    readTime: '7 min read',
    excerpt:
      'Lessons from migrating live wholesale ERP data to MySQL/MariaDB with runtime schema guards and three-way stock reconciliation checks.',
    media: {
      alt: 'Architectural database migration diagram showing 26,142 verified rows moving from PostgreSQL to MySQL',
      caption: 'FIG. BLG-02 · Schema guard pipeline and 3-way stock reconciliation flow',
      specimenTheme: 'database',
      specimenCode: 'DB-MIG',
      specimenLabel: '26,142 Rows Verified',
    },
    keyTakeaways: [
      'Never rely on manual schema pushes during production deployments on shared or constrained MySQL hosts.',
      'Reconcile book stock, physical warehouse placement, and ledger movements after every bulk migration.',
      'Lock every daybook and financial year boundary explicitly to Asia/Kolkata (+05:30).',
    ],
    sections: [
      {
        heading: 'Why we moved off PostgreSQL mid-build',
        paragraphs: [
          'The DMK Mart ERP began on PostgreSQL, but client hosting constraints favored MySQL/MariaDB. Moving 26,142 live records without corrupting invoice numbering, tax splits, or stock history required deterministic scripts rather than ad-hoc SQL dumps.',
        ],
      },
      {
        heading: 'Three-way stock truth verification',
        paragraphs: [
          'After copying tables in foreign-key dependency order, we verified three numbers on every SKU: Product.stockQuantity (book stock), WarehouseStock sums (physical rack placement), and the append-only InventoryMovement ledger.',
        ],
        bullets: [
          'Flagged and repaired doubled-book signatures automatically during verification.',
          'Wrapped runtime schema checks inside memoized information_schema probes.',
          'Kept all accounting records immutable using counter-journal reversals instead of hard deletes.',
        ],
      },
    ],
  },
  {
    slug: 'six-stage-material-to-money-construction-workflow',
    code: 'BLG-03',
    title: 'Eliminating Site Leakage with a Pricing-Blind 6-Stage Material Workflow',
    category: 'engineering',
    categoryLabel: 'Engineering',
    publishedDate: 'Nov 19, 2026',
    readTime: '5 min read',
    excerpt:
      'How DE-CPM separates site verification from vendor pricing at the API layer to stop unauthorized rate disclosure and double billing.',
    media: {
      alt: 'Process flow diagram illustrating the 6-stage construction material-to-money pipeline',
      caption: 'FIG. BLG-03 · Request, dispatch proof, pricing-blind receipt, and finance posting',
      specimenTheme: 'workflow',
      specimenCode: 'CPM-06',
      specimenLabel: '6-Stage Material Flow',
    },
    keyTakeaways: [
      'Hiding prices in React components is not security; strip monetary fields at the server edge.',
      'Photo and invoice proof at dispatch removes ambiguity before trucks reach the site gate.',
      'One-click admin approval should post directly to project finance with no duplicate manual entry.',
    ],
    sections: [
      {
        heading: 'The hidden flaw in most construction software',
        paragraphs: [
          'Most site tools expose vendor rates inside browser payloads and simply hide the column with CSS. In DE-CPM, roles such as Site Engineer, Supervisor, and Machine Operator receive strictly stripped payloads from the server.',
        ],
      },
      {
        heading: 'Tracing materials across six explicit stages',
        paragraphs: [
          'Every purchase flows through Request, Vendor Accept, Dispatch (with vehicle photo and invoice attachment), Transit, Site Receipt (quantity confirmation only), and Final Admin Approval posting automatically to Finance and Accounting.',
        ],
      },
    ],
  },
  {
    slug: 'ai-calling-and-whatsapp-lead-workflows',
    code: 'BLG-04',
    title: 'How AI Calling, WhatsApp, and Email Workflows Lifted Event Leads by 40%',
    category: 'growth',
    categoryLabel: 'Growth Systems',
    publishedDate: 'Oct 28, 2026',
    readTime: '5 min read',
    excerpt:
      'Operational architecture behind managing 600K+ WhatsApp messages and 2.08M+ promotional emails during PolyMint PRCA 2026 campaigns.',
    media: {
      alt: 'System diagram illustrating segmented multi-channel email, WhatsApp, and AI calling follow-ups',
      caption: 'FIG. BLG-04 · Automated B2B event outreach and lead qualification loop',
      specimenTheme: 'automation',
      specimenCode: 'AUTO-40',
      specimenLabel: '+40% Lead Efficiency',
    },
    keyTakeaways: [
      'Segment audiences by intent before scaling volume on WhatsApp or email.',
      'Pair automated initial outreach with human sales escalation for enterprise accounts.',
      'Measure downstream qualified registrations, not open rates alone.',
    ],
    sections: [
      {
        heading: 'Speed-to-lead across Asian B2B markets',
        paragraphs: [
          'During high-volume event cycles, warm leads go cold when sales teams spend hours on manual data cleanup. Combining LinkedIn and Meta lead capture with instant WhatsApp acknowledgments and AI calling triage kept response times tight across 99 campaign sessions.',
        ],
      },
      {
        heading: 'Keeping automation grounded in ROI',
        paragraphs: [
          'Across 7.4M+ impressions and 2,700+ qualified leads, automation handled repetitive reminders while the 12-member cross-functional team focused on high-value enterprise delegates, 50+ speakers, and award nominations.',
        ],
      },
    ],
  },
  {
    slug: 'newsroom-may-dec-2026-build-log',
    code: 'NWS-01',
    title: 'Newsroom Log: 3 Software Systems and 6 Live Websites Shipped (May to Dec 2026)',
    category: 'newsroom',
    categoryLabel: 'Newsroom',
    publishedDate: 'Dec 26, 2026',
    readTime: '4 min read',
    excerpt:
      'A concise build ledger covering DMK Mart ERP, DE-CPM v1.0, active TechGuild development, and six live web deployments.',
    media: {
      alt: 'Newsroom ledger graphic summarizing software products and web builds completed between May and December 2026',
      caption: 'FIG. NWS-01 · 2026 software and web delivery release index',
      specimenTheme: 'newsroom',
      specimenCode: 'LOG-26',
      specimenLabel: 'May to Dec 2026 Release Log',
    },
    keyTakeaways: [
      'DMK Mart ERP and b2b.dmkmart.com are running in production with 26,142 migrated rows.',
      'DE-CPM now ships 3 editions from one repository at cpm-software.vercel.app.',
      'TechGuild B2B marketplace remains in active development.',
    ],
    sections: [
      {
        heading: 'Production software milestones',
        paragraphs: [
          'Between May and December 2026, work centered on pairing growth engineering experience with full-stack AI-augmented product delivery. DMK Mart ERP moved into daily production alongside its 4,700+ SKU B2B storefront.',
          'DE-CPM reached 47 admin sections and 9 role-specific PWA portals, supporting GST and Non-GST company modes in English, Hindi, and Marathi.',
        ],
      },
      {
        heading: 'Six live web builds and active pipeline',
        paragraphs: [
          'Recent live deployments include b2b.dmkmart.com, cpm-software.vercel.app, Kartiki ResinArt Studio, Raman Kant Munjal Foundation, CarMaxx Studio, and The Rajbari Bawali. TechGuild continues active development for 2026.',
        ],
      },
    ],
  },
];

export function getCaseStudyBySlug(slug: string): CaseStudyRecord | undefined {
  return CASE_STUDIES.find((item) => item.slug === slug);
}

export function getBlogPostBySlug(slug: string): BlogPostRecord | undefined {
  return BLOG_POSTS.find((item) => item.slug === slug);
}
