import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Request, type Response, type NextFunction, type Express } from 'express';
import {
  ADMIN_EMAIL,
  ADMIN_ROUTE_PATH,
  buildLlmsTxt,
  buildRobotsTxt,
  buildSitemapXml,
  extractSitemapUrls,
  isValidDocId,
  isValidIndexNowKey,
  normalizeSiteUrl,
  PAGE_SEO_DEFAULTS,
  SITE_SETTINGS_DEFAULT,
  type PageSeoRecord,
  type SiteSettingsRecord,
} from './src/lib/seo-engine';

interface FirebaseConfigFile {
  projectId: string;
  apiKey: string;
  firestoreDatabaseId: string;
}

function loadFirebaseConfig(): FirebaseConfigFile {
  const fromEnv: Partial<FirebaseConfigFile> = {
    projectId: (process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || '').trim() || undefined,
    apiKey: (process.env.FIREBASE_API_KEY || process.env.VITE_FIREBASE_API_KEY || '').trim() || undefined,
    firestoreDatabaseId:
      (process.env.FIREBASE_DATABASE_ID || process.env.VITE_FIREBASE_DATABASE_ID || '').trim() || undefined,
  };

  let fileCfg: Partial<FirebaseConfigFile> = {};
  const candidates = [
    path.resolve(process.cwd(), 'firebase-applet-config.json'),
    path.resolve(process.cwd(), '../firebase-applet-config.json'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      fileCfg = JSON.parse(fs.readFileSync(candidate, 'utf-8')) as FirebaseConfigFile;
      break;
    }
  }

  const projectId = fromEnv.projectId || fileCfg.projectId || '';
  const apiKey = fromEnv.apiKey || fileCfg.apiKey || '';
  const firestoreDatabaseId = fromEnv.firestoreDatabaseId || fileCfg.firestoreDatabaseId || '(default)';
  return { projectId, apiKey, firestoreDatabaseId };
}

const firebaseConfig = loadFirebaseConfig();

