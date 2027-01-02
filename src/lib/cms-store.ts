import {
  type BlogCmsRecord,
  type CaseStudyCmsRecord,
  type IndexingLogRecord,
  isValidDocId,
  type LeadRecord,
  type LiveEditRecord,
  type PageSeoRecord,
  type PortfolioCmsRecord,
  SITE_SETTINGS_DEFAULT,
  type SiteSettingsRecord,
  slugifyId,
} from '@/src/lib/seo-engine';

export interface PublicCmsBundle {
  settings: SiteSettingsRecord;
  pageSeo: PageSeoRecord[];
  portfolioItems: PortfolioCmsRecord[];
  caseStudies: CaseStudyCmsRecord[];
  blogPosts: BlogCmsRecord[];
  liveEdits: LiveEditRecord[];
}

export interface AdminSessionStatus {
  authenticated: boolean;
  passwordSource: 'env' | 'session-setup' | 'unset';
  needsSetup: boolean;
  cloudinaryConfigured: boolean;
  databaseConfigured: boolean;
}

export interface UploadMediaResult {
  ok: boolean;
  url: string;
  publicId: string;
  width?: number;
  height?: number;
  bytes?: number;
  format?: string;
}

export interface PublicLeadInput {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  topic: string;
  message: string;
  sourcePage?: string;
}

let inMemoryAdminSessionToken: string | null = null;

export function setInMemoryAdminSessionToken(token: string | null): void {
  inMemoryAdminSessionToken = token;
}

function adminHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'fetch',
    ...extra,
  };
  if (inMemoryAdminSessionToken) {
    headers['X-Admin-Session'] = inMemoryAdminSessionToken;
  }
  return headers;
}

async function apiJson<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    ...init,
    headers: adminHeaders((init.headers as Record<string, string>) || {}),
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

// ---- Public Reads (Single bundled request, published records only) ----

