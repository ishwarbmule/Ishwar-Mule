import { neon, type NeonQueryFunction } from '@neondatabase/serverless';
import {
  PAGE_SEO_DEFAULTS,
  SITE_SETTINGS_DEFAULT,
  type BlogCmsRecord,
  type CaseStudyCmsRecord,
  type CaseStudyMetric,
  type ChangeFreq,
  type IndexingLogRecord,
  type LeadPriority,
  type LeadRecord,
  type LeadStatus,
  type LiveEditRecord,
  type PageSeoRecord,
  type PortfolioCategoryValue,
  type PortfolioCmsRecord,
  type SiteSettingsRecord,
} from './seo-engine';

let cachedUrl: string | null = null;
let cachedClient: NeonQueryFunction<false, false> | null = null;
let schemaReadyPromise: Promise<void> | null = null;

function readDatabaseUrl(): string {
  return (process.env.DATABASE_URL || '').trim();
}

export function isDatabaseConfigured(): boolean {
  const url = readDatabaseUrl();
  return url.startsWith('postgres://') || url.startsWith('postgresql://');
}

export function getSql(): NeonQueryFunction<false, false> {
  const url = readDatabaseUrl();
  if (!url) {
    throw new Error('DATABASE_URL is not configured on the server.');
  }
  if (!cachedClient || cachedUrl !== url) {
    cachedClient = neon(url);
    cachedUrl = url;
    schemaReadyPromise = null;
  }
  return cachedClient;
}

