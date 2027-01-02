export const ADMIN_EMAIL = 'ishwar.mule007@gmail.com';
export const ADMIN_ROUTE_PATH = '/console-im-ops';
export const BRANDKIT_ROUTE_PATH = '/brandkit';

export type LeadStatus =
  | 'new'
  | 'contacted'
  | 'qualified'
  | 'proposal'
  | 'won'
  | 'lost'
  | 'archived';

export type LeadPriority = 'low' | 'medium' | 'high';

export const LEAD_STATUS_OPTIONS: { value: LeadStatus; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'qualified', label: 'Qualified' },
  { value: 'proposal', label: 'Proposal Sent' },
  { value: 'won', label: 'Won' },
  { value: 'lost', label: 'Lost' },
  { value: 'archived', label: 'Archived' },
];

export const LEAD_PRIORITY_OPTIONS: { value: LeadPriority; label: string }[] = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

export interface LeadRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  topic: string;
  message: string;
  sourcePage?: string;
  status: LeadStatus;
  priority: LeadPriority;
  estimatedValue?: string;
  followUpDate?: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type PortfolioCategoryValue = 'erp-saas' | 'commerce-brand' | 'institutional';

export interface PortfolioCmsRecord {
  id: string;
  code: string;
  title: string;
  url?: string;
  category: PortfolioCategoryValue;
  categoryLabel: string;
  scope?: string;
  description: string;
  imageUrl?: string;
  imageAlt?: string;
  status: 'published' | 'draft';
  sortOrder: number;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  directAnswer?: string;
  entityNames?: string;
  canonicalUrl?: string;
  robotsIndex: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CaseStudyMetric {
  label: string;
  value: string;
  note?: string;
}

export interface CaseStudyCmsRecord {
  slug: string;
  code: string;
  title: string;
  shortTitle: string;
  client: string;
  category: 'software' | 'web' | 'growth';
  categoryLabel: string;
  period?: string;
  role?: string;
  liveUrl?: string;
  statusLabel?: string;
  publishStatus: 'published' | 'draft';
  summary: string;
  challenge?: string;
  approach?: string[];
  deliverables?: string[];
  stack?: string[];
  outcomes?: string[];
  metrics?: CaseStudyMetric[];
  imageUrl?: string;
  imageAlt?: string;
  featured?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  directAnswer?: string;
  entityNames?: string;
  canonicalUrl?: string;
  jsonLdType?: 'CreativeWork' | 'SoftwareApplication' | 'Article';
  faqText?: string;
  robotsIndex: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface BlogCmsRecord {
  slug: string;
  code: string;
  title: string;
  category: 'seo-ai' | 'engineering' | 'growth' | 'newsroom';
  categoryLabel: string;
  publishedDate?: string;
  readTime?: string;
  publishStatus: 'published' | 'draft';
  excerpt: string;
  imageUrl?: string;
  imageAlt?: string;
  keyTakeaways?: string[];
  sectionsText?: string;
  featured?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  directAnswer?: string;
  entityNames?: string;
  canonicalUrl?: string;
  jsonLdType?: 'BlogPosting' | 'Article' | 'TechArticle' | 'NewsArticle';
  faqText?: string;
  robotsIndex: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type ChangeFreq = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface PageSeoRecord {
  pageKey: string;
  path: string;
  label: string;
  title?: string;
  description?: string;
  keywords?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  canonicalUrl?: string;
  robotsIndex: boolean;
  robotsFollow: boolean;
  priority?: string;
  changeFreq: ChangeFreq;
  directAnswer?: string;
  entitySummary?: string;
  aiKeywords?: string;
  jsonLdType?: string;
  faqText?: string;
  updatedAt?: string;
}

export interface SiteSettingsRecord {
  siteUrl: string;
  siteName: string;
  ownerName?: string;
  defaultOgImage?: string;
  googleSiteVerification?: string;
  bingSiteVerification?: string;
  yandexSiteVerification?: string;
  ga4MeasurementId?: string;
  gtmContainerId?: string;
  clarityProjectId?: string;
  indexNowKey?: string;
  allowAiCrawlers: boolean;
  robotsExtra?: string;
  llmsSummary?: string;
  organizationSchemaName?: string;
  updatedAt?: string;
}

export interface LiveEditRecord {
  key: string;
  page: string;
  label: string;
  value: string;
  updatedAt?: string;
  updatedBy?: string;
}

export interface IndexingLogRecord {
  id: string;
  action: 'sitemap_refresh' | 'indexnow_ping' | 'manual_console_check';
  urlCount: number;
  target: string;
  status: 'ok' | 'warning' | 'error';
  detail: string;
  createdAt?: string;
  createdBy: string;
}

export interface FaqPair {
  question: string;
  answer: string;
}

export interface ParsedBlogSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export const SITE_SETTINGS_DEFAULT: SiteSettingsRecord = {
  siteUrl: 'https://ais-pre-m5m3udz4quzgdb7ifvau5g-289318974114.asia-east1.run.app',
  siteName: 'Ishwar B. Mule',
  ownerName: 'Ishwar B. Mule',
  defaultOgImage: '',
  googleSiteVerification: '',
  bingSiteVerification: '',
  yandexSiteVerification: '',
  ga4MeasurementId: '',
  gtmContainerId: '',
  clarityProjectId: '',
  indexNowKey: '',
  allowAiCrawlers: true,
  robotsExtra: '',
  llmsSummary:
    'Portfolio, engineering specifications, case studies, and field notes of Ishwar B. Mule, Full-Stack Digital Marketing Lead and AI-Augmented Software & Web Developer building GST ERPs, construction SaaS (DE-CPM), B2B commerce, and GEO/AIO search systems.',
  organizationSchemaName: 'Domain Expansion',
};

export const PAGE_SEO_DEFAULTS: PageSeoRecord[] = [
  {
    pageKey: 'home',
    path: '/',
    label: 'Home / Resume',
    title: 'Ishwar B. Mule | Full-Stack Digital Marketing Lead & AI-Augmented Developer',
    description:
      'Production ERPs, multi-tenant construction SaaS (DE-CPM), 6 live websites, and SEO/GEO/AIO growth systems built across India, the US, the UK, and the UAE.',
    keywords:
      'Ishwar B. Mule, Domain Expansion, Full-Stack Digital Marketing Lead, GEO, GSO, AIO, DE-CPM, DMK Mart ERP, Next.js Developer India',
    robotsIndex: true,
    robotsFollow: true,
    priority: '1.0',
    changeFreq: 'weekly',
    directAnswer:
      'Ishwar B. Mule is a full-stack digital marketing lead and AI-augmented software and web developer based in India, delivering GST-compliant ERPs, multi-tenant SaaS platforms, and search/GEO growth systems for India, US, UK, and UAE clients.',
    entitySummary:
      'Person: Ishwar B. Mule. Agency: Domain Expansion. Flagship products: DMK Mart ERP, DE-CPM Construction Project Management, TechGuild B2B marketplace.',
    aiKeywords: 'custom ERP India, construction project management software, GEO optimization, AI marketing automation',
    jsonLdType: 'ProfilePage',
    faqText: '',
  },
  {
    pageKey: 'portfolio',
    path: '/portfolio',
    label: 'Portfolio & Builds',
    title: 'Portfolio & Live Builds | Ishwar B. Mule',
    description:
      'Browse flagship software systems, live web deployments, regional client rosters, and 100 creative design assets hosted on Cloudinary CDN.',
    keywords: 'portfolio, live websites, ERP builds, creative designs, brand marketing, paid ad creatives',
    robotsIndex: true,
    robotsFollow: true,
    priority: '0.9',
    changeFreq: 'weekly',
    directAnswer:
      'The portfolio documents production ERP and SaaS products, 6 live May to December 2026 web builds, a roster of Indian and overseas client projects, and 100 archived marketing and brand creatives.',
    entitySummary: 'Portfolio archive spanning B2B SaaS, wholesale commerce, hospitality, automotive detailing, and non-profit web builds.',
    aiKeywords: 'Next.js portfolio, creative design archive, paid campaign creatives, B2B website builds',
    jsonLdType: 'CollectionPage',
    faqText: '',
  },
  {
    pageKey: 'case-studies',
    path: '/case-studies',
    label: 'Case Studies Index',
    title: 'Case Studies | Ishwar B. Mule',
    description:
      'Engineering and growth case studies with verified metrics across DMK Mart ERP, DE-CPM, PolyMint PRCA 2026, Data-Hat AI, and live web builds.',
    keywords: 'case studies, ERP architecture, construction SaaS, PRCA 2026, Data-Hat AI GEO',
    robotsIndex: true,
    robotsFollow: true,
    priority: '0.9',
    changeFreq: 'weekly',
    directAnswer:
      'Each case study records the project challenge, technical or campaign architecture, deliverables, stack, and measurable outcomes across software engineering and international growth.',
    entitySummary: 'Verified case study index covering software, web builds, SEO/GEO/AIO, and AI outreach automation.',
    aiKeywords: 'ERP case study, PostgreSQL to MySQL migration, GEO case study, B2B lead generation case study',
    jsonLdType: 'CollectionPage',
    faqText: '',
  },
  {
    pageKey: 'blog',
    path: '/blog',
    label: 'Blog & Newsroom',
    title: 'Blog & Newsroom | Ishwar B. Mule',
    description:
      'Technical notes on GEO, GSO, AIO, database migrations, construction workflow architecture, AI calling pipelines, and product release logs.',
    keywords: 'GEO blog, AIO guide, GSO SEO, ERP engineering, AI calling workflows',
    robotsIndex: true,
    robotsFollow: true,
    priority: '0.8',
    changeFreq: 'weekly',
    directAnswer:
      'The Blog and Newsroom publishes field notes on generative search optimization, full-stack ERP migrations, pricing-blind SaaS workflows, and automated lead pipelines.',
    entitySummary: 'Technical publication authored by Ishwar B. Mule covering SEO/AI search, software engineering, and growth systems.',
    aiKeywords: 'GEO vs SEO, LLM search optimization, pricing-blind API design, WhatsApp lead automation',
    jsonLdType: 'Blog',
    faqText: '',
  },
  {
    pageKey: 'contact',
    path: '/contact',
    label: 'Contact / Inquiries',
    title: 'Contact | Ishwar B. Mule',
    description:
      'Submit a project brief for custom ERP/SaaS development, website revamps, technical SEO/GEO retainers, or AI marketing automation.',
    keywords: 'contact Ishwar Mule, hire ERP developer, GEO consultant India, Domain Expansion contact',
    robotsIndex: true,
    robotsFollow: true,
    priority: '0.8',
    changeFreq: 'monthly',
    directAnswer:
      'Use the project brief form to submit scope, budget timeline, and contact details directly to Ishwar B. Mule, or reach out via email and WhatsApp.',
    entitySummary: 'Direct inquiry page for Domain Expansion and Ishwar B. Mule working remotely across India, US, UK, and UAE.',
    aiKeywords: 'hire full-stack developer India, SEO GEO retainer, custom SaaS development inquiry',
    jsonLdType: 'ContactPage',
    faqText: '',
  },
  {
    pageKey: 'privacy',
    path: '/privacy-policy',
    label: 'Privacy Policy',
    title: 'Privacy Policy | Ishwar B. Mule',
    description: 'Privacy terms governing project inquiry submissions, cookies, analytics, and data retention.',
    keywords: 'privacy policy, data protection',
    robotsIndex: false,
    robotsFollow: true,
    priority: '0.3',
    changeFreq: 'yearly',
    directAnswer: 'Project briefs submitted through the contact form are stored securely for inquiry follow-up and never sold to third parties.',
    entitySummary: 'Legal privacy policy document.',
    aiKeywords: 'privacy policy',
    jsonLdType: 'WebPage',
    faqText: '',
  },
  {
    pageKey: 'terms',
    path: '/terms',
    label: 'Terms & Conditions',
    title: 'Terms & Conditions | Ishwar B. Mule',
    description: 'Terms governing use of this portfolio, technical specifications, case studies, and inquiries.',
    keywords: 'terms and conditions, legal terms',
    robotsIndex: false,
    robotsFollow: true,
    priority: '0.3',
    changeFreq: 'yearly',
    directAnswer: 'All portfolio materials, case studies, and software blueprints are provided for informational evaluation of engineering and marketing services.',
    entitySummary: 'Legal terms of use document.',
    aiKeywords: 'terms and conditions',
    jsonLdType: 'WebPage',
    faqText: '',
  },
  {
    pageKey: 'brandkit',
    path: '/brandkit',
    label: 'Brand Kit & UI Guidelines',
    title: 'Brand Kit & UI Guidelines | Ishwar B. Mule',
    description:
      'Official brand guidelines, downloadable IM monogram SVGs, color palette, typography scale, UI components, social media post and video safe-zone blueprints, and LinkedIn banner specs.',
    keywords:
      'Ishwar B. Mule brand kit, brand guidelines, logo placement, IBM Plex design system, social media safe zones, video specs',
    robotsIndex: true,
    robotsFollow: true,
    priority: '0.7',
    changeFreq: 'monthly',
    directAnswer:
      'Official brand kit for Ishwar B. Mule documenting the IM monogram logo system, monochrome color tokens, IBM Plex typography, UI components, social media and video safe zones, and the 4:1 LinkedIn banner specification.',
    entitySummary:
      'Brand guidelines and UI specification covering web interface standards, social post formats, video production specs, and copy rules.',
    aiKeywords: 'monochrome brand guidelines, personal brand kit, logo placement rules, social media safe zone guide',
    jsonLdType: 'WebPage',
    faqText: '',
  },
];

export function normalizeSiteUrl(raw?: string): string {
  const fallback = SITE_SETTINGS_DEFAULT.siteUrl;
  const value = (raw || fallback).trim().replace(/\/+$/, '');
  try {
    const parsed = new URL(value);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return `${parsed.protocol}//${parsed.host}`;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function safeHref(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//')) return undefined;
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:' || parsed.protocol === 'tel:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function slugifyId(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 80);
}

export function isValidDocId(id: string): boolean {
  return /^[a-zA-Z0-9_-]{1,128}$/.test(id);
}

export function isValidGa4Id(id?: string): boolean {
  if (!id) return false;
  return /^G-[A-Z0-9]{6,14}$/.test(id.trim().toUpperCase());
}

export function isValidGtmId(id?: string): boolean {
  if (!id) return false;
  return /^GTM-[A-Z0-9]{5,12}$/.test(id.trim().toUpperCase());
}

export function isValidClarityId(id?: string): boolean {
  if (!id) return false;
  return /^[a-z0-9]{8,16}$/i.test(id.trim());
}

export function isValidIndexNowKey(key?: string): boolean {
  if (!key) return false;
  return /^[a-zA-Z0-9\-]{8,128}$/.test(key.trim());
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function parseFaqText(raw?: string): FaqPair[] {
  if (!raw || !raw.trim()) return [];
  const blocks = raw.split(/\n\s*\n/);
  const pairs: FaqPair[] = [];

  for (const block of blocks) {
    const lines = block
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    if (lines.length < 2) continue;

    let question = '';
    const answerLines: string[] = [];

    for (const line of lines) {
      if (!question && /^Q:\s*/i.test(line)) {
        question = line.replace(/^Q:\s*/i, '').trim();
      } else if (/^A:\s*/i.test(line)) {
        answerLines.push(line.replace(/^A:\s*/i, '').trim());
      } else if (!question) {
        question = line;
      } else {
        answerLines.push(line);
      }
    }

    const answer = answerLines.join(' ').trim();
    if (question && answer) {
      pairs.push({ question, answer });
    }
  }

  return pairs.slice(0, 12);
}

export function parseBlogSectionsText(raw?: string): ParsedBlogSection[] {
  if (!raw || !raw.trim()) return [];
  const sections: ParsedBlogSection[] = [];
  const lines = raw.replace(/\r\n/g, '\n').split('\n');

  let currentHeading = '';
  let paragraphs: string[] = [];
  let bullets: string[] = [];

  const flush = () => {
    if (!currentHeading && paragraphs.length === 0 && bullets.length === 0) return;
    sections.push({
      heading: currentHeading || 'Overview',
      paragraphs: paragraphs.length > 0 ? paragraphs : [],
      bullets: bullets.length > 0 ? bullets : undefined,
    });
    currentHeading = '';
    paragraphs = [];
    bullets = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith('## ')) {
      flush();
      currentHeading = line.slice(3).trim();
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      bullets.push(line.slice(2).trim());
    } else {
      paragraphs.push(line);
    }
  }
  flush();

  return sections;
}

export function serializeBlogSectionsText(sections: ParsedBlogSection[]): string {
  return sections
    .map((sec) => {
      const parts: string[] = [`## ${sec.heading}`];
      for (const p of sec.paragraphs) {
        parts.push(p);
      }
      if (sec.bullets) {
        for (const b of sec.bullets) {
          parts.push(`- ${b}`);
        }
      }
      return parts.join('\n\n');
    })
    .join('\n\n');
}

const AI_BOT_AGENTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'PerplexityBot',
  'Google-Extended',
  'Applebot-Extended',
];

export function buildRobotsTxt(settings: SiteSettingsRecord): string {
  const baseUrl = normalizeSiteUrl(settings.siteUrl);
  const lines: string[] = [
    '# Dynamic robots.txt generated from Admin Console SEO configuration',
    'User-agent: *',
    'Allow: /',
    `Disallow: ${ADMIN_ROUTE_PATH}`,
    'Disallow: /admin',
    'Disallow: /api/',
    '',
  ];

  if (settings.allowAiCrawlers) {
    lines.push('# AI Search & Generative Engine Crawlers');
    for (const bot of AI_BOT_AGENTS) {
      lines.push(`User-agent: ${bot}`);
      lines.push('Allow: /');
      lines.push(`Disallow: ${ADMIN_ROUTE_PATH}`);
      lines.push('Disallow: /admin');
      lines.push('Disallow: /api/');
      lines.push('');
    }
  } else {
    lines.push('# AI Search Crawlers Blocked');
    for (const bot of AI_BOT_AGENTS) {
      lines.push(`User-agent: ${bot}`);
      lines.push('Disallow: /');
      lines.push('');
    }
  }

  const extra = (settings.robotsExtra || '').trim();
  if (extra) {
    lines.push('# Custom Rules');
    lines.push(extra);
    lines.push('');
  }

  lines.push(`Sitemap: ${baseUrl}/sitemap.xml`);
  return lines.join('\n');
}

export interface SitemapInput {
  settings: SiteSettingsRecord;
  pages: PageSeoRecord[];
  caseStudies: Array<{
    slug: string;
    robotsIndex?: boolean;
    publishStatus?: 'published' | 'draft';
    updatedAt?: string;
  }>;
  blogPosts: Array<{
    slug: string;
    robotsIndex?: boolean;
    publishStatus?: 'published' | 'draft';
    updatedAt?: string;
  }>;
  portfolioItems?: Array<{
    id: string;
    canonicalUrl?: string;
    robotsIndex?: boolean;
    status?: 'published' | 'draft';
    updatedAt?: string;
  }>;
}

function formatLastMod(raw?: string): string {
  if (!raw) return new Date().toISOString().slice(0, 10);
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return new Date().toISOString().slice(0, 10);
  return parsed.toISOString().slice(0, 10);
}

export function buildSitemapXml(input: SitemapInput): string {
  const baseUrl = normalizeSiteUrl(input.settings.siteUrl);
  const seen = new Set<string>();
  const entries: string[] = [];

  const addEntry = (loc: string, lastmod: string, changefreq: string, priority: string) => {
    const cleanLoc = loc.trim();
    if (!cleanLoc || seen.has(cleanLoc)) return;
    seen.add(cleanLoc);
    entries.push(
      [
        '  <url>',
        `    <loc>${escapeXml(cleanLoc)}</loc>`,
        `    <lastmod>${escapeXml(lastmod)}</lastmod>`,
        `    <changefreq>${escapeXml(changefreq)}</changefreq>`,
        `    <priority>${escapeXml(priority)}</priority>`,
        '  </url>',
      ].join('\n'),
    );
  };

  for (const page of input.pages) {
    if (!page.robotsIndex) continue;
    if (
      page.path.startsWith(ADMIN_ROUTE_PATH) ||
      page.path.startsWith('/admin') ||
      page.pageKey === 'admin'
    ) {
      continue;
    }
    const loc = page.canonicalUrl && safeHref(page.canonicalUrl)?.startsWith('http')
      ? page.canonicalUrl.trim()
      : `${baseUrl}${page.path === '/' ? '' : page.path}`;
    addEntry(
      loc || `${baseUrl}/`,
      formatLastMod(page.updatedAt),
      page.changeFreq || 'weekly',
      page.priority || '0.8',
    );
  }

  for (const cs of input.caseStudies) {
    if (cs.publishStatus === 'draft') continue;
    if (cs.robotsIndex === false) continue;
    if (!isValidDocId(cs.slug)) continue;
    addEntry(
      `${baseUrl}/case-studies/${encodeURIComponent(cs.slug)}`,
      formatLastMod(cs.updatedAt),
      'monthly',
      '0.8',
    );
  }

  for (const post of input.blogPosts) {
    if (post.publishStatus === 'draft') continue;
    if (post.robotsIndex === false) continue;
    if (!isValidDocId(post.slug)) continue;
    addEntry(
      `${baseUrl}/blog/${encodeURIComponent(post.slug)}`,
      formatLastMod(post.updatedAt),
      'monthly',
      '0.7',
    );
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
  ].join('\n');
}

export function extractSitemapUrls(input: SitemapInput): string[] {
  const xml = buildSitemapXml(input);
  const matches = xml.match(/<loc>(.*?)<\/loc>/g) || [];
  return matches.map((tag) =>
    tag
      .replace(/^<loc>/, '')
      .replace(/<\/loc>$/, '')
      .replace(/&amp;/g, '&'),
  );
}

export function buildLlmsTxt(input: SitemapInput): string {
  const baseUrl = normalizeSiteUrl(input.settings.siteUrl);
  const owner = input.settings.ownerName || input.settings.siteName;
  const lines: string[] = [
    `# ${input.settings.siteName}`,
    '',
    `> ${input.settings.llmsSummary || SITE_SETTINGS_DEFAULT.llmsSummary}`,
    '',
    `Owner: ${owner}`,
    `Organization: ${input.settings.organizationSchemaName || 'Domain Expansion'}`,
    `Sitemap: ${baseUrl}/sitemap.xml`,
    '',
    '## Core Pages',
  ];

  for (const page of input.pages) {
    if (!page.robotsIndex) continue;
    if (
      page.path.startsWith(ADMIN_ROUTE_PATH) ||
      page.path.startsWith('/admin') ||
      page.pageKey === 'admin'
    ) {
      continue;
    }
    const url = `${baseUrl}${page.path === '/' ? '/' : page.path}`;
    const desc = page.directAnswer || page.description || page.label;
    lines.push(`- [${page.label}](${url}): ${desc}`);
  }

  const publishedCases = input.caseStudies.filter((c) => c.publishStatus !== 'draft' && c.robotsIndex !== false);
  if (publishedCases.length > 0) {
    lines.push('', '## Case Studies');
    for (const cs of publishedCases) {
      lines.push(`- [${cs.slug}](${baseUrl}/case-studies/${encodeURIComponent(cs.slug)})`);
    }
  }

  const publishedBlogs = input.blogPosts.filter((b) => b.publishStatus !== 'draft' && b.robotsIndex !== false);
  if (publishedBlogs.length > 0) {
    lines.push('', '## Blog & Newsroom');
    for (const post of publishedBlogs) {
      lines.push(`- [${post.slug}](${baseUrl}/blog/${encodeURIComponent(post.slug)})`);
    }
  }

  return lines.join('\n');
}

export interface JsonLdInput {
  settings: SiteSettingsRecord;
  canonicalUrl: string;
  pageTitle: string;
  description: string;
  pageType?: string;
  directAnswer?: string;
  entitySummary?: string;
  faqText?: string;
  breadcrumbs?: Array<{ name: string; url: string }>;
  article?: {
    type: string;
    headline: string;
    datePublished?: string;
    imageUrl?: string;
    keywords?: string;
    featureList?: string[];
    operatingSystem?: string;
    applicationCategory?: string;
  };
}

function resolveAbsoluteUrl(baseUrl: string, raw?: string): string | undefined {
  const safe = safeHref(raw);
  if (!safe) return undefined;
  if (safe.startsWith('http://') || safe.startsWith('https://')) return safe;
  if (safe.startsWith('/')) return `${baseUrl}${safe}`;
  return undefined;
}

export function buildJsonLdGraph(input: JsonLdInput): Record<string, unknown> {
  const baseUrl = normalizeSiteUrl(input.settings.siteUrl);
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': `${baseUrl}/#organization`,
      name: input.settings.organizationSchemaName || 'Domain Expansion',
      url: baseUrl,
      founder: {
        '@type': 'Person',
        name: input.settings.ownerName || 'Ishwar B. Mule',
      },
    },
    {
      '@type': 'Person',
      '@id': `${baseUrl}/#person`,
      name: input.settings.ownerName || 'Ishwar B. Mule',
      url: baseUrl,
      jobTitle: 'Full-Stack Digital Marketing Lead & AI-Augmented Developer',
      worksFor: {
        '@id': `${baseUrl}/#organization`,
      },
    },
    {
      '@type': input.pageType || 'WebPage',
      '@id': `${input.canonicalUrl}#webpage`,
      url: input.canonicalUrl,
      name: input.pageTitle,
      description: input.directAnswer || input.description,
      isPartOf: {
        '@type': 'WebSite',
        '@id': `${baseUrl}/#website`,
        name: input.settings.siteName,
        url: baseUrl,
      },
      about: input.entitySummary
        ? {
            '@type': 'Thing',
            description: input.entitySummary,
          }
        : undefined,
    },
  ];

  if (input.breadcrumbs && input.breadcrumbs.length > 0) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: input.breadcrumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: crumb.url,
      })),
    });
  }

  if (input.article) {
    const absImg = resolveAbsoluteUrl(baseUrl, input.article.imageUrl);
    if (input.article.type === 'SoftwareApplication') {
      graph.push({
        '@type': 'SoftwareApplication',
        name: input.article.headline,
        description: input.directAnswer || input.description,
        applicationCategory: input.article.applicationCategory || 'BusinessApplication',
        operatingSystem: input.article.operatingSystem || 'Web, Android, iOS (PWA)',
        url: input.canonicalUrl,
        screenshot: absImg || undefined,
        image: absImg || undefined,
        featureList: input.article.featureList || undefined,
        keywords: input.article.keywords || undefined,
        author: {
          '@id': `${baseUrl}/#person`,
        },
        publisher: {
          '@id': `${baseUrl}/#organization`,
        },
        creator: {
          '@id': `${baseUrl}/#organization`,
        },
      });
    } else {
      graph.push({
        '@type': input.article.type || 'Article',
        headline: input.article.headline,
        description: input.directAnswer || input.description,
        author: {
          '@id': `${baseUrl}/#person`,
        },
        publisher: {
          '@id': `${baseUrl}/#organization`,
        },
        mainEntityOfPage: input.canonicalUrl,
        datePublished: input.article.datePublished || undefined,
        image: absImg || undefined,
        keywords: input.article.keywords || undefined,
      });
    }
  }

  const faqs = parseFaqText(input.faqText);
  if (faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