export async function fetchPublicCmsBundle(): Promise<PublicCmsBundle> {
  const res = await fetch('/api/cms/public', { method: 'GET' });
  const data = (await res.json().catch(() => ({}))) as Partial<PublicCmsBundle> & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Could not load site content (${res.status})`);
  }
  return {
    settings: data.settings ? { ...SITE_SETTINGS_DEFAULT, ...data.settings } : SITE_SETTINGS_DEFAULT,
    pageSeo: Array.isArray(data.pageSeo) ? data.pageSeo : [],
    portfolioItems: Array.isArray(data.portfolioItems) ? data.portfolioItems : [],
    caseStudies: Array.isArray(data.caseStudies) ? data.caseStudies : [],
    blogPosts: Array.isArray(data.blogPosts) ? data.blogPosts : [],
    liveEdits: Array.isArray(data.liveEdits) ? data.liveEdits : [],
  };
}

// ---- Public Lead Submission ----

export interface SubmitLeadResult {
  id: string;
  ownerNotified: boolean;
  receiptSent: boolean;
  emailConfigured: boolean;
}

export async function submitPublicLead(input: PublicLeadInput): Promise<SubmitLeadResult> {
  const data = await apiJson<{
    ok: boolean;
    id: string;
    ownerNotified?: boolean;
    receiptSent?: boolean;
    emailConfigured?: boolean;
  }>('/api/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return {
    id: data.id,
    ownerNotified: Boolean(data.ownerNotified),
    receiptSent: Boolean(data.receiptSent),
    emailConfigured: Boolean(data.emailConfigured),
  };
}

// ---- Admin Full Reads ----

export async function fetchAllPortfolioItemsAdmin(): Promise<PortfolioCmsRecord[]> {
  const data = await apiJson<{ items: PortfolioCmsRecord[] }>('/api/admin/portfolio');
  return Array.isArray(data.items) ? data.items : [];
}

export async function fetchAllCaseStudiesAdmin(): Promise<CaseStudyCmsRecord[]> {
  const data = await apiJson<{ items: CaseStudyCmsRecord[] }>('/api/admin/case-studies');
  return Array.isArray(data.items) ? data.items : [];
}

export async function fetchAllBlogPostsAdmin(): Promise<BlogCmsRecord[]> {
  const data = await apiJson<{ items: BlogCmsRecord[] }>('/api/admin/blogs');
  return Array.isArray(data.items) ? data.items : [];
}

export async function fetchLeadsAdmin(): Promise<LeadRecord[]> {
  const data = await apiJson<{ items: LeadRecord[] }>('/api/admin/leads');
  return Array.isArray(data.items) ? data.items : [];
}

export async function fetchIndexingLogAdmin(): Promise<IndexingLogRecord[]> {
  const data = await apiJson<{ items: IndexingLogRecord[] }>('/api/admin/indexing-log');
  return Array.isArray(data.items) ? data.items : [];
}

// ---- Leads Mutations ----

export async function createLeadAdmin(
  input: Omit<LeadRecord, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const data = await apiJson<{ ok: boolean; id: string }>('/api/admin/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return data.id;
}

export async function updateLeadAdmin(
  leadId: string,
  updates: Partial<Omit<LeadRecord, 'id' | 'createdAt' | 'updatedAt'>>,
): Promise<void> {
  if (!isValidDocId(leadId)) throw new Error('Invalid lead ID.');
  await apiJson(`/api/admin/leads/${encodeURIComponent(leadId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
}

export async function deleteLeadAdmin(leadId: string): Promise<void> {
  if (!isValidDocId(leadId)) throw new Error('Invalid lead ID.');
  await apiJson(`/api/admin/leads/${encodeURIComponent(leadId)}`, {
    method: 'DELETE',
  });
}

// ---- Portfolio CRUD ----

export async function savePortfolioItem(
  item: Omit<PortfolioCmsRecord, 'createdAt' | 'updatedAt'>,
  _isExisting: boolean,
): Promise<string> {
  const id = slugifyId(item.id || item.title);
  if (!isValidDocId(id)) throw new Error('Enter a valid ID or title.');
  const data = await apiJson<{ ok: boolean; id: string }>(
    `/api/admin/portfolio/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...item, id }),
    },
  );
  return data.id || id;
}

export async function deletePortfolioItem(id: string): Promise<void> {
  if (!isValidDocId(id)) throw new Error('Invalid portfolio ID.');
  await apiJson(`/api/admin/portfolio/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

// ---- Case Studies CRUD ----

export async function saveCaseStudy(
  item: Omit<CaseStudyCmsRecord, 'createdAt' | 'updatedAt'>,
  _isExisting: boolean,
): Promise<string> {
  const slug = slugifyId(item.slug || item.title);
  if (!isValidDocId(slug)) throw new Error('Enter a valid slug or title.');
  const data = await apiJson<{ ok: boolean; slug: string }>(
    `/api/admin/case-studies/${encodeURIComponent(slug)}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...item, slug }),
    },
  );
  return data.slug || slug;
}

export async function deleteCaseStudy(slug: string): Promise<void> {
  if (!isValidDocId(slug)) throw new Error('Invalid case study slug.');
  await apiJson(`/api/admin/case-studies/${encodeURIComponent(slug)}`, {
    method: 'DELETE',
  });
}

// ---- Blog Posts CRUD ----

export async function saveBlogPost(
  item: Omit<BlogCmsRecord, 'createdAt' | 'updatedAt'>,
  _isExisting: boolean,
): Promise<string> {
  const slug = slugifyId(item.slug || item.title);
  if (!isValidDocId(slug)) throw new Error('Enter a valid slug or title.');
  const data = await apiJson<{ ok: boolean; slug: string }>(
    `/api/admin/blogs/${encodeURIComponent(slug)}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...item, slug }),
    },
  );
  return data.slug || slug;
}

export async function deleteBlogPost(slug: string): Promise<void> {
  if (!isValidDocId(slug)) throw new Error('Invalid blog slug.');
  await apiJson(`/api/admin/blogs/${encodeURIComponent(slug)}`, {
    method: 'DELETE',
  });
}

// ---- Page SEO & Global Settings ----

export async function savePageSeo(page: Omit<PageSeoRecord, 'updatedAt'>): Promise<void> {
  const pageKey = slugifyId(page.pageKey);
  if (!isValidDocId(pageKey)) throw new Error('Invalid page key.');
  await apiJson(`/api/admin/page-seo/${encodeURIComponent(pageKey)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...page, pageKey }),
  });
}

export async function saveSiteSettings(settings: Omit<SiteSettingsRecord, 'updatedAt'>): Promise<void> {
  await apiJson('/api/admin/site-settings', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings),
  });
}

// ---- Live Edit ----

export async function upsertLiveEdit(edit: {
  key: string;
  page: string;
  label: string;
  value: string;
}): Promise<void> {
  const key = slugifyId(edit.key);
  if (!isValidDocId(key)) throw new Error('Invalid edit key.');
  await apiJson(`/api/admin/live-edits/${encodeURIComponent(key)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...edit, key }),
  });
}