const SCHEMA_STATEMENTS: string[] = [
  `CREATE TABLE IF NOT EXISTS leads (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    company TEXT,
    topic TEXT NOT NULL,
    message TEXT NOT NULL,
    source_page TEXT NOT NULL DEFAULT '/contact',
    status TEXT NOT NULL DEFAULT 'new',
    priority TEXT NOT NULL DEFAULT 'medium',
    estimated_value TEXT,
    follow_up_date TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS idx_leads_status_created_at ON leads (status, created_at DESC)`,

  `CREATE TABLE IF NOT EXISTS portfolio_items (
    id TEXT PRIMARY KEY,
    code TEXT NOT NULL DEFAULT 'WEB',
    title TEXT NOT NULL,
    url TEXT,
    category TEXT NOT NULL DEFAULT 'erp-saas',
    category_label TEXT NOT NULL DEFAULT 'Web Build',
    scope TEXT,
    description TEXT NOT NULL DEFAULT '',
    image_url TEXT,
    image_alt TEXT,
    status TEXT NOT NULL DEFAULT 'published',
    sort_order INTEGER NOT NULL DEFAULT 0,
    seo_title TEXT,
    seo_description TEXT,
    seo_keywords TEXT,
    direct_answer TEXT,
    entity_names TEXT,
    canonical_url TEXT,
    robots_index BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS idx_portfolio_status_sort ON portfolio_items (status, sort_order ASC)`,

  `CREATE TABLE IF NOT EXISTS case_studies (
    slug TEXT PRIMARY KEY,
    code TEXT NOT NULL DEFAULT 'CS',
    title TEXT NOT NULL,
    short_title TEXT NOT NULL,
    client TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT 'web',
    category_label TEXT NOT NULL DEFAULT 'Case Study',
    period TEXT,
    role TEXT,
    live_url TEXT,
    status_label TEXT,
    publish_status TEXT NOT NULL DEFAULT 'published',
    summary TEXT NOT NULL DEFAULT '',
    challenge TEXT,
    approach JSONB NOT NULL DEFAULT '[]'::jsonb,
    deliverables JSONB NOT NULL DEFAULT '[]'::jsonb,
    stack JSONB NOT NULL DEFAULT '[]'::jsonb,
    outcomes JSONB NOT NULL DEFAULT '[]'::jsonb,
    metrics JSONB NOT NULL DEFAULT '[]'::jsonb,
    image_url TEXT,
    image_alt TEXT,
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    seo_title TEXT,
    seo_description TEXT,
    seo_keywords TEXT,
    direct_answer TEXT,
    entity_names TEXT,
    canonical_url TEXT,
    json_ld_type TEXT NOT NULL DEFAULT 'CreativeWork',
    faq_text TEXT,
    robots_index BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS idx_case_studies_status ON case_studies (publish_status, code ASC)`,

  `CREATE TABLE IF NOT EXISTS blog_posts (
    slug TEXT PRIMARY KEY,
    code TEXT NOT NULL DEFAULT 'BLG',
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'seo-ai',
    category_label TEXT NOT NULL DEFAULT 'Article',
    published_date TEXT,
    read_time TEXT,
    publish_status TEXT NOT NULL DEFAULT 'published',
    excerpt TEXT NOT NULL DEFAULT '',
    image_url TEXT,
    image_alt TEXT,
    key_takeaways JSONB NOT NULL DEFAULT '[]'::jsonb,
    sections_text TEXT,
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    seo_title TEXT,
    seo_description TEXT,
    seo_keywords TEXT,
    direct_answer TEXT,
    entity_names TEXT,
    canonical_url TEXT,
    json_ld_type TEXT NOT NULL DEFAULT 'BlogPosting',
    faq_text TEXT,
    robots_index BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS idx_blog_posts_status ON blog_posts (publish_status, updated_at DESC)`,

  `CREATE TABLE IF NOT EXISTS page_seo (
    page_key TEXT PRIMARY KEY,
    path TEXT NOT NULL DEFAULT '/',
    label TEXT NOT NULL,
    title TEXT,
    description TEXT,
    keywords TEXT,
    og_title TEXT,
    og_description TEXT,
    og_image TEXT,
    canonical_url TEXT,
    robots_index BOOLEAN NOT NULL DEFAULT TRUE,
    robots_follow BOOLEAN NOT NULL DEFAULT TRUE,
    priority TEXT NOT NULL DEFAULT '0.8',
    change_freq TEXT NOT NULL DEFAULT 'weekly',
    direct_answer TEXT,
    entity_summary TEXT,
    ai_keywords TEXT,
    json_ld_type TEXT,
    faq_text TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,

  `CREATE TABLE IF NOT EXISTS site_settings (
    id TEXT PRIMARY KEY DEFAULT 'global',
    site_url TEXT NOT NULL,
    site_name TEXT NOT NULL,
    owner_name TEXT,
    default_og_image TEXT,
    google_site_verification TEXT,
    bing_site_verification TEXT,
    yandex_site_verification TEXT,
    ga4_measurement_id TEXT,
    gtm_container_id TEXT,
    clarity_project_id TEXT,
    index_now_key TEXT,
    allow_ai_crawlers BOOLEAN NOT NULL DEFAULT TRUE,
    robots_extra TEXT,
    llms_summary TEXT,
    organization_schema_name TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,

  `CREATE TABLE IF NOT EXISTS live_edits (
    key TEXT PRIMARY KEY,
    page TEXT NOT NULL DEFAULT 'global',
    label TEXT NOT NULL,
    value TEXT NOT NULL,
    updated_by TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,

  `CREATE TABLE IF NOT EXISTS indexing_log (
    id TEXT PRIMARY KEY,
    action TEXT NOT NULL,
    url_count INTEGER NOT NULL DEFAULT 0,
    target TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'ok',
    detail TEXT NOT NULL DEFAULT '',
    created_by TEXT NOT NULL DEFAULT 'admin',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS idx_indexing_log_created_at ON indexing_log (created_at DESC)`,
];

export async function ensureSchema(): Promise<void> {
  if (!isDatabaseConfigured()) {
    throw new Error('DATABASE_URL is not configured on the server.');
  }
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      const sql = getSql();
      for (const stmt of SCHEMA_STATEMENTS) {
        await sql.query(stmt);
      }
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  return schemaReadyPromise;
}

function toIso(value: unknown): string | undefined {
  if (!value) return undefined;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'string') return value;
  return undefined;
}

function optStr(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  return value.length > 0 ? value : undefined;
}

function toStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string');
  }
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed)
        ? parsed.filter((item): item is string => typeof item === 'string')
        : [];
    } catch {
      return [];
    }
  }
  return [];
}

function toMetricsArray(value: unknown): CaseStudyMetric[] {
  let raw: unknown = value;
  if (typeof value === 'string') {
    try {
      raw = JSON.parse(value);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .map((m) => ({
      label: typeof m.label === 'string' ? m.label : '',
      value: typeof m.value === 'string' ? m.value : '',
      note: typeof m.note === 'string' ? m.note : undefined,
    }))
    .filter((m) => m.label.length > 0 && m.value.length > 0);
}

export function mapLeadRow(row: Record<string, unknown>): LeadRecord {
  return {
    id: String(row.id ?? ''),
    name: String(row.name ?? ''),
    email: String(row.email ?? ''),
    phone: optStr(row.phone),
    company: optStr(row.company),
    topic: String(row.topic ?? ''),
    message: String(row.message ?? ''),
    sourcePage: optStr(row.source_page),
    status: (String(row.status ?? 'new') as LeadStatus),
    priority: (String(row.priority ?? 'medium') as LeadPriority),
    estimatedValue: optStr(row.estimated_value),
    followUpDate: optStr(row.follow_up_date),
    notes: optStr(row.notes),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

export function mapPortfolioRow(row: Record<string, unknown>): PortfolioCmsRecord {
  return {
    id: String(row.id ?? ''),
    code: String(row.code ?? 'WEB'),
    title: String(row.title ?? ''),
    url: optStr(row.url),
    category: (String(row.category ?? 'erp-saas') as PortfolioCategoryValue),
    categoryLabel: String(row.category_label ?? 'Web Build'),
    scope: optStr(row.scope),
    description: String(row.description ?? ''),
    imageUrl: optStr(row.image_url),
    imageAlt: optStr(row.image_alt),
    status: row.status === 'draft' ? 'draft' : 'published',
    sortOrder: Number(row.sort_order ?? 0),
    seoTitle: optStr(row.seo_title),
    seoDescription: optStr(row.seo_description),
    seoKeywords: optStr(row.seo_keywords),
    directAnswer: optStr(row.direct_answer),
    entityNames: optStr(row.entity_names),
    canonicalUrl: optStr(row.canonical_url),
    robotsIndex: row.robots_index !== false,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

export function mapCaseStudyRow(row: Record<string, unknown>): CaseStudyCmsRecord {
  const jsonLd = String(row.json_ld_type ?? 'CreativeWork');
  const validJsonLd: CaseStudyCmsRecord['jsonLdType'] =
    jsonLd === 'SoftwareApplication' || jsonLd === 'Article' ? jsonLd : 'CreativeWork';
  const cat = String(row.category ?? 'web');
  const validCat: CaseStudyCmsRecord['category'] =
    cat === 'software' || cat === 'growth' ? cat : 'web';

  return {
    slug: String(row.slug ?? ''),
    code: String(row.code ?? 'CS'),
    title: String(row.title ?? ''),
    shortTitle: String(row.short_title ?? row.title ?? ''),
    client: String(row.client ?? ''),
    category: validCat,
    categoryLabel: String(row.category_label ?? 'Case Study'),
    period: optStr(row.period),
    role: optStr(row.role),
    liveUrl: optStr(row.live_url),
    statusLabel: optStr(row.status_label),
    publishStatus: row.publish_status === 'draft' ? 'draft' : 'published',
    summary: String(row.summary ?? ''),
    challenge: optStr(row.challenge),
    approach: toStringArray(row.approach),
    deliverables: toStringArray(row.deliverables),
    stack: toStringArray(row.stack),
    outcomes: toStringArray(row.outcomes),
    metrics: toMetricsArray(row.metrics),
    imageUrl: optStr(row.image_url),
    imageAlt: optStr(row.image_alt),
    featured: Boolean(row.featured),
    seoTitle: optStr(row.seo_title),
    seoDescription: optStr(row.seo_description),
    seoKeywords: optStr(row.seo_keywords),
    directAnswer: optStr(row.direct_answer),
    entityNames: optStr(row.entity_names),
    canonicalUrl: optStr(row.canonical_url),
    jsonLdType: validJsonLd,
    faqText: optStr(row.faq_text),
    robotsIndex: row.robots_index !== false,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

export function mapBlogRow(row: Record<string, unknown>): BlogCmsRecord {
  const jsonLd = String(row.json_ld_type ?? 'BlogPosting');
  const validJsonLd: BlogCmsRecord['jsonLdType'] =
    jsonLd === 'Article' || jsonLd === 'TechArticle' || jsonLd === 'NewsArticle'
      ? jsonLd
      : 'BlogPosting';
  const cat = String(row.category ?? 'seo-ai');
  const validCat: BlogCmsRecord['category'] =
    cat === 'engineering' || cat === 'growth' || cat === 'newsroom' ? cat : 'seo-ai';

  return {
    slug: String(row.slug ?? ''),
    code: String(row.code ?? 'BLG'),
    title: String(row.title ?? ''),
    category: validCat,
    categoryLabel: String(row.category_label ?? 'Article'),
    publishedDate: optStr(row.published_date),
    readTime: optStr(row.read_time),
    publishStatus: row.publish_status === 'draft' ? 'draft' : 'published',
    excerpt: String(row.excerpt ?? ''),
    imageUrl: optStr(row.image_url),
    imageAlt: optStr(row.image_alt),
    keyTakeaways: toStringArray(row.key_takeaways),
    sectionsText: optStr(row.sections_text),
    featured: Boolean(row.featured),
    seoTitle: optStr(row.seo_title),
    seoDescription: optStr(row.seo_description),
    seoKeywords: optStr(row.seo_keywords),
    directAnswer: optStr(row.direct_answer),
    entityNames: optStr(row.entity_names),
    canonicalUrl: optStr(row.canonical_url),
    jsonLdType: validJsonLd,
    faqText: optStr(row.faq_text),
    robotsIndex: row.robots_index !== false,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

export function mapPageSeoRow(row: Record<string, unknown>): PageSeoRecord {
  const key = String(row.page_key ?? '');
  const def = PAGE_SEO_DEFAULTS.find((p) => p.pageKey === key);
  const rawFreq = String(row.change_freq ?? def?.changeFreq ?? 'weekly');
  const changeFreq: ChangeFreq = ['daily', 'weekly', 'monthly', 'yearly'].includes(rawFreq)
    ? (rawFreq as ChangeFreq)
    : 'weekly';

  return {
    pageKey: key,
    path: String(row.path ?? def?.path ?? '/'),
    label: String(row.label ?? def?.label ?? key),
    title: optStr(row.title) ?? def?.title,
    description: optStr(row.description) ?? def?.description,
    keywords: optStr(row.keywords) ?? def?.keywords,
    ogTitle: optStr(row.og_title) ?? def?.ogTitle,
    ogDescription: optStr(row.og_description) ?? def?.ogDescription,
    ogImage: optStr(row.og_image) ?? def?.ogImage,
    canonicalUrl: optStr(row.canonical_url) ?? def?.canonicalUrl,
    robotsIndex: typeof row.robots_index === 'boolean' ? row.robots_index : (def?.robotsIndex ?? true),
    robotsFollow: typeof row.robots_follow === 'boolean' ? row.robots_follow : (def?.robotsFollow ?? true),
    priority: optStr(row.priority) || def?.priority || '0.8',
    changeFreq,
    directAnswer: optStr(row.direct_answer) ?? def?.directAnswer,
    entitySummary: optStr(row.entity_summary) ?? def?.entitySummary,
    aiKeywords: optStr(row.ai_keywords) ?? def?.aiKeywords,
    jsonLdType: optStr(row.json_ld_type) ?? def?.jsonLdType,
    faqText: optStr(row.faq_text) ?? def?.faqText,
    updatedAt: toIso(row.updated_at),
  };
}

export function mapSiteSettingsRow(
  row: Record<string, unknown> | undefined,
  fallbackSiteUrl: string,
): SiteSettingsRecord {
  if (!row) {
    return {
      ...SITE_SETTINGS_DEFAULT,
      siteUrl: fallbackSiteUrl || SITE_SETTINGS_DEFAULT.siteUrl,
    };
  }
  return {
    ...SITE_SETTINGS_DEFAULT,
    siteUrl: optStr(row.site_url) || fallbackSiteUrl || SITE_SETTINGS_DEFAULT.siteUrl,
    siteName: optStr(row.site_name) || SITE_SETTINGS_DEFAULT.siteName,
    ownerName: optStr(row.owner_name) || SITE_SETTINGS_DEFAULT.ownerName,
    defaultOgImage: typeof row.default_og_image === 'string' ? row.default_og_image : '',
    googleSiteVerification: typeof row.google_site_verification === 'string' ? row.google_site_verification : '',
    bingSiteVerification: typeof row.bing_site_verification === 'string' ? row.bing_site_verification : '',
    yandexSiteVerification: typeof row.yandex_site_verification === 'string' ? row.yandex_site_verification : '',
    ga4MeasurementId: typeof row.ga4_measurement_id === 'string' ? row.ga4_measurement_id : '',
    gtmContainerId: typeof row.gtm_container_id === 'string' ? row.gtm_container_id : '',
    clarityProjectId: typeof row.clarity_project_id === 'string' ? row.clarity_project_id : '',
    indexNowKey: typeof row.index_now_key === 'string' ? row.index_now_key : '',
    allowAiCrawlers:
      typeof row.allow_ai_crawlers === 'boolean'
        ? row.allow_ai_crawlers
        : SITE_SETTINGS_DEFAULT.allowAiCrawlers,
    robotsExtra: typeof row.robots_extra === 'string' ? row.robots_extra : '',
    llmsSummary: optStr(row.llms_summary) || SITE_SETTINGS_DEFAULT.llmsSummary,
    organizationSchemaName:
      optStr(row.organization_schema_name) || SITE_SETTINGS_DEFAULT.organizationSchemaName,
    updatedAt: toIso(row.updated_at),
  };
}

export function mapLiveEditRow(row: Record<string, unknown>): LiveEditRecord {
  return {
    key: String(row.key ?? ''),
    page: String(row.page ?? 'global'),
    label: String(row.label ?? row.key ?? ''),
    value: String(row.value ?? ''),
    updatedBy: optStr(row.updated_by),
    updatedAt: toIso(row.updated_at),
  };
}

export function mapIndexingLogRow(row: Record<string, unknown>): IndexingLogRecord {
  const rawAction = String(row.action ?? 'sitemap_refresh');
  const action: IndexingLogRecord['action'] =
    rawAction === 'indexnow_ping' || rawAction === 'manual_console_check'
      ? rawAction
      : 'sitemap_refresh';
  const rawStatus = String(row.status ?? 'ok');
  const status: IndexingLogRecord['status'] =
    rawStatus === 'warning' || rawStatus === 'error' ? rawStatus : 'ok';

  return {
    id: String(row.id ?? ''),
    action,
    urlCount: Number(row.url_count ?? 0),
    target: String(row.target ?? ''),
    status,
    detail: String(row.detail ?? ''),
    createdBy: String(row.created_by ?? 'admin'),
    createdAt: toIso(row.created_at),
  };
}
