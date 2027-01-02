import 'dotenv/config';
import crypto from 'node:crypto';
import express, { type Request, type Response, type NextFunction, type Express } from 'express';
import {
  ADMIN_ROUTE_PATH,
  buildLlmsTxt,
  buildRobotsTxt,
  buildSitemapXml,
  extractSitemapUrls,
  isValidClarityId,
  isValidDocId,
  isValidGa4Id,
  isValidGtmId,
  isValidIndexNowKey,
  normalizeSiteUrl,
  PAGE_SEO_DEFAULTS,
  SITE_SETTINGS_DEFAULT,
  slugifyId,
  type PageSeoRecord,
  type SiteSettingsRecord,
} from './src/lib/seo-engine';
import {
  ensureSchema,
  getSql,
  isDatabaseConfigured,
  mapBlogRow,
  mapCaseStudyRow,
  mapIndexingLogRow,
  mapLeadRow,
  mapLiveEditRow,
  mapPageSeoRow,
  mapPortfolioRow,
  mapSiteSettingsRow,
} from './src/lib/neon-db';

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
const ALLOWED_UPLOAD_FOLDERS = new Set([
  'portfolio',
  'case-studies',
  'blogs',
  'seo-og',
  'projects',
  'de-cpm',
  'profile',
]);
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

const LEAD_STATUSES = new Set(['new', 'contacted', 'qualified', 'proposal', 'won', 'lost', 'archived']);
const LEAD_PRIORITIES = new Set(['low', 'medium', 'high']);
const PORTFOLIO_CATEGORIES = new Set(['erp-saas', 'commerce-brand', 'institutional']);
const CASE_CATEGORIES = new Set(['software', 'web', 'growth']);
const CASE_JSON_LD_TYPES = new Set(['CreativeWork', 'SoftwareApplication', 'Article']);
const BLOG_CATEGORIES = new Set(['seo-ai', 'engineering', 'growth', 'newsroom']);
const BLOG_JSON_LD_TYPES = new Set(['BlogPosting', 'Article', 'TechArticle', 'NewsArticle']);
const CHANGE_FREQS = new Set(['daily', 'weekly', 'monthly', 'yearly']);
const PUBLISH_STATUSES = new Set(['published', 'draft']);
const INDEXING_ACTIONS = new Set(['sitemap_refresh', 'indexnow_ping', 'manual_console_check']);
const INDEXING_STATUSES = new Set(['ok', 'warning', 'error']);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Optional first-run fallback credential hash held strictly in server memory when
// ADMIN_PANEL_PASSWORD env secret is not yet configured. A configured env secret
// always overrides this fallback. On Vercel serverless, set ADMIN_PANEL_PASSWORD
// in Project Settings > Environment Variables for persistence across cold starts.
let claimedPasswordHash: { salt: Buffer; hash: Buffer } | null = null;

function clamp(val: unknown, max: number): string {
  return typeof val === 'string' ? val.trim().slice(0, max) : '';
}

function cleanOptional(val: unknown, max: number): string | null {
  const c = clamp(val, max);
  return c.length > 0 ? c : null;
}

function cleanStringArray(val: unknown, maxItems: number, maxLen = 240): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => clamp(item, maxLen))
    .filter((item) => item.length > 0)
    .slice(0, maxItems);
}

function cleanMetrics(val: unknown): Array<{ label: string; value: string; note?: string }> {
  if (!Array.isArray(val)) return [];
  return val
    .filter((m): m is Record<string, unknown> => Boolean(m) && typeof m === 'object')
    .map((m) => ({
      label: clamp(m.label, 60),
      value: clamp(m.value, 40),
      note: clamp(m.note, 120) || undefined,
    }))
    .filter((m) => m.label.length > 0 && m.value.length > 0)
    .slice(0, 8);
}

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

function getCloudinaryConfig(): {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
  rootFolder: string;
} | null {
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();
  if (!cloudName || !apiKey || !apiSecret) return null;
  const rootFolder =
    (process.env.CLOUDINARY_FOLDER || 'domain-expansion')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9/_-]+/g, '-')
      .replace(/^\/+|\/+$/g, '') || 'domain-expansion';
  return { cloudName, apiKey, apiSecret, rootFolder };
}