const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
  firebaseConfig.projectId,
)}/databases/${encodeURIComponent(firebaseConfig.firestoreDatabaseId)}/documents`;

const BUNDLED_CASE_STUDY_SLUGS = [
  'dmk-mart-erp',
  'de-cpm',
  'b2b-dmk-mart',
  'the-rajbari-bawali',
  'carmaxx-studio',
  'kartiki-resinart-studio',
  'rkm-foundation',
  'polymint-prca-2026',
  'data-hat-ai-geo',
];

const BUNDLED_BLOG_SLUGS = [
  'geo-gso-aio-vs-traditional-seo',
  'migrating-26142-rows-postgres-to-mysql',
  'six-stage-material-to-money-construction-workflow',
  'ai-calling-and-whatsapp-lead-workflows',
  'newsroom-may-dec-2026-build-log',
];

const ADMIN_COOKIE_NAME = 'im_ops_session';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32);

const ALLOWED_IMAGE_MIME = new Map<string, string>([
  ['image/jpeg', 'jpg'],
  ['image/jpg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['image/gif', 'gif'],
  ['image/avif', 'avif'],
]);
const ALLOWED_UPLOAD_FOLDERS = new Set(['portfolio', 'case-studies', 'blogs', 'seo-og']);
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

// Optional first-run fallback credential hash held strictly in server memory when
// ADMIN_PANEL_PASSWORD env secret is not yet configured. A configured env secret
// always overrides this fallback. On Vercel serverless, set ADMIN_PANEL_PASSWORD
// in Project Settings > Environment Variables for persistence across cold starts.
let claimedPasswordHash: { salt: Buffer; hash: Buffer } | null = null;

function getSessionSecret(): Buffer {
  const configured = (process.env.ADMIN_SESSION_SECRET || '').trim();
  if (configured.length >= 16) {
    return crypto.createHash('sha256').update(`im-ops-sess:${configured}`).digest();
  }
  const envPass = (process.env.ADMIN_PANEL_PASSWORD || '').trim();
  if (envPass.length > 0) {
    return crypto.createHash('sha256').update(`im-ops-derived:${envPass}`).digest();
  }
  return EPHEMERAL_SESSION_SECRET;
}

function getCloudinaryConfig(): { cloudName: string; apiKey: string; apiSecret: string } | null {
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();
  if (!cloudName || !apiKey || !apiSecret) return null;
  return { cloudName, apiKey, apiSecret };
}

function isEnvPasswordConfigured(): boolean {
  return (process.env.ADMIN_PANEL_PASSWORD || '').trim().length > 0;
}

function hashPassword(password: string, salt = crypto.randomBytes(16)): { salt: Buffer; hash: Buffer } {
  const hash = crypto.scryptSync(password, salt, 64);
  return { salt, hash };
}

function verifyPasswordTimingSafe(candidate: string): boolean {
  const envPassword = (process.env.ADMIN_PANEL_PASSWORD || '').trim();
  if (envPassword.length > 0) {
    const a = crypto.createHash('sha256').update(candidate).digest();
    const b = crypto.createHash('sha256').update(envPassword).digest();
    return crypto.timingSafeEqual(a, b);
  }
  if (!claimedPasswordHash) return false;
  const derived = crypto.scryptSync(candidate, claimedPasswordHash.salt, 64);
  return crypto.timingSafeEqual(derived, claimedPasswordHash.hash);
}

function createSessionToken(): string {
  const exp = Date.now() + SESSION_TTL_MS;
  const nonce = crypto.randomBytes(16).toString('hex');
  const payload = Buffer.from(JSON.stringify({ exp, nonce, role: 'ops' })).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string | undefined): boolean {
  if (!token || !token.includes('.') || token.length > 512) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      exp?: number;
      role?: string;
    };
    if (parsed.role !== 'ops') return false;
    if (typeof parsed.exp !== 'number' || parsed.exp <= Date.now()) return false;
    return true;
  } catch {
    return false;
  }
}

function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};
  const cookies: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      cookies[key] = decodeURIComponent(val);
    } catch {
      cookies[key] = val;
    }
  }
  return cookies;
}

function isHttpsRequest(req: Request): boolean {
  if (req.secure) return true;
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  return proto === 'https';
}

function setAdminSessionCookie(req: Request, res: Response, token: string): void {
  const maxAge = Math.floor(SESSION_TTL_MS / 1000);
  if (isHttpsRequest(req)) {
    res.setHeader(
      'Set-Cookie',
      `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=None; Partitioned`,
    );
  } else {
    res.setHeader(
      'Set-Cookie',
      `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax`,
    );
  }
}

function clearAdminSessionCookie(req: Request, res: Response): void {
  if (isHttpsRequest(req)) {
    res.setHeader(
      'Set-Cookie',
      `${ADMIN_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`,
    );
  } else {
    res.setHeader(
      'Set-Cookie',
      `${ADMIN_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`,
    );
  }
}

function verifySameOriginOrHeader(req: Request): boolean {
  const origin = req.headers.origin;
  if (origin && typeof origin === 'string') {
    const expectedHost = String(req.headers['x-forwarded-host'] || req.headers.host || '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    try {
      const parsedOrigin = new URL(origin);
      if (expectedHost && parsedOrigin.host.toLowerCase() === expectedHost) {
        return true;
      }
    } catch {
      return false;
    }
  }
  const xRequestedWith = req.headers['x-requested-with'];
  if (typeof xRequestedWith === 'string' && xRequestedWith.trim().length > 0) {
    return true;
  }
  return !origin;
}

function hasValidPasswordSession(req: Request): boolean {
  const cookies = parseCookies(req);
  if (verifySessionToken(cookies[ADMIN_COOKIE_NAME])) return true;
  const headerToken = req.headers['x-admin-session'];
  if (typeof headerToken === 'string' && verifySessionToken(headerToken.trim())) return true;
  return false;
}

interface SeoSnapshot {
  fetchedAt: number;
  settings: SiteSettingsRecord;
  pages: PageSeoRecord[];
  caseStudies: Array<{ slug: string; robotsIndex?: boolean; publishStatus?: 'published' | 'draft'; updatedAt?: string }>;
  blogPosts: Array<{ slug: string; robotsIndex?: boolean; publishStatus?: 'published' | 'draft'; updatedAt?: string }>;
  robotsTxt: string;
  sitemapXml: string;
  llmsTxt: string;
  urls: string[];
}

const CACHE_TTL_MS = 30_000;
let cachedSnapshot: SeoSnapshot | null = null;

type FirestoreValue = {
  stringValue?: string;
  booleanValue?: boolean;
  integerValue?: string;
  doubleValue?: number;
  timestampValue?: string;
};

interface FirestoreDoc {
  name: string;
  fields?: Record<string, FirestoreValue>;
  updateTime?: string;
}

function readStr(fields: Record<string, FirestoreValue> | undefined, key: string): string | undefined {
  const val = fields?.[key];
  if (!val) return undefined;
  return typeof val.stringValue === 'string' ? val.stringValue : undefined;
}

function readBool(fields: Record<string, FirestoreValue> | undefined, key: string, fallback: boolean): boolean {
  const val = fields?.[key];
  if (!val || typeof val.booleanValue !== 'boolean') return fallback;
  return val.booleanValue;
}

function readTime(fields: Record<string, FirestoreValue> | undefined, key: string, fallback?: string): string | undefined {
  const val = fields?.[key];
  if (val?.timestampValue) return val.timestampValue;
  return fallback;
}

function docIdFromName(name: string): string {
  const parts = name.split('/');
  return parts[parts.length - 1] || '';
}

async function fetchJsonSafe<T>(url: string, init?: RequestInit): Promise<T | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchPublishedCollection(collectionId: string): Promise<FirestoreDoc[]> {
  if (!firebaseConfig.projectId) return [];
  const data = await fetchJsonSafe<Array<{ document?: FirestoreDoc }>>(`${FIRESTORE_BASE}:runQuery`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId }],
        where: {
          fieldFilter: {
            field: { fieldPath: 'publishStatus' },
            op: 'EQUAL',
            value: { stringValue: 'published' },
          },
        },
        limit: 200,
      },
    }),
  });
  if (!Array.isArray(data)) return [];
  return data.map((row) => row.document).filter((d): d is FirestoreDoc => Boolean(d));
}

async function loadSeoSnapshot(forceRefresh = false): Promise<SeoSnapshot> {
  if (!forceRefresh && cachedSnapshot && Date.now() - cachedSnapshot.fetchedAt < CACHE_TTL_MS) {
    return cachedSnapshot;
  }

  const [settingsDoc, pageListResp, caseDocs, blogDocs] = await Promise.all([
    firebaseConfig.projectId
      ? fetchJsonSafe<FirestoreDoc>(`${FIRESTORE_BASE}/siteSettings/global`)
      : Promise.resolve(null),
    firebaseConfig.projectId
      ? fetchJsonSafe<{ documents?: FirestoreDoc[] }>(`${FIRESTORE_BASE}/pageSeo?pageSize=50`)
      : Promise.resolve(null),
    fetchPublishedCollection('caseStudies'),
    fetchPublishedCollection('blogPosts'),
  ]);

  const sf = settingsDoc?.fields;
  const fallbackSiteUrl = (process.env.APP_URL || '').trim() || SITE_SETTINGS_DEFAULT.siteUrl;
  const settings: SiteSettingsRecord = {
    ...SITE_SETTINGS_DEFAULT,
    siteUrl: readStr(sf, 'siteUrl') || fallbackSiteUrl,
    siteName: readStr(sf, 'siteName') || SITE_SETTINGS_DEFAULT.siteName,
    ownerName: readStr(sf, 'ownerName') || SITE_SETTINGS_DEFAULT.ownerName,
    defaultOgImage: readStr(sf, 'defaultOgImage') || '',
    googleSiteVerification: readStr(sf, 'googleSiteVerification') || '',
    bingSiteVerification: readStr(sf, 'bingSiteVerification') || '',
    yandexSiteVerification: readStr(sf, 'yandexSiteVerification') || '',
    ga4MeasurementId: readStr(sf, 'ga4MeasurementId') || '',
    gtmContainerId: readStr(sf, 'gtmContainerId') || '',
    clarityProjectId: readStr(sf, 'clarityProjectId') || '',
    indexNowKey: readStr(sf, 'indexNowKey') || '',
    allowAiCrawlers: readBool(sf, 'allowAiCrawlers', SITE_SETTINGS_DEFAULT.allowAiCrawlers),
    robotsExtra: readStr(sf, 'robotsExtra') || '',
    llmsSummary: readStr(sf, 'llmsSummary') || SITE_SETTINGS_DEFAULT.llmsSummary,
    organizationSchemaName:
      readStr(sf, 'organizationSchemaName') || SITE_SETTINGS_DEFAULT.organizationSchemaName,
    updatedAt: readTime(sf, 'updatedAt', settingsDoc?.updateTime),
  };

  const pageMap = new Map<string, PageSeoRecord>();
  for (const def of PAGE_SEO_DEFAULTS) {
    pageMap.set(def.pageKey, { ...def });
  }
  for (const doc of pageListResp?.documents || []) {
    const id = docIdFromName(doc.name);
    if (!isValidDocId(id)) continue;
    const f = doc.fields;
    const existing = pageMap.get(id);
    const changeFreqRaw = readStr(f, 'changeFreq') || existing?.changeFreq || 'weekly';
    const changeFreq = ['daily', 'weekly', 'monthly', 'yearly'].includes(changeFreqRaw)
      ? (changeFreqRaw as PageSeoRecord['changeFreq'])
      : 'weekly';
    pageMap.set(id, {
      pageKey: id,
      path: readStr(f, 'path') || existing?.path || '/',
      label: readStr(f, 'label') || existing?.label || id,
      title: readStr(f, 'title') ?? existing?.title,
      description: readStr(f, 'description') ?? existing?.description,
      keywords: readStr(f, 'keywords') ?? existing?.keywords,
      ogTitle: readStr(f, 'ogTitle') ?? existing?.ogTitle,
      ogDescription: readStr(f, 'ogDescription') ?? existing?.ogDescription,
      ogImage: readStr(f, 'ogImage') ?? existing?.ogImage,
      canonicalUrl: readStr(f, 'canonicalUrl') ?? existing?.canonicalUrl,
      robotsIndex: readBool(f, 'robotsIndex', existing?.robotsIndex ?? true),
      robotsFollow: readBool(f, 'robotsFollow', existing?.robotsFollow ?? true),
      priority: readStr(f, 'priority') || existing?.priority || '0.8',
      changeFreq,
      directAnswer: readStr(f, 'directAnswer') ?? existing?.directAnswer,
      entitySummary: readStr(f, 'entitySummary') ?? existing?.entitySummary,
      aiKeywords: readStr(f, 'aiKeywords') ?? existing?.aiKeywords,
      jsonLdType: readStr(f, 'jsonLdType') ?? existing?.jsonLdType,
      faqText: readStr(f, 'faqText') ?? existing?.faqText,
      updatedAt: readTime(f, 'updatedAt', doc.updateTime),
    });
  }
  const pages = Array.from(pageMap.values());

  const caseMap = new Map<string, SeoSnapshot['caseStudies'][number]>();
  for (const slug of BUNDLED_CASE_STUDY_SLUGS) {
    caseMap.set(slug, { slug, robotsIndex: true, publishStatus: 'published' });
  }
  for (const doc of caseDocs) {
    const slug = docIdFromName(doc.name);
    if (!isValidDocId(slug)) continue;
    caseMap.set(slug, {
      slug,
      robotsIndex: readBool(doc.fields, 'robotsIndex', true),
      publishStatus: 'published',
      updatedAt: readTime(doc.fields, 'updatedAt', doc.updateTime),
    });
  }
  const caseStudies = Array.from(caseMap.values());

  const blogMap = new Map<string, SeoSnapshot['blogPosts'][number]>();
  for (const slug of BUNDLED_BLOG_SLUGS) {
    blogMap.set(slug, { slug, robotsIndex: true, publishStatus: 'published' });
  }
  for (const doc of blogDocs) {
    const slug = docIdFromName(doc.name);
    if (!isValidDocId(slug)) continue;
    blogMap.set(slug, {
      slug,
      robotsIndex: readBool(doc.fields, 'robotsIndex', true),
      publishStatus: 'published',
      updatedAt: readTime(doc.fields, 'updatedAt', doc.updateTime),
    });
  }
  const blogPosts = Array.from(blogMap.values());

  const input = { settings, pages, caseStudies, blogPosts };
  const snapshot: SeoSnapshot = {
    fetchedAt: Date.now(),
    settings,
    pages,
    caseStudies,
    blogPosts,
    robotsTxt: buildRobotsTxt(settings),
    sitemapXml: buildSitemapXml(input),
    llmsTxt: buildLlmsTxt(input),
    urls: extractSitemapUrls(input),
  };

  cachedSnapshot = snapshot;
  return snapshot;
}

const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(req: Request, scope: string, maxPerMinute: number): boolean {
  const ip = (req.ip || req.socket.remoteAddress || 'unknown').slice(0, 64);
  const key = `${scope}:${ip}`;
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (bucket.count >= maxPerMinute) return false;
  bucket.count += 1;
  return true;
}

async function verifyAdminRequest(req: Request): Promise<{ uid: string; email: string } | null> {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const idToken = header.slice('Bearer '.length).trim();
  if (!idToken || idToken.length > 4096) return null;
  if (!firebaseConfig.apiKey) return null;

  const data = await fetchJsonSafe<{
    users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
  }>(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseConfig.apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken }),
  });

  const user = data?.users?.[0];
  if (!user?.localId || !user.email || !user.emailVerified) return null;
  if (user.email.trim().toLowerCase() !== ADMIN_EMAIL) return null;
  return { uid: user.localId, email: user.email };
}

function isPrivateAdminPath(reqPath: string): boolean {
  const lower = reqPath.toLowerCase();
  return (
    lower === ADMIN_ROUTE_PATH ||
    lower.startsWith(`${ADMIN_ROUTE_PATH}/`) ||
    lower === '/admin' ||
    lower.startsWith('/admin/') ||
    lower === '/admin-panel' ||
    lower.startsWith('/admin-panel/')
  );
}

export function createApiApp(): Express {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (isPrivateAdminPath(req.path)) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet');
      res.setHeader('Cache-Control', 'no-store, private');
    }
    next();
  });

  app.use('/api/media/upload', express.json({ limit: '16mb' }));
  app.use(express.json({ limit: '256kb' }));

  app.get('/robots.txt', async (_req: Request, res: Response) => {
    const snap = await loadSeoSnapshot();
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=60');
    res.send(snap.robotsTxt);
  });

  app.get('/sitemap.xml', async (_req: Request, res: Response) => {
    const snap = await loadSeoSnapshot();
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=60');
    res.send(snap.sitemapXml);
  });

  app.get('/llms.txt', async (_req: Request, res: Response) => {
    const snap = await loadSeoSnapshot();
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=60');
    res.send(snap.llmsTxt);
  });

  app.get('/api/seo/status', async (_req: Request, res: Response) => {
    const snap = await loadSeoSnapshot();
    res.json({
      ok: true,
      urlCount: snap.urls.length,
      allowAiCrawlers: snap.settings.allowAiCrawlers,
      indexNowConfigured: isValidIndexNowKey(snap.settings.indexNowKey),
      siteUrl: normalizeSiteUrl(snap.settings.siteUrl),
      cacheAgeSec: Math.round((Date.now() - snap.fetchedAt) / 1000),
      lastUpdated: new Date(snap.fetchedAt).toISOString(),
    });
  });

  app.get('/api/admin/session', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store, private');
    const envConfigured = isEnvPasswordConfigured();
    const needsSetup = !envConfigured && claimedPasswordHash === null;
    const cloudinaryConfigured = getCloudinaryConfig() !== null;
    const authenticated = hasValidPasswordSession(req);
    res.json({
      authenticated,
      passwordSource: envConfigured ? 'env' : claimedPasswordHash ? 'session-setup' : 'unset',
      needsSetup,
      cloudinaryConfigured,
    });
  });

  app.post('/api/admin/setup', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store, private');
    if (!verifySameOriginOrHeader(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    if (!checkRateLimit(req, 'admin-setup', 8)) {
      res.status(429).json({ error: 'Too many setup attempts. Try again in a minute.' });
      return;
    }
    if (isEnvPasswordConfigured()) {
      res.status(409).json({ error: 'Admin password is already managed by server environment secrets.' });
      return;
    }
    if (claimedPasswordHash !== null) {
      res.status(409).json({ error: 'First-run password has already been claimed. Sign in instead.' });
      return;
    }
    const rawPassword = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (rawPassword.length < 10 || rawPassword.length > 128) {
      res.status(400).json({ error: 'Choose a password between 10 and 128 characters.' });
      return;
    }
    claimedPasswordHash = hashPassword(rawPassword);
    const token = createSessionToken();
    setAdminSessionCookie(req, res, token);
    res.json({
      authenticated: true,
      sessionToken: token,
      passwordSource: 'session-setup',
      message: 'Preview password claimed. Set ADMIN_PANEL_PASSWORD in environment variables for permanent deployments.',
    });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store, private');
    if (!verifySameOriginOrHeader(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    if (!checkRateLimit(req, 'admin-login', 10)) {
      res.status(429).json({ error: 'Too many sign-in attempts. Wait one minute before retrying.' });
      return;
    }
    const envConfigured = isEnvPasswordConfigured();
    if (!envConfigured && claimedPasswordHash === null) {
      res.status(503).json({
        error: 'ADMIN_PANEL_PASSWORD is not configured yet. Set ADMIN_PANEL_PASSWORD in environment variables.',
        needsSetup: true,
      });
      return;
    }
    const candidate = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!candidate || candidate.length > 256 || !verifyPasswordTimingSafe(candidate)) {
      res.status(401).json({ error: 'Incorrect password.' });
      return;
    }
    const token = createSessionToken();
    setAdminSessionCookie(req, res, token);
    res.json({
      authenticated: true,
      sessionToken: token,
      passwordSource: envConfigured ? 'env' : 'session-setup',
    });
  });

  app.post('/api/admin/logout', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store, private');
    clearAdminSessionCookie(req, res);
    res.json({ authenticated: false });
  });

  app.post('/api/media/upload', async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store, private');
    if (!verifySameOriginOrHeader(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    if (!checkRateLimit(req, 'media-upload', 25)) {
      res.status(429).json({ error: 'Upload rate limit reached. Try again in a minute.' });
      return;
    }
    if (!hasValidPasswordSession(req)) {
      res.status(401).json({ error: 'Unlock the admin console with your password first.' });
      return;
    }
    const admin = await verifyAdminRequest(req);
    if (!admin) {
      res.status(403).json({ error: 'Verified administrator Google sign-in required to upload media.' });
      return;
    }

    const cloudinary = getCloudinaryConfig();
    if (!cloudinary) {
      res.status(503).json({
        error:
          'Cloudinary credentials are missing on the server. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in Environment Variables.',
      });
      return;
    }

    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl.trim() : '';
    const requestedFolder = typeof req.body?.folder === 'string' ? req.body.folder.trim() : 'portfolio';
    const rawFileName = typeof req.body?.fileName === 'string' ? req.body.fileName.trim() : 'asset';

    if (!ALLOWED_UPLOAD_FOLDERS.has(requestedFolder)) {
      res.status(400).json({ error: 'Invalid upload folder.' });
      return;
    }

    const match = /^data:(image\/[a-zA-Z0-9+.-]+);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Provide a valid base64-encoded image file.' });
      return;
    }
    const mimeType = match[1].toLowerCase();
    const base64Payload = match[2];
    if (!ALLOWED_IMAGE_MIME.has(mimeType)) {
      res.status(400).json({ error: 'Only JPEG, PNG, WebP, GIF, and AVIF images are allowed.' });
      return;
    }
    const decodedBytes = Math.floor((base64Payload.length * 3) / 4);
    if (decodedBytes <= 0 || decodedBytes > MAX_UPLOAD_BYTES) {
      res.status(400).json({ error: 'Image must be smaller than 10 MB.' });
      return;
    }

    const baseName =
      rawFileName
        .replace(/\.[^.]+$/, '')
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 48) || 'asset';
    const publicId = `${baseName}-${Date.now().toString(36)}`;
    const folder = `domain-expansion/${requestedFolder}`;
    const timestamp = Math.floor(Date.now() / 1000).toString();

    const signString = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}${cloudinary.apiSecret}`;
    const signature = crypto.createHash('sha1').update(signString).digest('hex');

    const form = new FormData();
    form.append('file', dataUrl);
    form.append('api_key', cloudinary.apiKey);
    form.append('timestamp', timestamp);
    form.append('folder', folder);
    form.append('public_id', publicId);
    form.append('signature', signature);

    try {
      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudinary.cloudName)}/image/upload`,
        {
          method: 'POST',
          body: form,
        },
      );
      const result = (await uploadRes.json().catch(() => ({}))) as {
        secure_url?: string;
        public_id?: string;
        width?: number;
        height?: number;
        bytes?: number;
        format?: string;
        error?: { message?: string };
      };
      if (!uploadRes.ok || !result.secure_url) {
        res.status(502).json({
          error: result.error?.message || `Cloudinary upload failed (HTTP ${uploadRes.status}).`,
        });
        return;
      }
      res.json({
        ok: true,
        url: result.secure_url,
        publicId: result.public_id || `${folder}/${publicId}`,
        width: result.width,
        height: result.height,
        bytes: result.bytes,
        format: result.format,
      });
    } catch {
      res.status(502).json({ error: 'Could not reach Cloudinary upload API from the server.' });
    }
  });

  app.get(/^\/([a-zA-Z0-9\-]{8,128})\.txt$/, async (req: Request, res: Response, next: NextFunction) => {
    const candidate = req.params[0];
    const snap = await loadSeoSnapshot();
    const configuredKey = snap.settings.indexNowKey?.trim();
    if (configuredKey && isValidIndexNowKey(configuredKey) && candidate === configuredKey) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.send(configuredKey);
      return;
    }
    next();
  });

  app.post('/api/seo/refresh', async (req: Request, res: Response) => {
    if (!checkRateLimit(req, 'seo-refresh', 30)) {
      res.status(429).json({ error: 'Too many refresh requests. Try again in a minute.' });
      return;
    }
    if (!verifySameOriginOrHeader(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    const admin = await verifyAdminRequest(req);
    if (!admin) {
      res.status(403).json({ error: 'Admin authentication required.' });
      return;
    }
    const snap = await loadSeoSnapshot(true);
    res.json({
      ok: true,
      urlCount: snap.urls.length,
      lastUpdated: new Date(snap.fetchedAt).toISOString(),
      message: `Rebuilt sitemap.xml (${snap.urls.length} URLs), robots.txt, and llms.txt.`,
    });
  });

  app.post('/api/seo/indexnow', async (req: Request, res: Response) => {
    if (!checkRateLimit(req, 'seo-indexnow', 15)) {
      res.status(429).json({ error: 'Too many IndexNow requests. Try again in a minute.' });
      return;
    }
    if (!verifySameOriginOrHeader(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    const admin = await verifyAdminRequest(req);
    if (!admin) {
      res.status(403).json({ error: 'Admin authentication required.' });
      return;
    }
    const snap = await loadSeoSnapshot(true);
    const key = snap.settings.indexNowKey?.trim() || '';
    if (!isValidIndexNowKey(key)) {
      res.status(400).json({
        error: 'Configure a valid IndexNow key (8 to 128 letters, numbers, or hyphens) in Site Visibility Settings first.',
      });
      return;
    }

    const siteOrigin = normalizeSiteUrl(snap.settings.siteUrl);
    const parsedOrigin = new URL(siteOrigin);
    const requestedUrls: unknown = req.body?.urls;
    const rawList = Array.isArray(requestedUrls) && requestedUrls.length > 0 ? requestedUrls : snap.urls;

    const cleanUrls: string[] = [];
    for (const item of rawList.slice(0, 100)) {
      if (typeof item !== 'string') continue;
      try {
        const parsed = new URL(item.trim());
        if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') continue;
        if (parsed.host !== parsedOrigin.host) continue;
        if (!cleanUrls.includes(parsed.toString())) {
          cleanUrls.push(parsed.toString());
        }
      } catch {
        // Ignore malformed URL entries
      }
    }

    if (cleanUrls.length === 0) {
      res.status(400).json({ error: 'No valid same-origin URLs found to submit.' });
      return;
    }

    try {
      const pingRes = await fetch('https://api.indexnow.org/indexnow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({
          host: parsedOrigin.host,
          key,
          keyLocation: `${siteOrigin}/${key}.txt`,
          urlList: cleanUrls,
        }),
      });
      res.json({
        ok: pingRes.status === 200 || pingRes.status === 202,
        status: pingRes.status,
        submitted: cleanUrls.length,
        message:
          pingRes.status === 200 || pingRes.status === 202
            ? `IndexNow accepted ${cleanUrls.length} URLs (HTTP ${pingRes.status}).`
            : `IndexNow responded with HTTP ${pingRes.status}. Ensure your domain matches the live site URL and key file is reachable.`,
      });
    } catch {
      res.status(502).json({ error: 'Could not reach api.indexnow.org from the server.' });
    }
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  return app;
}