export async function deleteLiveEdit(key: string): Promise<void> {
  if (!isValidDocId(key)) throw new Error('Invalid edit key.');
  await apiJson(`/api/admin/live-edits/${encodeURIComponent(key)}`, {
    method: 'DELETE',
  });
}

// ---- Indexing Log ----

export async function recordIndexingLog(
  entry: Omit<IndexingLogRecord, 'id' | 'createdAt'>,
): Promise<void> {
  await apiJson('/api/admin/indexing-log', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(entry),
  });
}

// ---- Server Admin Session & Media Upload Helpers ----

export async function getAdminSession(): Promise<AdminSessionStatus> {
  return apiJson<AdminSessionStatus>('/api/admin/session', { method: 'GET' });
}

export async function setupAdminPassword(
  password: string,
): Promise<{ authenticated: boolean; message?: string }> {
  const data = await apiJson<{ authenticated: boolean; sessionToken?: string; message?: string }>(
    '/api/admin/setup',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    },
  );
  if (typeof data.sessionToken === 'string') {
    inMemoryAdminSessionToken = data.sessionToken;
  }
  return data;
}

export async function loginAdminPassword(
  password: string,
): Promise<{ authenticated: boolean; needsSetup?: boolean }> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    credentials: 'include',
    headers: adminHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Sign-in failed (${res.status})`) as Error & {
      needsSetup?: boolean;
    };
    if (data.needsSetup) err.needsSetup = true;
    throw err;
  }
  if (typeof data.sessionToken === 'string') {
    inMemoryAdminSessionToken = data.sessionToken;
  }
  return data;
}

export async function logoutAdminPassword(): Promise<void> {
  inMemoryAdminSessionToken = null;
  await fetch('/api/admin/logout', {
    method: 'POST',
    credentials: 'include',
    headers: adminHeaders(),
  }).catch(() => undefined);
}

export async function uploadMediaToCloudinary(params: {
  dataUrl: string;
  folder: 'portfolio' | 'case-studies' | 'blogs' | 'seo-og' | 'projects' | 'de-cpm' | 'profile';
  fileName: string;
}): Promise<UploadMediaResult> {
  return apiJson<UploadMediaResult>('/api/media/upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      dataUrl: params.dataUrl,
      folder: params.folder,
      fileName: params.fileName,
    }),
  });
}

// ---- Server SEO Proxy Helpers ----

export async function refreshServerSeoCache(): Promise<{
  ok: boolean;
  urlCount?: number;
  message?: string;
}> {
  return apiJson('/api/seo/refresh', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function pingIndexNow(
  urls: string[],
): Promise<{ ok: boolean; status?: number; submitted?: number; message?: string }> {
  return apiJson('/api/seo/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ urls }),
  });
}