function hasValidImageMagicBytes(buf: Buffer, mimeType: string): boolean {
  if (buf.length < 12) return false;
  if (mimeType === 'image/jpeg' || mimeType === 'image/jpg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a
    );
  }
  if (mimeType === 'image/gif') {
    const header = buf.subarray(0, 6).toString('ascii');
    return header === 'GIF87a' || header === 'GIF89a';
  }
  if (mimeType === 'image/webp') {
    return (
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  if (mimeType === 'image/avif') {
    const ftyp = buf.subarray(4, 8).toString('ascii');
    const brand = buf.subarray(8, 12).toString('ascii');
    return ftyp === 'ftyp' && (brand === 'avif' || brand === 'avis' || brand === 'mif1');
  }
  return false;
}

function toOptimizedCloudinaryUrl(secureUrl: string): string {
  const marker = '/image/upload/';
  const idx = secureUrl.indexOf(marker);
  if (idx === -1) return secureUrl;
  return `${secureUrl.slice(0, idx + marker.length)}f_auto,q_auto/${secureUrl.slice(idx + marker.length)}`;
}

function stripCrlf(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getResendConfig(): { apiKey: string; fromEmail: string; receiverEmail: string } | null {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  if (!apiKey) return null;
  const fromEmail =
    stripCrlf(process.env.RESEND_FROM_EMAIL || '') || 'Ishwar B. Mule <itsme@ishwarmule.in>';
  const receiverEmail =
    stripCrlf(process.env.CONTACT_RECEIVER_EMAIL || '') || 'ishwar.mule007@gmail.com';
  if (!EMAIL_RE.test(receiverEmail)) return null;
  return { apiKey, fromEmail, receiverEmail };
}

interface ResendEmailPayload {
  from: string;
  to: string[];
  reply_to?: string;
  subject: string;
  text: string;
  html: string;
}

async function sendResendEmail(apiKey: string, payload: ResendEmailPayload): Promise<boolean> {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    console.error(`[resend] failed status=${res.status} detail=${errText.slice(0, 300)}`);
    return false;
  }
  return true;
}

interface LeadEmailInput {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  topic: string;
  message: string;
  sourcePage: string;
}

async function sendLeadEmails(
  lead: LeadEmailInput,
): Promise<{ ownerNotified: boolean; receiptSent: boolean; emailConfigured: boolean }> {
  const cfg = getResendConfig();
  if (!cfg) {
    return { ownerNotified: false, receiptSent: false, emailConfigured: false };
  }

  const refCode = lead.id.slice(-6).toUpperCase();
  const safeName = escapeHtml(lead.name);
  const safeEmail = escapeHtml(lead.email);
  const safePhone = escapeHtml(lead.phone || 'Not provided');
  const safeCompany = escapeHtml(lead.company || 'Not provided');
  const safeTopic = escapeHtml(lead.topic);
  const safeSource = escapeHtml(lead.sourcePage);
  const safeMessageHtml = escapeHtml(lead.message).replace(/\r?\n/g, '<br/>');
  const submittedAt = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';

  const ownerSubject = stripCrlf(`[New Inquiry #${refCode}] ${lead.topic} - ${lead.name}`);
  const ownerText = [
    `New contact inquiry received on ishwarmule.in`,
    `Reference: ${refCode}`,
    `Submitted: ${submittedAt}`,
    ``,
    `Name: ${lead.name}`,
    `Email: ${lead.email}`,
    `Phone / WhatsApp: ${lead.phone || 'Not provided'}`,
    `Company / Brand: ${lead.company || 'Not provided'}`,
    `Topic: ${lead.topic}`,
    `Source Page: ${lead.sourcePage}`,
    ``,
    `Message:`,
    lead.message,
  ].join('\n');

  const ownerHtml = `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:24px;background:#f4f4f5;font-family:Inter,Arial,sans-serif;color:#111111;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #111111;">
    <tr>
      <td style="padding:20px 24px;border-bottom:1px solid #111111;background:#111111;color:#ffffff;">
        <div style="font-family:ui-monospace,Menlo,monospace;font-size:11px;letter-spacing:0.06em;">ISHWARMULE.IN · LEAD REF ${refCode}</div>
        <h1 style="margin:6px 0 0;font-size:18px;font-weight:600;">New Project Inquiry</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:24px;font-size:14px;line-height:1.6;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="border-collapse:collapse;border:1px solid #d4d4d4;font-size:13px;">
          <tr><td style="width:140px;border-bottom:1px solid #e4e4e7;color:#525252;font-weight:600;">Name</td><td style="border-bottom:1px solid #e4e4e7;">${safeName}</td></tr>
          <tr><td style="border-bottom:1px solid #e4e4e7;color:#525252;font-weight:600;">Email</td><td style="border-bottom:1px solid #e4e4e7;">${safeEmail}</td></tr>
          <tr><td style="border-bottom:1px solid #e4e4e7;color:#525252;font-weight:600;">Phone / WhatsApp</td><td style="border-bottom:1px solid #e4e4e7;">${safePhone}</td></tr>
          <tr><td style="border-bottom:1px solid #e4e4e7;color:#525252;font-weight:600;">Company / Brand</td><td style="border-bottom:1px solid #e4e4e7;">${safeCompany}</td></tr>
          <tr><td style="border-bottom:1px solid #e4e4e7;color:#525252;font-weight:600;">Topic</td><td style="border-bottom:1px solid #e4e4e7;">${safeTopic}</td></tr>
          <tr><td style="color:#525252;font-weight:600;">Source / Time</td><td>${safeSource} (${escapeHtml(submittedAt)})</td></tr>
        </table>
        <div style="margin-top:20px;font-family:ui-monospace,Menlo,monospace;font-size:11px;color:#525252;">PROJECT MESSAGE</div>
        <div style="margin-top:6px;padding:14px;border:1px solid #d4d4d4;background:#fafafa;font-size:14px;line-height:1.6;">${safeMessageHtml}</div>
        <p style="margin:18px 0 0;font-size:12px;color:#525252;">Reply directly to this email to respond to ${safeName} (${safeEmail}).</p>
      </td>
    </tr>
  </table>
</body>
</html>`;

  // Receipt omits raw message body so the contact form cannot be abused to relay arbitrary links.
  const receiptSubject = stripCrlf(`Inquiry received (Ref #${refCode}) - Ishwar B. Mule`);
  const receiptText = [
    `Hi ${lead.name},`,
    ``,
    `Thank you for reaching out through ishwarmule.in. This confirms that your inquiry has been received.`,
    ``,
    `Reference ID: ${refCode}`,
    `Topic: ${lead.topic}`,
    `Received: ${submittedAt}`,
    ``,
    `I review new project briefs personally and will reply to this email address shortly. If you want to add details or attach files, reply directly to this message.`,
    ``,
    `Ishwar B. Mule`,
    `https://ishwarmule.in`,
  ].join('\n');

  const receiptHtml = `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:24px;background:#f4f4f5;font-family:Inter,Arial,sans-serif;color:#111111;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #111111;">
    <tr>
      <td style="padding:20px 24px;border-bottom:1px solid #111111;background:#111111;color:#ffffff;">
        <div style="font-family:ui-monospace,Menlo,monospace;font-size:11px;letter-spacing:0.06em;">ISHWAR B. MULE · RECEIPT ${refCode}</div>
        <h1 style="margin:6px 0 0;font-size:18px;font-weight:600;">Inquiry Received</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:24px;font-size:14px;line-height:1.65;color:#262626;">
        <p style="margin:0 0 14px;">Hi ${safeName},</p>
        <p style="margin:0 0 16px;">Thank you for reaching out through <strong>ishwarmule.in</strong>. This confirms that your project inquiry has been logged.</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="8" style="border-collapse:collapse;border:1px solid #d4d4d4;background:#fafafa;font-size:13px;margin:0 0 18px;">
          <tr><td style="width:130px;border-bottom:1px solid #e4e4e7;color:#525252;font-weight:600;">Reference ID</td><td style="border-bottom:1px solid #e4e4e7;font-family:ui-monospace,Menlo,monospace;">${refCode}</td></tr>
          <tr><td style="border-bottom:1px solid #e4e4e7;color:#525252;font-weight:600;">Topic</td><td style="border-bottom:1px solid #e4e4e7;">${safeTopic}</td></tr>
          <tr><td style="color:#525252;font-weight:600;">Received</td><td>${escapeHtml(submittedAt)}</td></tr>
        </table>
        <p style="margin:0 0 18px;">I review new briefs personally and will follow up directly. If you need to share files or extra context, reply to this email.</p>
        <p style="margin:0;border-top:1px solid #e4e4e7;padding-top:14px;font-size:13px;color:#111111;">
          <strong>Ishwar B. Mule</strong><br/>
          <span style="color:#525252;">ishwarmule.in</span>
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const [ownerResult, receiptResult] = await Promise.allSettled([
    sendResendEmail(cfg.apiKey, {
      from: cfg.fromEmail,
      to: [cfg.receiverEmail],
      reply_to: lead.email,
      subject: ownerSubject,
      text: ownerText,
      html: ownerHtml,
    }),
    sendResendEmail(cfg.apiKey, {
      from: cfg.fromEmail,
      to: [lead.email],
      reply_to: cfg.receiverEmail,
      subject: receiptSubject,
      text: receiptText,
      html: receiptHtml,
    }),
  ]);

  return {
    ownerNotified: ownerResult.status === 'fulfilled' && ownerResult.value,
    receiptSent: receiptResult.status === 'fulfilled' && receiptResult.value,
    emailConfigured: true,
  };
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

function requireAdmin(req: Request, res: Response): boolean {
  res.setHeader('Cache-Control', 'no-store, private');
  if (!verifySameOriginOrHeader(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return false;
  }
  if (!hasValidPasswordSession(req)) {
    res.status(401).json({ error: 'Operations console authentication required.' });
    return false;
  }
  return true;
}

function requireDatabase(res: Response): boolean {
  if (!isDatabaseConfigured()) {
    res.status(503).json({
      error: 'DATABASE_URL is not configured on the server. Add your Neon PostgreSQL connection string.',
    });
    return false;
  }
  return true;
}

function handleDbError(res: Response, err: unknown, context: string): void {
  const msg = err instanceof Error ? err.message : 'Unknown database error';
  console.error(`[neon-db] ${context}: ${msg}`);
  res.status(500).json({ error: 'Database operation failed. Check server logs.' });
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

function invalidateSeoCache(): void {
  cachedSnapshot = null;
}

async function loadSeoSnapshot(forceRefresh = false): Promise<SeoSnapshot> {
  if (!forceRefresh && cachedSnapshot && Date.now() - cachedSnapshot.fetchedAt < CACHE_TTL_MS) {
    return cachedSnapshot;
  }

  const fallbackSiteUrl = (process.env.APP_URL || '').trim() || SITE_SETTINGS_DEFAULT.siteUrl;
  let settingsRow: Record<string, unknown> | undefined;
  let pageRows: Record<string, unknown>[] = [];
  let caseRows: Record<string, unknown>[] = [];
  let blogRows: Record<string, unknown>[] = [];

  if (isDatabaseConfigured()) {
    try {
      await ensureSchema();
      const sql = getSql();
      const [sRes, pRes, cRes, bRes] = await Promise.all([
        sql.query('SELECT * FROM site_settings WHERE id = $1 LIMIT 1', ['global']),
        sql.query('SELECT * FROM page_seo ORDER BY page_key ASC LIMIT 50'),
        sql.query(
          'SELECT slug, robots_index, publish_status, updated_at FROM case_studies WHERE publish_status = $1 LIMIT 200',
          ['published'],
        ),
        sql.query(
          'SELECT slug, robots_index, publish_status, updated_at FROM blog_posts WHERE publish_status = $1 LIMIT 200',
          ['published'],
        ),
      ]);
      settingsRow = sRes[0] as Record<string, unknown> | undefined;
      pageRows = pRes as Record<string, unknown>[];
      caseRows = cRes as Record<string, unknown>[];
      blogRows = bRes as Record<string, unknown>[];
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      console.error(`[seo-snapshot] fallback to defaults: ${msg}`);
    }
  }

  const settings = mapSiteSettingsRow(settingsRow, fallbackSiteUrl);

  const pageMap = new Map<string, PageSeoRecord>();
  for (const def of PAGE_SEO_DEFAULTS) {
    pageMap.set(def.pageKey, { ...def });
  }
  for (const row of pageRows) {
    const mapped = mapPageSeoRow(row);
    if (isValidDocId(mapped.pageKey)) {
      pageMap.set(mapped.pageKey, mapped);
    }
  }
  const pages = Array.from(pageMap.values());

  const caseMap = new Map<string, SeoSnapshot['caseStudies'][number]>();
  for (const slug of BUNDLED_CASE_STUDY_SLUGS) {
    caseMap.set(slug, { slug, robotsIndex: true, publishStatus: 'published' });
  }
  for (const row of caseRows) {
    const slug = String(row.slug ?? '');
    if (!isValidDocId(slug)) continue;
    caseMap.set(slug, {
      slug,
      robotsIndex: row.robots_index !== false,
      publishStatus: 'published',
      updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : undefined,
    });
  }
  const caseStudies = Array.from(caseMap.values());

  const blogMap = new Map<string, SeoSnapshot['blogPosts'][number]>();
  for (const slug of BUNDLED_BLOG_SLUGS) {
    blogMap.set(slug, { slug, robotsIndex: true, publishStatus: 'published' });
  }
  for (const row of blogRows) {
    const slug = String(row.slug ?? '');
    if (!isValidDocId(slug)) continue;
    blogMap.set(slug, {
      slug,
      robotsIndex: row.robots_index !== false,
      publishStatus: 'published',
      updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : undefined,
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

  // ---- Dynamic SEO Endpoints ----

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

  // ---- Public CMS Bundle (Published records only, ZERO leads/drafts/logs) ----

  app.get('/api/cms/public', async (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'public, max-age=30');
    const fallbackSiteUrl = (process.env.APP_URL || '').trim() || SITE_SETTINGS_DEFAULT.siteUrl;
    if (!isDatabaseConfigured()) {
      res.json({
        settings: { ...SITE_SETTINGS_DEFAULT, siteUrl: fallbackSiteUrl },
        pageSeo: PAGE_SEO_DEFAULTS,
        portfolioItems: [],
        caseStudies: [],
        blogPosts: [],
        liveEdits: [],
      });
      return;
    }

    try {
      await ensureSchema();
      const sql = getSql();
      const [settingsRes, pageRes, portfolioRes, caseRes, blogRes, editRes] = await Promise.all([
        sql.query('SELECT * FROM site_settings WHERE id = $1 LIMIT 1', ['global']),
        sql.query('SELECT * FROM page_seo ORDER BY page_key ASC LIMIT 50'),
        sql.query(
          'SELECT * FROM portfolio_items WHERE status = $1 ORDER BY sort_order ASC, updated_at DESC LIMIT 100',
          ['published'],
        ),
        sql.query(
          'SELECT * FROM case_studies WHERE publish_status = $1 ORDER BY code ASC LIMIT 100',
          ['published'],
        ),
        sql.query(
          'SELECT * FROM blog_posts WHERE publish_status = $1 ORDER BY updated_at DESC LIMIT 100',
          ['published'],
        ),
        sql.query('SELECT * FROM live_edits ORDER BY key ASC LIMIT 250'),
      ]);

      res.json({
        settings: mapSiteSettingsRow(settingsRes[0] as Record<string, unknown> | undefined, fallbackSiteUrl),
        pageSeo: (pageRes as Record<string, unknown>[]).map(mapPageSeoRow),
        portfolioItems: (portfolioRes as Record<string, unknown>[]).map(mapPortfolioRow),
        caseStudies: (caseRes as Record<string, unknown>[]).map(mapCaseStudyRow),
        blogPosts: (blogRes as Record<string, unknown>[]).map(mapBlogRow),
        liveEdits: (editRes as Record<string, unknown>[]).map(mapLiveEditRow),
      });
    } catch (err) {
      handleDbError(res, err, 'GET /api/cms/public');
    }
  });

  // ---- Public Lead Submission ----

  app.post('/api/leads', async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!checkRateLimit(req, 'public-leads', 5)) {
      res.status(429).json({ error: 'Too many submissions. Wait one minute before trying again.' });
      return;
    }
    if (!requireDatabase(res)) return;

    const name = clamp(req.body?.name, 120);
    const email = clamp(req.body?.email, 200);
    const phone = cleanOptional(req.body?.phone, 40);
    const company = cleanOptional(req.body?.company, 140);
    const topic = clamp(req.body?.topic, 120);
    const message = clamp(req.body?.message, 5000);
    const sourcePage = cleanOptional(req.body?.sourcePage, 200) || '/contact';

    if (name.length < 2) {
      res.status(400).json({ error: 'Enter your name (at least 2 characters).' });
      return;
    }
    if (!EMAIL_RE.test(email)) {
      res.status(400).json({ error: 'Enter a valid email address.' });
      return;
    }
    if (topic.length < 2) {
      res.status(400).json({ error: 'Select a project topic.' });
      return;
    }
    if (message.length < 5) {
      res.status(400).json({ error: 'Include a brief message about your project.' });
      return;
    }

    const id = `lead-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    try {
      await ensureSchema();
      await getSql().query(
        `INSERT INTO leads (id, name, email, phone, company, topic, message, source_page, status, priority)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'new', 'medium')`,
        [id, name, email, phone, company, topic, message, sourcePage],
      );
      const emailResult = await sendLeadEmails({
        id,
        name,
        email,
        phone,
        company,
        topic,
        message,
        sourcePage,
      });
      res.status(201).json({ ok: true, id, ...emailResult });
    } catch (err) {
      handleDbError(res, err, 'POST /api/leads');
    }
  });

  // ---- Admin Password Session Endpoints ----

  app.get('/api/admin/session', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store, private');
    const envConfigured = isEnvPasswordConfigured();
    const needsSetup = !envConfigured && claimedPasswordHash === null;
    const cloudinaryConfigured = getCloudinaryConfig() !== null;
    const databaseConfigured = isDatabaseConfigured();
    const authenticated = hasValidPasswordSession(req);
    res.json({
      authenticated,
      passwordSource: envConfigured ? 'env' : claimedPasswordHash ? 'session-setup' : 'unset',
      needsSetup,
      cloudinaryConfigured,
      databaseConfigured,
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

  // ---- Protected Admin: Leads CRM ----

  app.get('/api/admin/leads', async (req: Request, res: Response) => {
    if (!requireAdmin(req, res) || !requireDatabase(res)) return;
    try {
      await ensureSchema();
      const rows = await getSql().query('SELECT * FROM leads ORDER BY created_at DESC LIMIT 300');
      res.json({ items: (rows as Record<string, unknown>[]).map(mapLeadRow) });
    } catch (err) {
      handleDbError(res, err, 'GET /api/admin/leads');
    }
  });

  app.post('/api/admin/leads', async (req: Request, res: Response) => {
    if (!requireAdmin(req, res) || !requireDatabase(res)) return;
    const name = clamp(req.body?.name, 120);
    const email = clamp(req.body?.email, 200);
    const topic = clamp(req.body?.topic, 120);
    const message = clamp(req.body?.message, 5000);
    if (!name || !EMAIL_RE.test(email) || !topic) {
      res.status(400).json({ error: 'Valid name, email, and topic are required.' });
      return;
    }
    const status = LEAD_STATUSES.has(req.body?.status) ? String(req.body.status) : 'new';
    const priority = LEAD_PRIORITIES.has(req.body?.priority) ? String(req.body.priority) : 'medium';
    const id = `lead-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;

    try {
      await ensureSchema();
      await getSql().query(
        `INSERT INTO leads (id, name, email, phone, company, topic, message, source_page, status, priority, estimated_value, follow_up_date, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
        [
          id,
          name,
          email,
          cleanOptional(req.body?.phone, 40),
          cleanOptional(req.body?.company, 140),
          topic,
          message,
          cleanOptional(req.body?.sourcePage, 200) || 'manual',
          status,
          priority,
          cleanOptional(req.body?.estimatedValue, 80),
          cleanOptional(req.body?.followUpDate, 30),
          cleanOptional(req.body?.notes, 4000),
        ],
      );
      res.status(201).json({ ok: true, id });
    } catch (err) {
      handleDbError(res, err, 'POST /api/admin/leads');
    }
  });

  app.patch('/api/admin/leads/:id', async (req: Request, res: Response) => {
    if (!requireAdmin(req, res) || !requireDatabase(res)) return;
    const id = clamp(req.params.id, 128);
    if (!isValidDocId(id)) {
      res.status(400).json({ error: 'Invalid lead ID.' });
      return;
    }

    const sets: string[] = [];
    const params: unknown[] = [];
    const pushField = (column: string, value: unknown) => {
      params.push(value);
      sets.push(`${column} = $${params.length}`);
    };

    const body = req.body ?? {};
    if (body.name !== undefined) pushField('name', clamp(body.name, 120));
    if (body.email !== undefined) pushField('email', clamp(body.email, 200));
    if (body.phone !== undefined) pushField('phone', cleanOptional(body.phone, 40));
    if (body.company !== undefined) pushField('company', cleanOptional(body.company, 140));
    if (body.topic !== undefined) pushField('topic', clamp(body.topic, 120));
    if (body.message !== undefined) pushField('message', clamp(body.message, 5000));
    if (body.sourcePage !== undefined) pushField('source_page', cleanOptional(body.sourcePage, 200));
    if (body.status !== undefined) {
      if (!LEAD_STATUSES.has(body.status)) {
        res.status(400).json({ error: 'Invalid lead status.' });
        return;
      }
      pushField('status', String(body.status));
    }
    if (body.priority !== undefined) {
      if (!LEAD_PRIORITIES.has(body.priority)) {
        res.status(400).json({ error: 'Invalid lead priority.' });
        return;
      }
      pushField('priority', String(body.priority));
    }
    if (body.estimatedValue !== undefined) pushField('estimated_value', cleanOptional(body.estimatedValue, 80));
    if (body.followUpDate !== undefined) pushField('follow_up_date', cleanOptional(body.followUpDate, 30));
    if (body.notes !== undefined) pushField('notes', cleanOptional(body.notes, 4000));

    if (sets.length === 0) {
      res.status(400).json({ error: 'No fields provided to update.' });
      return;
    }

    sets.push('updated_at = NOW()');
    params.push(id);

    try {
      await ensureSchema();
      const updated = await getSql().query(
        `UPDATE leads SET ${sets.join(', ')} WHERE id = $${params.length} RETURNING id`,
        params,
      );
      if (updated.length === 0) {
        res.status(404).json({ error: 'Lead not found.' });
        return;
      }
      res.json({ ok: true, id });
    } catch (err) {
      handleDbError(res, err, 'PATCH /api/admin/leads/:id');
    }
  });

  app.delete('/api/admin/leads/:id', async (req: Request, res: Response) => {
    if (!requireAdmin(req, res) || !requireDatabase(res)) return;
    const id = clamp(req.params.id, 128);
    if (!isValidDocId(id)) {
      res.status(400).json({ error: 'Invalid lead ID.' });
      return;
    }
    try {
      await ensureSchema();
      await getSql().query('DELETE FROM leads WHERE id = $1', [id]);
      res.json({ ok: true });
    } catch (err) {
      handleDbError(res, err, 'DELETE /api/admin/leads/:id');
    }
  });

  // ---- Protected Admin: Portfolio CRUD ----

  app.get('/api/admin/portfolio', async (req: Request, res: Response) => {
    if (!requireAdmin(req, res) || !requireDatabase(res)) return;
    try {
      await ensureSchema();
      const rows = await getSql().query(
        'SELECT * FROM portfolio_items ORDER BY sort_order ASC, updated_at DESC LIMIT 200',
      );
      res.json({ items: (rows as Record<string, unknown>[]).map(mapPortfolioRow) });
    } catch (err) {
      handleDbError(res, err, 'GET /api/admin/portfolio');
    }
  });

  app.put('/api/admin/portfolio/:id', async (req: Request, res: Response) => {
    if (!requireAdmin(req, res) || !requireDatabase(res)) return;
    const body = req.body ?? {};
    const id = slugifyId(clamp(req.params.id, 128) || clamp(body.title, 128));
    if (!isValidDocId(id)) {
      res.status(400).json({ error: 'Enter a valid portfolio ID or title.' });
      return;
    }
    const title = clamp(body.title, 180);
    if (!title) {
      res.status(400).json({ error: 'Portfolio title is required.' });
      return;
    }
    const category = PORTFOLIO_CATEGORIES.has(body.category) ? String(body.category) : 'erp-saas';
    const status = PUBLISH_STATUSES.has(body.status) ? String(body.status) : 'published';
    const sortOrder = Math.max(0, Math.min(10000, Number(body.sortOrder) || 0));

    try {
      await ensureSchema();
      await getSql().query(
        `INSERT INTO portfolio_items (
          id, code, title, url, category, category_label, scope, description,
          image_url, image_alt, status, sort_order, seo_title, seo_description,
          seo_keywords, direct_answer, entity_names, canonical_url, robots_index, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8,
          $9, $10, $11, $12, $13, $14,
          $15, $16, $17, $18, $19, NOW()
        )
        ON CONFLICT (id) DO UPDATE SET
          code = EXCLUDED.code,
          title = EXCLUDED.title,
          url = EXCLUDED.url,
          category = EXCLUDED.category,
          category_label = EXCLUDED.category_label,
          scope = EXCLUDED.scope,
          description = EXCLUDED.description,
          image_url = EXCLUDED.image_url,
          image_alt = EXCLUDED.image_alt,
          status = EXCLUDED.status,
          sort_order = EXCLUDED.sort_order,
          seo_title = EXCLUDED.seo_title,
          seo_description = EXCLUDED.seo_description,
          seo_keywords = EXCLUDED.seo_keywords,
          direct_answer = EXCLUDED.direct_answer,
          entity_names = EXCLUDED.entity_names,
          canonical_url = EXCLUDED.canonical_url,
          robots_index = EXCLUDED.robots_index,
          updated_at = NOW()`,
        [
          id,
          clamp(body.code, 24) || 'WEB',
          title,
          cleanOptional(body.url, 500),
          category,
          clamp(body.categoryLabel, 80) || 'Web Build',
          cleanOptional(body.scope, 200),
          clamp(body.description, 2000),
          cleanOptional(body.imageUrl, 600),
          cleanOptional(body.imageAlt, 300),
          status,
          sortOrder,
          cleanOptional(body.seoTitle, 120),
          cleanOptional(body.seoDescription, 320),
          cleanOptional(body.seoKeywords, 500),
          cleanOptional(body.directAnswer, 1000),
          cleanOptional(body.entityNames, 400),
          cleanOptional(body.canonicalUrl, 500),
          body.robotsIndex !== false,
        ],
      );
      invalidateSeoCache();
      res.json({ ok: true, id });
    } catch (err) {
      handleDbError(res, err, 'PUT /api/admin/portfolio/:id');
    }
  });

  app.delete('/api/admin/portfolio/:id', async (req: Request, res: Response) => {
    if (!requireAdmin(req, res) || !requireDatabase(res)) return;
    const id = clamp(req.params.id, 128);
    if (!isValidDocId(id)) {
      res.status(400).json({ error: 'Invalid portfolio ID.' });
      return;
    }
    try {
      await ensureSchema();
      await getSql().query('DELETE FROM portfolio_items WHERE id = $1', [id]);
      invalidateSeoCache();
      res.json({ ok: true });
    } catch (err) {
      handleDbError(res, err, 'DELETE /api/admin/portfolio/:id');
    }
  });

  // ---- Protected Admin: Case Studies CRUD ----

  app.get('/api/admin/case-studies', async (req: Request, res: Response) => {
    if (!requireAdmin(req, res) || !requireDatabase(res)) return;
    try {
      await ensureSchema();
      const rows = await getSql().query('SELECT * FROM case_studies ORDER BY code ASC LIMIT 200');
      res.json({ items: (rows as Record<string, unknown>[]).map(mapCaseStudyRow) });
    } catch (err) {
      handleDbError(res, err, 'GET /api/admin/case-studies');
    }
  });

  app.put('/api/admin/case-studies/:slug', async (req: Request, res: Response) => {
    if (!requireAdmin(req, res) || !requireDatabase(res)) return;
    const body = req.body ?? {};
    const slug = slugifyId(clamp(req.params.slug, 128) || clamp(body.title, 128));
    if (!isValidDocId(slug)) {
      res.status(400).json({ error: 'Enter a valid case study slug or title.' });
      return;
    }
    const title = clamp(body.title, 200);
    if (!title) {
      res.status(400).json({ error: 'Case study title is required.' });
      return;
    }
    const category = CASE_CATEGORIES.has(body.category) ? String(body.category) : 'web';
    const publishStatus = PUBLISH_STATUSES.has(body.publishStatus) ? String(body.publishStatus) : 'published';
    const jsonLdType = CASE_JSON_LD_TYPES.has(body.jsonLdType) ? String(body.jsonLdType) : 'CreativeWork';

    try {
      await ensureSchema();
      await getSql().query(
        `INSERT INTO case_studies (
          slug, code, title, short_title, client, category, category_label, period, role,
          live_url, status_label, publish_status, summary, challenge, approach, deliverables,
          stack, outcomes, metrics, image_url, image_alt, featured, seo_title, seo_description,
          seo_keywords, direct_answer, entity_names, canonical_url, json_ld_type, faq_text,
          robots_index, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9,
          $10, $11, $12, $13, $14, $15::jsonb, $16::jsonb,
          $17::jsonb, $18::jsonb, $19::jsonb, $20, $21, $22, $23, $24,
          $25, $26, $27, $28, $29, $30,
          $31, NOW()
        )
        ON CONFLICT (slug) DO UPDATE SET
          code = EXCLUDED.code,
          title = EXCLUDED.title,
          short_title = EXCLUDED.short_title,
          client = EXCLUDED.client,
          category = EXCLUDED.category,
          category_label = EXCLUDED.category_label,
          period = EXCLUDED.period,
          role = EXCLUDED.role,
          live_url = EXCLUDED.live_url,
          status_label = EXCLUDED.status_label,
          publish_status = EXCLUDED.publish_status,
          summary = EXCLUDED.summary,
          challenge = EXCLUDED.challenge,
          approach = EXCLUDED.approach,
          deliverables = EXCLUDED.deliverables,
          stack = EXCLUDED.stack,
          outcomes = EXCLUDED.outcomes,
          metrics = EXCLUDED.metrics,
          image_url = EXCLUDED.image_url,
          image_alt = EXCLUDED.image_alt,
          featured = EXCLUDED.featured,
          seo_title = EXCLUDED.seo_title,
          seo_description = EXCLUDED.seo_description,
          seo_keywords = EXCLUDED.seo_keywords,
          direct_answer = EXCLUDED.direct_answer,
          entity_names = EXCLUDED.entity_names,
          canonical_url = EXCLUDED.canonical_url,
          json_ld_type = EXCLUDED.json_ld_type,
          faq_text = EXCLUDED.faq_text,
          robots_index = EXCLUDED.robots_index,
          updated_at = NOW()`,
        [
          slug,
          clamp(body.code, 24) || 'CS',
          title,
          clamp(body.shortTitle || title, 80),
          clamp(body.client, 160),
          category,
          clamp(body.categoryLabel, 80) || 'Case Study',
          cleanOptional(body.period, 80),
          cleanOptional(body.role, 160),
          cleanOptional(body.liveUrl, 500),
          cleanOptional(body.statusLabel, 60),
          publishStatus,
          clamp(body.summary, 1200),
          cleanOptional(body.challenge, 4000),
          JSON.stringify(cleanStringArray(body.approach, 20, 400)),
          JSON.stringify(cleanStringArray(body.deliverables, 20, 300)),
          JSON.stringify(cleanStringArray(body.stack, 25, 120)),
          JSON.stringify(cleanStringArray(body.outcomes, 20, 400)),
          JSON.stringify(cleanMetrics(body.metrics)),
          cleanOptional(body.imageUrl, 600),
          cleanOptional(body.imageAlt, 300),
          Boolean(body.featured),
          cleanOptional(body.seoTitle, 120),
          cleanOptional(body.seoDescription, 320),
          cleanOptional(body.seoKeywords, 500),
          cleanOptional(body.directAnswer, 1200),
          cleanOptional(body.entityNames, 500),
          cleanOptional(body.canonicalUrl, 500),
          jsonLdType,
          cleanOptional(body.faqText, 4000),
          body.robotsIndex !== false,
        ],
      );
      invalidateSeoCache();
      res.json({ ok: true, slug });
    } catch (err) {
      handleDbError(res, err, 'PUT /api/admin/case-studies/:slug');
    }
  });

  app.delete('/api/admin/case-studies/:slug', async (req: Request, res: Response) => {
    if (!requireAdmin(req, res) || !requireDatabase(res)) return;
    const slug = clamp(req.params.slug, 128);
    if (!isValidDocId(slug)) {
      res.status(400).json({ error: 'Invalid case study slug.' });
      return;
    }
    try {
      await ensureSchema();
      await getSql().query('DELETE FROM case_studies WHERE slug = $1', [slug]);
      invalidateSeoCache();
      res.json({ ok: true });
    } catch (err) {
      handleDbError(res, err, 'DELETE /api/admin/case-studies/:slug');
    }
  });

  // ---- Protected Admin: Blog Posts CRUD ----

  app.get('/api/admin/blogs', async (req: Request, res: Response) => {
    if (!requireAdmin(req, res) || !requireDatabase(res)) return;
    try {
      await ensureSchema();
      const rows = await getSql().query('SELECT * FROM blog_posts ORDER BY updated_at DESC LIMIT 200');
      res.json({ items: (rows as Record<string, unknown>[]).map(mapBlogRow) });
    } catch (err) {
      handleDbError(res, err, 'GET /api/admin/blogs');
    }
  });

  app.put('/api/admin/blogs/:slug', async (req: Request, res: Response) => {
    if (!requireAdmin(req, res) || !requireDatabase(res)) return;
    const body = req.body ?? {};
    const slug = slugifyId(clamp(req.params.slug, 128) || clamp(body.title, 128));
    if (!isValidDocId(slug)) {
      res.status(400).json({ error: 'Enter a valid blog slug or title.' });
      return;
    }
    const title = clamp(body.title, 220);
    if (!title) {
      res.status(400).json({ error: 'Blog title is required.' });
      return;
    }
    const category = BLOG_CATEGORIES.has(body.category) ? String(body.category) : 'seo-ai';
    const publishStatus = PUBLISH_STATUSES.has(body.publishStatus) ? String(body.publishStatus) : 'published';
    const jsonLdType = BLOG_JSON_LD_TYPES.has(body.jsonLdType) ? String(body.jsonLdType) : 'BlogPosting';

    try {
      await ensureSchema();
      await getSql().query(
        `INSERT INTO blog_posts (
          slug, code, title, category, category_label, published_date, read_time,
          publish_status, excerpt, image_url, image_alt, key_takeaways, sections_text,
          featured, seo_title, seo_description, seo_keywords, direct_answer,
          entity_names, canonical_url, json_ld_type, faq_text, robots_index, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7,
          $8, $9, $10, $11, $12::jsonb, $13,
          $14, $15, $16, $17, $18,
          $19, $20, $21, $22, $23, NOW()
        )
        ON CONFLICT (slug) DO UPDATE SET
          code = EXCLUDED.code,
          title = EXCLUDED.title,
          category = EXCLUDED.category,
          category_label = EXCLUDED.category_label,
          published_date = EXCLUDED.published_date,
          read_time = EXCLUDED.read_time,
          publish_status = EXCLUDED.publish_status,
          excerpt = EXCLUDED.excerpt,
          image_url = EXCLUDED.image_url,
          image_alt = EXCLUDED.image_alt,
          key_takeaways = EXCLUDED.key_takeaways,
          sections_text = EXCLUDED.sections_text,
          featured = EXCLUDED.featured,
          seo_title = EXCLUDED.seo_title,
          seo_description = EXCLUDED.seo_description,
          seo_keywords = EXCLUDED.seo_keywords,
          direct_answer = EXCLUDED.direct_answer,
          entity_names = EXCLUDED.entity_names,
          canonical_url = EXCLUDED.canonical_url,
          json_ld_type = EXCLUDED.json_ld_type,
          faq_text = EXCLUDED.faq_text,
          robots_index = EXCLUDED.robots_index,
          updated_at = NOW()`,
        [
          slug,
          clamp(body.code, 24) || 'BLG',
          title,
          category,
          clamp(body.categoryLabel, 80) || 'Article',
          cleanOptional(body.publishedDate, 40),
          cleanOptional(body.readTime, 30),
          publishStatus,
          clamp(body.excerpt, 1000),
          cleanOptional(body.imageUrl, 600),
          cleanOptional(body.imageAlt, 300),
          JSON.stringify(cleanStringArray(body.keyTakeaways, 15, 300)),
          cleanOptional(body.sectionsText, 16000),
          Boolean(body.featured),
          cleanOptional(body.seoTitle, 120),
          cleanOptional(body.seoDescription, 320),
          cleanOptional(body.seoKeywords, 500),
          cleanOptional(body.directAnswer, 1200),
          cleanOptional(body.entityNames, 500),
          cleanOptional(body.canonicalUrl, 500),
          jsonLdType,
          cleanOptional(body.faqText, 4000),
          body.robotsIndex !== false,
        ],
      );
      invalidateSeoCache();
      res.json({ ok: true, slug });
    } catch (err) {
      handleDbError(res, err, 'PUT /api/admin/blogs/:slug');
    }
  });

  app.delete('/api/admin/blogs/:slug', async (req: Request, res: Response) => {
    if (!requireAdmin(req, res) || !requireDatabase(res)) return;
    const slug = clamp(req.params.slug, 128);
    if (!isValidDocId(slug)) {
      res.status(400).json({ error: 'Invalid blog slug.' });
      return;
    }
    try {
      await ensureSchema();
      await getSql().query('DELETE FROM blog_posts WHERE slug = $1', [slug]);
      invalidateSeoCache();
      res.json({ ok: true });
    } catch (err) {
      handleDbError(res, err, 'DELETE /api/admin/blogs/:slug');
    }
  });

  // ---- Protected Admin: Page SEO & Global Site Settings ----

  app.put('/api/admin/page-seo/:pageKey', async (req: Request, res: Response) => {
    if (!requireAdmin(req, res) || !requireDatabase(res)) return;
    const body = req.body ?? {};
    const pageKey = slugifyId(clamp(req.params.pageKey, 128));
    if (!isValidDocId(pageKey)) {
      res.status(400).json({ error: 'Invalid page key.' });
      return;
    }
    const changeFreq = CHANGE_FREQS.has(body.changeFreq) ? String(body.changeFreq) : 'weekly';

    try {
      await ensureSchema();
      await getSql().query(
        `INSERT INTO page_seo (
          page_key, path, label, title, description, keywords, og_title, og_description,
          og_image, canonical_url, robots_index, robots_follow, priority, change_freq,
          direct_answer, entity_summary, ai_keywords, json_ld_type, faq_text, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8,
          $9, $10, $11, $12, $13, $14,
          $15, $16, $17, $18, $19, NOW()
        )
        ON CONFLICT (page_key) DO UPDATE SET
          path = EXCLUDED.path,
          label = EXCLUDED.label,
          title = EXCLUDED.title,
          description = EXCLUDED.description,
          keywords = EXCLUDED.keywords,
          og_title = EXCLUDED.og_title,
          og_description = EXCLUDED.og_description,
          og_image = EXCLUDED.og_image,
          canonical_url = EXCLUDED.canonical_url,
          robots_index = EXCLUDED.robots_index,
          robots_follow = EXCLUDED.robots_follow,
          priority = EXCLUDED.priority,
          change_freq = EXCLUDED.change_freq,
          direct_answer = EXCLUDED.direct_answer,
          entity_summary = EXCLUDED.entity_summary,
          ai_keywords = EXCLUDED.ai_keywords,
          json_ld_type = EXCLUDED.json_ld_type,
          faq_text = EXCLUDED.faq_text,
          updated_at = NOW()`,
        [
          pageKey,
          clamp(body.path, 200) || '/',
          clamp(body.label, 100) || pageKey,
          cleanOptional(body.title, 140),
          cleanOptional(body.description, 360),
          cleanOptional(body.keywords, 600),
          cleanOptional(body.ogTitle, 140),
          cleanOptional(body.ogDescription, 360),
          cleanOptional(body.ogImage, 600),
          cleanOptional(body.canonicalUrl, 500),
          body.robotsIndex !== false,
          body.robotsFollow !== false,
          cleanOptional(body.priority, 10) || '0.8',
          changeFreq,
          cleanOptional(body.directAnswer, 1500),
          cleanOptional(body.entitySummary, 1500),
          cleanOptional(body.aiKeywords, 600),
          cleanOptional(body.jsonLdType, 60),
          cleanOptional(body.faqText, 5000),
        ],
      );
      invalidateSeoCache();
      res.json({ ok: true, pageKey });
    } catch (err) {
      handleDbError(res, err, 'PUT /api/admin/page-seo/:pageKey');
    }
  });

  app.put('/api/admin/site-settings', async (req: Request, res: Response) => {
    if (!requireAdmin(req, res) || !requireDatabase(res)) return;
    const body = req.body ?? {};
    const ga4 = clamp(body.ga4MeasurementId, 40);
    const gtm = clamp(body.gtmContainerId, 40);
    const clarity = clamp(body.clarityProjectId, 40);
    const indexNowKey = clamp(body.indexNowKey, 128);

    if (ga4 && !isValidGa4Id(ga4)) {
      res.status(400).json({ error: 'GA4 Measurement ID must match G-XXXXXXXXXX.' });
      return;
    }
    if (gtm && !isValidGtmId(gtm)) {
      res.status(400).json({ error: 'GTM Container ID must match GTM-XXXXXXX.' });
      return;
    }
    if (clarity && !isValidClarityId(clarity)) {
      res.status(400).json({ error: 'Microsoft Clarity Project ID must be 8 to 16 alphanumeric characters.' });
      return;
    }
    if (indexNowKey && !isValidIndexNowKey(indexNowKey)) {
      res.status(400).json({ error: 'IndexNow Key must be 8 to 128 letters, numbers, or hyphens.' });
      return;
    }

    try {
      await ensureSchema();
      await getSql().query(
        `INSERT INTO site_settings (
          id, site_url, site_name, owner_name, default_og_image,
          google_site_verification, bing_site_verification, yandex_site_verification,
          ga4_measurement_id, gtm_container_id, clarity_project_id, index_now_key,
          allow_ai_crawlers, robots_extra, llms_summary, organization_schema_name, updated_at
        ) VALUES (
          'global', $1, $2, $3, $4,
          $5, $6, $7,
          $8, $9, $10, $11,
          $12, $13, $14, $15, NOW()
        )
        ON CONFLICT (id) DO UPDATE SET
          site_url = EXCLUDED.site_url,
          site_name = EXCLUDED.site_name,
          owner_name = EXCLUDED.owner_name,
          default_og_image = EXCLUDED.default_og_image,
          google_site_verification = EXCLUDED.google_site_verification,
          bing_site_verification = EXCLUDED.bing_site_verification,
          yandex_site_verification = EXCLUDED.yandex_site_verification,
          ga4_measurement_id = EXCLUDED.ga4_measurement_id,
          gtm_container_id = EXCLUDED.gtm_container_id,
          clarity_project_id = EXCLUDED.clarity_project_id,
          index_now_key = EXCLUDED.index_now_key,
          allow_ai_crawlers = EXCLUDED.allow_ai_crawlers,
          robots_extra = EXCLUDED.robots_extra,
          llms_summary = EXCLUDED.llms_summary,
          organization_schema_name = EXCLUDED.organization_schema_name,
          updated_at = NOW()`,
        [
          normalizeSiteUrl(clamp(body.siteUrl, 300) || SITE_SETTINGS_DEFAULT.siteUrl),
          clamp(body.siteName, 140) || 'Ishwar B. Mule',
          cleanOptional(body.ownerName, 140),
          cleanOptional(body.defaultOgImage, 600),
          cleanOptional(body.googleSiteVerification, 200),
          cleanOptional(body.bingSiteVerification, 200),
          cleanOptional(body.yandexSiteVerification, 200),
          ga4 || null,
          gtm || null,
          clarity || null,
          indexNowKey || null,
          body.allowAiCrawlers !== false,
          cleanOptional(body.robotsExtra, 2000),
          cleanOptional(body.llmsSummary, 3000),
          cleanOptional(body.organizationSchemaName, 140),
        ],
      );
      invalidateSeoCache();
      res.json({ ok: true });
    } catch (err) {
      handleDbError(res, err, 'PUT /api/admin/site-settings');
    }
  });

  // ---- Protected Admin: Live Edit Slots ----

  app.put('/api/admin/live-edits/:key', async (req: Request, res: Response) => {
    if (!requireAdmin(req, res) || !requireDatabase(res)) return;
    const key = slugifyId(clamp(req.params.key, 128));
    if (!isValidDocId(key)) {
      res.status(400).json({ error: 'Invalid edit key.' });
      return;
    }
    const body = req.body ?? {};
    try {
      await ensureSchema();
      await getSql().query(
        `INSERT INTO live_edits (key, page, label, value, updated_by, updated_at)
         VALUES ($1, $2, $3, $4, $5, NOW())
         ON CONFLICT (key) DO UPDATE SET
           page = EXCLUDED.page,
           label = EXCLUDED.label,
           value = EXCLUDED.value,
           updated_by = EXCLUDED.updated_by,
           updated_at = NOW()`,
        [
          key,
          clamp(body.page, 64) || 'global',
          clamp(body.label, 140) || key,
          clamp(body.value, 4000),
          'admin',
        ],
      );
      res.json({ ok: true, key });
    } catch (err) {
      handleDbError(res, err, 'PUT /api/admin/live-edits/:key');
    }
  });

  app.delete('/api/admin/live-edits/:key', async (req: Request, res: Response) => {
    if (!requireAdmin(req, res) || !requireDatabase(res)) return;
    const key = clamp(req.params.key, 128);
    if (!isValidDocId(key)) {
      res.status(400).json({ error: 'Invalid edit key.' });
      return;
    }
    try {
      await ensureSchema();
      await getSql().query('DELETE FROM live_edits WHERE key = $1', [key]);
      res.json({ ok: true });
    } catch (err) {
      handleDbError(res, err, 'DELETE /api/admin/live-edits/:key');
    }
  });

  // ---- Protected Admin: Indexing Log ----

  app.get('/api/admin/indexing-log', async (req: Request, res: Response) => {
    if (!requireAdmin(req, res) || !requireDatabase(res)) return;
    try {
      await ensureSchema();
      const rows = await getSql().query('SELECT * FROM indexing_log ORDER BY created_at DESC LIMIT 100');
      res.json({ items: (rows as Record<string, unknown>[]).map(mapIndexingLogRow) });
    } catch (err) {
      handleDbError(res, err, 'GET /api/admin/indexing-log');
    }
  });

  app.post('/api/admin/indexing-log', async (req: Request, res: Response) => {
    if (!requireAdmin(req, res) || !requireDatabase(res)) return;
    const body = req.body ?? {};
    const action = INDEXING_ACTIONS.has(body.action) ? String(body.action) : 'sitemap_refresh';
    const status = INDEXING_STATUSES.has(body.status) ? String(body.status) : 'ok';
    const id = `idx-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const urlCount = Math.max(0, Math.min(100000, Math.round(Number(body.urlCount) || 0)));

    try {
      await ensureSchema();
      await getSql().query(
        `INSERT INTO indexing_log (id, action, url_count, target, status, detail, created_by)
         VALUES ($1, $2, $3, $4, $5, $6, 'admin')`,
        [id, action, urlCount, clamp(body.target, 120), status, clamp(body.detail, 1000)],
      );
      res.status(201).json({ ok: true, id });
    } catch (err) {
      handleDbError(res, err, 'POST /api/admin/indexing-log');
    }
  });

  // ---- Protected Admin: Signed Cloudinary Upload & Status ----

  app.get('/api/media/status', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store, private');
    if (!requireAdmin(req, res)) return;
    const cloudinary = getCloudinaryConfig();
    res.json({
      configured: cloudinary !== null,
      cloudName: cloudinary?.cloudName || null,
      rootFolder: cloudinary?.rootFolder || 'domain-expansion',
      allowedFolders: Array.from(ALLOWED_UPLOAD_FOLDERS),
    });
  });

  app.post('/api/media/upload', async (req: Request, res: Response) => {
    if (!checkRateLimit(req, 'media-upload', 25)) {
      res.status(429).json({ error: 'Upload rate limit reached. Try again in a minute.' });
      return;
    }
    if (!requireAdmin(req, res)) return;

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
    const decodedBuffer = Buffer.from(base64Payload, 'base64');
    if (decodedBuffer.length <= 0 || decodedBuffer.length > MAX_UPLOAD_BYTES) {
      res.status(400).json({ error: 'Image must be smaller than 10 MB.' });
      return;
    }
    if (!hasValidImageMagicBytes(decodedBuffer, mimeType)) {
      res.status(400).json({ error: 'File contents do not match the declared image format.' });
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
    const folder = `${cloudinary.rootFolder}/${requestedFolder}`;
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
        url: toOptimizedCloudinaryUrl(result.secure_url),
        rawUrl: result.secure_url,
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

  // ---- IndexNow Key Verification File ----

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

  // ---- Protected Admin: SEO Rebuild & IndexNow Ping ----

  app.post('/api/seo/refresh', async (req: Request, res: Response) => {
    if (!checkRateLimit(req, 'seo-refresh', 30)) {
      res.status(429).json({ error: 'Too many refresh requests. Try again in a minute.' });
      return;
    }
    if (!requireAdmin(req, res)) return;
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
    if (!requireAdmin(req, res)) return;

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
