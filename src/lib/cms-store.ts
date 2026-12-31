import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import {
  type BlogCmsRecord,
  type CaseStudyCmsRecord,
  type IndexingLogRecord,
  isValidDocId,
  type LeadPriority,
  type LeadRecord,
  type LeadStatus,
  type LiveEditRecord,
  type PageSeoRecord,
  type PortfolioCmsRecord,
  SITE_SETTINGS_DEFAULT,
  type SiteSettingsRecord,
  slugifyId,
} from '@/src/lib/seo-engine';

function toIsoString(value: unknown): string | undefined {
  if (!value) return undefined;
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && value !== null && 'seconds' in value) {
    const sec = Number((value as { seconds: number }).seconds);
    if (Number.isFinite(sec)) return new Date(sec * 1000).toISOString();
  }
  return undefined;
}

function clamp(val: string | undefined, max: number): string {
  return (val ?? '').trim().slice(0, max);
}

function cleanOptional(val: string | undefined, max: number): string | undefined {
  const c = clamp(val, max);
  return c.length > 0 ? c : undefined;
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out as Partial<T>;
}

// ---- Public Reads (draft-safe, quota-bounded) ----

export async function fetchPublicPortfolioItems(): Promise<PortfolioCmsRecord[]> {
  const path = 'portfolioItems';
  try {
    const q = query(collection(db, path), where('status', '==', 'published'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...(data as Omit<PortfolioCmsRecord, 'createdAt' | 'updatedAt'>),
        id: d.id,
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublicCaseStudies(): Promise<CaseStudyCmsRecord[]> {
  const path = 'caseStudies';
  try {
    const q = query(collection(db, path), where('publishStatus', '==', 'published'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...(data as Omit<CaseStudyCmsRecord, 'createdAt' | 'updatedAt'>),
        slug: d.id,
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublicBlogPosts(): Promise<BlogCmsRecord[]> {
  const path = 'blogPosts';
  try {
    const q = query(collection(db, path), where('publishStatus', '==', 'published'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...(data as Omit<BlogCmsRecord, 'createdAt' | 'updatedAt'>),
        slug: d.id,
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPageSeoList(): Promise<PageSeoRecord[]> {
  const path = 'pageSeo';
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...(data as Omit<PageSeoRecord, 'updatedAt'>),
        pageKey: d.id,
        updatedAt: toIsoString(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchSiteSettings(): Promise<SiteSettingsRecord> {
  const path = 'siteSettings/global';
  try {
    const snap = await getDoc(doc(db, 'siteSettings', 'global'));
    if (!snap.exists()) return SITE_SETTINGS_DEFAULT;
    const data = snap.data();
    return {
      ...SITE_SETTINGS_DEFAULT,
      ...(data as Omit<SiteSettingsRecord, 'updatedAt'>),
      updatedAt: toIsoString(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchLiveEdits(): Promise<LiveEditRecord[]> {
  const path = 'liveEdits';
  try {
    const snap = await getDocs(query(collection(db, path), limit(250)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...(data as Omit<LiveEditRecord, 'updatedAt'>),
        key: d.id,
        updatedAt: toIsoString(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ---- Admin Full Reads ----

export async function fetchAllPortfolioItemsAdmin(): Promise<PortfolioCmsRecord[]> {
  const path = 'portfolioItems';
  try {
    const snap = await getDocs(query(collection(db, path), limit(200)));
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          ...(data as Omit<PortfolioCmsRecord, 'createdAt' | 'updatedAt'>),
          id: d.id,
          createdAt: toIsoString(data.createdAt),
          updatedAt: toIsoString(data.updatedAt),
        };
      })
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllCaseStudiesAdmin(): Promise<CaseStudyCmsRecord[]> {
  const path = 'caseStudies';
  try {
    const snap = await getDocs(query(collection(db, path), limit(200)));
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          ...(data as Omit<CaseStudyCmsRecord, 'createdAt' | 'updatedAt'>),
          slug: d.id,
          createdAt: toIsoString(data.createdAt),
          updatedAt: toIsoString(data.updatedAt),
        };
      })
      .sort((a, b) => a.code.localeCompare(b.code));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllBlogPostsAdmin(): Promise<BlogCmsRecord[]> {
  const path = 'blogPosts';
  try {
    const snap = await getDocs(query(collection(db, path), limit(200)));
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          ...(data as Omit<BlogCmsRecord, 'createdAt' | 'updatedAt'>),
          slug: d.id,
          createdAt: toIsoString(data.createdAt),
          updatedAt: toIsoString(data.updatedAt),
        };
      })
      .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchLeadsAdmin(): Promise<LeadRecord[]> {
  const path = 'leads';
  try {
    const snap = await getDocs(query(collection(db, path), limit(300)));
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          ...(data as Omit<LeadRecord, 'id' | 'createdAt' | 'updatedAt'>),
          id: d.id,
          createdAt: toIsoString(data.createdAt),
          updatedAt: toIsoString(data.updatedAt),
        };
      })
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchIndexingLogAdmin(): Promise<IndexingLogRecord[]> {
  const path = 'indexingLog';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          ...(data as Omit<IndexingLogRecord, 'id' | 'createdAt'>),
          id: d.id,
          createdAt: toIsoString(data.createdAt),
        };
      })
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ---- Leads Mutations ----

export interface PublicLeadInput {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  topic: string;
  message: string;
  sourcePage?: string;
}

export async function submitPublicLead(input: PublicLeadInput): Promise<string> {
  const leadId = `lead-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const path = `leads/${leadId}`;
  const payload = stripUndefined({
    name: clamp(input.name, 120),
    email: clamp(input.email, 200),
    phone: cleanOptional(input.phone, 40),
    company: cleanOptional(input.company, 140),
    topic: clamp(input.topic, 120),
    message: clamp(input.message, 5000),
    sourcePage: cleanOptional(input.sourcePage, 200) || '/contact',
    status: 'new' as LeadStatus,
    priority: 'medium' as LeadPriority,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  try {
    await setDoc(doc(db, 'leads', leadId), payload);
    return leadId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createLeadAdmin(input: Omit<LeadRecord, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  const leadId = `lead-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const path = `leads/${leadId}`;
  const payload = stripUndefined({
    name: clamp(input.name, 120),
    email: clamp(input.email, 200),
    phone: cleanOptional(input.phone, 40),
    company: cleanOptional(input.company, 140),
    topic: clamp(input.topic, 120),
    message: clamp(input.message, 5000),
    sourcePage: cleanOptional(input.sourcePage, 200) || 'manual',
    status: input.status,
    priority: input.priority,
    estimatedValue: cleanOptional(input.estimatedValue, 80),
    followUpDate: cleanOptional(input.followUpDate, 30),
    notes: cleanOptional(input.notes, 4000),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  try {
    await setDoc(doc(db, 'leads', leadId), payload);
    return leadId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateLeadAdmin(
  leadId: string,
  updates: Partial<Omit<LeadRecord, 'id' | 'createdAt' | 'updatedAt'>>,
): Promise<void> {
  if (!isValidDocId(leadId)) throw new Error('Invalid lead ID.');
  const path = `leads/${leadId}`;
  const payload = stripUndefined({
    name: updates.name !== undefined ? clamp(updates.name, 120) : undefined,
    email: updates.email !== undefined ? clamp(updates.email, 200) : undefined,
    phone: updates.phone !== undefined ? clamp(updates.phone, 40) : undefined,
    company: updates.company !== undefined ? clamp(updates.company, 140) : undefined,
    topic: updates.topic !== undefined ? clamp(updates.topic, 120) : undefined,
    message: updates.message !== undefined ? clamp(updates.message, 5000) : undefined,
    sourcePage: updates.sourcePage !== undefined ? clamp(updates.sourcePage, 200) : undefined,
    status: updates.status,
    priority: updates.priority,
    estimatedValue: updates.estimatedValue !== undefined ? clamp(updates.estimatedValue, 80) : undefined,
    followUpDate: updates.followUpDate !== undefined ? clamp(updates.followUpDate, 30) : undefined,
    notes: updates.notes !== undefined ? clamp(updates.notes, 4000) : undefined,
    updatedAt: serverTimestamp(),
  });
  try {
    await updateDoc(doc(db, 'leads', leadId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteLeadAdmin(leadId: string): Promise<void> {
  if (!isValidDocId(leadId)) throw new Error('Invalid lead ID.');
  const path = `leads/${leadId}`;
  try {
    await deleteDoc(doc(db, 'leads', leadId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---- Portfolio CRUD ----

export async function savePortfolioItem(
  item: Omit<PortfolioCmsRecord, 'createdAt' | 'updatedAt'>,
  isExisting: boolean,
): Promise<string> {
  const id = slugifyId(item.id || item.title);
  if (!isValidDocId(id)) throw new Error('Enter a valid ID or title.');
  const path = `portfolioItems/${id}`;
  const baseFields = stripUndefined({
    code: clamp(item.code, 24) || 'WEB',
    title: clamp(item.title, 180),
    url: cleanOptional(item.url, 500),
    category: item.category,
    categoryLabel: clamp(item.categoryLabel, 80) || 'Web Build',
    scope: cleanOptional(item.scope, 200),
    description: clamp(item.description, 2000),
    imageUrl: cleanOptional(item.imageUrl, 600),
    imageAlt: cleanOptional(item.imageAlt, 300),
    status: item.status,
    sortOrder: Math.max(0, Math.min(10000, Number(item.sortOrder) || 0)),
    seoTitle: cleanOptional(item.seoTitle, 120),
    seoDescription: cleanOptional(item.seoDescription, 320),
    seoKeywords: cleanOptional(item.seoKeywords, 500),
    directAnswer: cleanOptional(item.directAnswer, 1000),
    entityNames: cleanOptional(item.entityNames, 400),
    canonicalUrl: cleanOptional(item.canonicalUrl, 500),
    robotsIndex: Boolean(item.robotsIndex),
    updatedAt: serverTimestamp(),
  });
  try {
    if (isExisting) {
      await updateDoc(doc(db, 'portfolioItems', id), baseFields);
    } else {
      await setDoc(doc(db, 'portfolioItems', id), {
        ...baseFields,
        id,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isExisting ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deletePortfolioItem(id: string): Promise<void> {
  if (!isValidDocId(id)) throw new Error('Invalid portfolio ID.');
  try {
    await deleteDoc(doc(db, 'portfolioItems', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `portfolioItems/${id}`);
  }
}

// ---- Case Studies CRUD ----

export async function saveCaseStudy(
  item: Omit<CaseStudyCmsRecord, 'createdAt' | 'updatedAt'>,
  isExisting: boolean,
): Promise<string> {
  const slug = slugifyId(item.slug || item.title);
  if (!isValidDocId(slug)) throw new Error('Enter a valid slug or title.');
  const path = `caseStudies/${slug}`;
  const baseFields = stripUndefined({
    code: clamp(item.code, 24) || 'CS',
    title: clamp(item.title, 200),
    shortTitle: clamp(item.shortTitle || item.title, 80),
    client: clamp(item.client, 160),
    category: item.category,
    categoryLabel: clamp(item.categoryLabel, 80) || 'Case Study',
    period: cleanOptional(item.period, 80),
    role: cleanOptional(item.role, 160),
    liveUrl: cleanOptional(item.liveUrl, 500),
    statusLabel: cleanOptional(item.statusLabel, 60),
    publishStatus: item.publishStatus,
    summary: clamp(item.summary, 1200),
    challenge: cleanOptional(item.challenge, 4000),
    approach: item.approach ? item.approach.map((s) => s.trim()).filter(Boolean).slice(0, 20) : [],
    deliverables: item.deliverables ? item.deliverables.map((s) => s.trim()).filter(Boolean).slice(0, 20) : [],
    stack: item.stack ? item.stack.map((s) => s.trim()).filter(Boolean).slice(0, 25) : [],
    outcomes: item.outcomes ? item.outcomes.map((s) => s.trim()).filter(Boolean).slice(0, 20) : [],
    metrics: item.metrics
      ? item.metrics
          .filter((m) => m.label.trim() && m.value.trim())
          .slice(0, 8)
          .map((m) => ({
            label: clamp(m.label, 60),
            value: clamp(m.value, 40),
            note: clamp(m.note, 120),
          }))
      : [],
    imageUrl: cleanOptional(item.imageUrl, 600),
    imageAlt: cleanOptional(item.imageAlt, 300),
    featured: Boolean(item.featured),
    seoTitle: cleanOptional(item.seoTitle, 120),
    seoDescription: cleanOptional(item.seoDescription, 320),
    seoKeywords: cleanOptional(item.seoKeywords, 500),
    directAnswer: cleanOptional(item.directAnswer, 1200),
    entityNames: cleanOptional(item.entityNames, 500),
    canonicalUrl: cleanOptional(item.canonicalUrl, 500),
    jsonLdType: item.jsonLdType || 'CreativeWork',
    faqText: cleanOptional(item.faqText, 4000),
    robotsIndex: Boolean(item.robotsIndex),
    updatedAt: serverTimestamp(),
  });
  try {
    if (isExisting) {
      await updateDoc(doc(db, 'caseStudies', slug), baseFields);
    } else {
      await setDoc(doc(db, 'caseStudies', slug), {
        ...baseFields,
        slug,
        createdAt: serverTimestamp(),
      });
    }
    return slug;
  } catch (error) {
    handleFirestoreError(error, isExisting ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteCaseStudy(slug: string): Promise<void> {
  if (!isValidDocId(slug)) throw new Error('Invalid case study slug.');
  try {
    await deleteDoc(doc(db, 'caseStudies', slug));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `caseStudies/${slug}`);
  }
}

// ---- Blog Posts CRUD ----

export async function saveBlogPost(
  item: Omit<BlogCmsRecord, 'createdAt' | 'updatedAt'>,
  isExisting: boolean,
): Promise<string> {
  const slug = slugifyId(item.slug || item.title);
  if (!isValidDocId(slug)) throw new Error('Enter a valid slug or title.');
  const path = `blogPosts/${slug}`;
  const baseFields = stripUndefined({
    code: clamp(item.code, 24) || 'BLG',
    title: clamp(item.title, 220),
    category: item.category,
    categoryLabel: clamp(item.categoryLabel, 80) || 'Article',
    publishedDate: cleanOptional(item.publishedDate, 40),
    readTime: cleanOptional(item.readTime, 30),
    publishStatus: item.publishStatus,
    excerpt: clamp(item.excerpt, 1000),
    imageUrl: cleanOptional(item.imageUrl, 600),
    imageAlt: cleanOptional(item.imageAlt, 300),
    keyTakeaways: item.keyTakeaways ? item.keyTakeaways.map((s) => s.trim()).filter(Boolean).slice(0, 15) : [],
    sectionsText: cleanOptional(item.sectionsText, 16000),
    featured: Boolean(item.featured),
    seoTitle: cleanOptional(item.seoTitle, 120),
    seoDescription: cleanOptional(item.seoDescription, 320),
    seoKeywords: cleanOptional(item.seoKeywords, 500),
    directAnswer: cleanOptional(item.directAnswer, 1200),
    entityNames: cleanOptional(item.entityNames, 500),
    canonicalUrl: cleanOptional(item.canonicalUrl, 500),
    jsonLdType: item.jsonLdType || 'BlogPosting',
    faqText: cleanOptional(item.faqText, 4000),
    robotsIndex: Boolean(item.robotsIndex),
    updatedAt: serverTimestamp(),
  });
  try {
    if (isExisting) {
      await updateDoc(doc(db, 'blogPosts', slug), baseFields);
    } else {
      await setDoc(doc(db, 'blogPosts', slug), {
        ...baseFields,
        slug,
        createdAt: serverTimestamp(),
      });
    }
    return slug;
  } catch (error) {
    handleFirestoreError(error, isExisting ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteBlogPost(slug: string): Promise<void> {
  if (!isValidDocId(slug)) throw new Error('Invalid blog slug.');
  try {
    await deleteDoc(doc(db, 'blogPosts', slug));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `blogPosts/${slug}`);
  }
}

// ---- Page SEO & Global Settings ----

export async function savePageSeo(page: Omit<PageSeoRecord, 'updatedAt'>): Promise<void> {
  const pageKey = slugifyId(page.pageKey);
  if (!isValidDocId(pageKey)) throw new Error('Invalid page key.');
  const path = `pageSeo/${pageKey}`;
  const payload = stripUndefined({
    pageKey,
    path: clamp(page.path, 200) || '/',
    label: clamp(page.label, 100),
    title: cleanOptional(page.title, 140),
    description: cleanOptional(page.description, 360),
    keywords: cleanOptional(page.keywords, 600),
    ogTitle: cleanOptional(page.ogTitle, 140),
    ogDescription: cleanOptional(page.ogDescription, 360),
    ogImage: cleanOptional(page.ogImage, 600),
    canonicalUrl: cleanOptional(page.canonicalUrl, 500),
    robotsIndex: Boolean(page.robotsIndex),
    robotsFollow: Boolean(page.robotsFollow),
    priority: cleanOptional(page.priority, 10) || '0.8',
    changeFreq: page.changeFreq,
    directAnswer: cleanOptional(page.directAnswer, 1500),
    entitySummary: cleanOptional(page.entitySummary, 1500),
    aiKeywords: cleanOptional(page.aiKeywords, 600),
    jsonLdType: cleanOptional(page.jsonLdType, 60),
    faqText: cleanOptional(page.faqText, 5000),
    updatedAt: serverTimestamp(),
  });
  try {
    await setDoc(doc(db, 'pageSeo', pageKey), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveSiteSettings(settings: Omit<SiteSettingsRecord, 'updatedAt'>): Promise<void> {
  const path = 'siteSettings/global';
  const payload = stripUndefined({
    siteUrl: clamp(settings.siteUrl, 300),
    siteName: clamp(settings.siteName, 140) || 'Ishwar B. Mule',
    ownerName: cleanOptional(settings.ownerName, 140),
    defaultOgImage: cleanOptional(settings.defaultOgImage, 600),
    googleSiteVerification: cleanOptional(settings.googleSiteVerification, 200),
    bingSiteVerification: cleanOptional(settings.bingSiteVerification, 200),
    yandexSiteVerification: cleanOptional(settings.yandexSiteVerification, 200),
    ga4MeasurementId: cleanOptional(settings.ga4MeasurementId, 40),
    gtmContainerId: cleanOptional(settings.gtmContainerId, 40),
    clarityProjectId: cleanOptional(settings.clarityProjectId, 40),
    indexNowKey: cleanOptional(settings.indexNowKey, 128),
    allowAiCrawlers: Boolean(settings.allowAiCrawlers),
    robotsExtra: cleanOptional(settings.robotsExtra, 2000),
    llmsSummary: cleanOptional(settings.llmsSummary, 3000),
    organizationSchemaName: cleanOptional(settings.organizationSchemaName, 140),
    updatedAt: serverTimestamp(),
  });
  try {
    await setDoc(doc(db, 'siteSettings', 'global'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ---- Live Edit ----

export async function upsertLiveEdit(
  edit: { key: string; page: string; label: string; value: string },
  uid: string,
): Promise<void> {
  const key = slugifyId(edit.key);
  if (!isValidDocId(key)) throw new Error('Invalid edit key.');
  const path = `liveEdits/${key}`;
  try {
    await setDoc(doc(db, 'liveEdits', key), {
      key,
      page: clamp(edit.page, 64) || 'global',
      label: clamp(edit.label, 140) || key,
      value: clamp(edit.value, 4000),
      updatedAt: serverTimestamp(),
      updatedBy: clamp(uid, 128),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteLiveEdit(key: string): Promise<void> {
  if (!isValidDocId(key)) throw new Error('Invalid edit key.');
  try {
    await deleteDoc(doc(db, 'liveEdits', key));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `liveEdits/${key}`);
  }
}

// ---- Indexing Log ----

export async function recordIndexingLog(
  entry: Omit<IndexingLogRecord, 'id' | 'createdAt'>,
): Promise<void> {
  const logId = `idx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const path = `indexingLog/${logId}`;
  try {
    await setDoc(doc(db, 'indexingLog', logId), {
      action: entry.action,
      urlCount: Math.max(0, Math.min(100000, Math.round(entry.urlCount))),
      target: clamp(entry.target, 120),
      status: entry.status,
      detail: clamp(entry.detail, 1000),
      createdAt: serverTimestamp(),
      createdBy: clamp(entry.createdBy, 128),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ---- Server Admin Session & Media Upload Helpers ----

export interface AdminSessionStatus {
  authenticated: boolean;
  passwordSource: 'env' | 'session-setup' | 'unset';
  needsSetup: boolean;
  cloudinaryConfigured: boolean;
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

export async function getAdminSession(): Promise<AdminSessionStatus> {
  const res = await fetch('/api/admin/session', {
    method: 'GET',
    credentials: 'include',
    headers: adminHeaders(),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Session check failed (${res.status})`);
  }
  return data as AdminSessionStatus;
}

export async function setupAdminPassword(password: string): Promise<{ authenticated: boolean; message?: string }> {
  const res = await fetch('/api/admin/setup', {
    method: 'POST',
    credentials: 'include',
    headers: adminHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Setup failed (${res.status})`);
  }
  if (typeof data.sessionToken === 'string') {
    inMemoryAdminSessionToken = data.sessionToken;
  }
  return data;
}

export async function loginAdminPassword(password: string): Promise<{ authenticated: boolean; needsSetup?: boolean }> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    credentials: 'include',
    headers: adminHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Sign-in failed (${res.status})`) as Error & { needsSetup?: boolean };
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
  folder: 'portfolio' | 'case-studies' | 'blogs' | 'seo-og';
  fileName: string;
  idToken: string;
}): Promise<UploadMediaResult> {
  const res = await fetch('/api/media/upload', {
    method: 'POST',
    credentials: 'include',
    headers: adminHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${params.idToken}`,
    }),
    body: JSON.stringify({
      dataUrl: params.dataUrl,
      folder: params.folder,
      fileName: params.fileName,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Upload failed with status ${res.status}`);
  }
  return data as UploadMediaResult;
}

// ---- Server SEO Proxy Helpers ----

export async function refreshServerSeoCache(idToken: string): Promise<{ ok: boolean; urlCount?: number; message?: string }> {
  const res = await fetch('/api/seo/refresh', {
    method: 'POST',
    credentials: 'include',
    headers: adminHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Refresh failed with status ${res.status}`);
  }
  return data;
}

export async function pingIndexNow(
  idToken: string,
  urls: string[],
): Promise<{ ok: boolean; status?: number; submitted?: number; message?: string }> {
  const res = await fetch('/api/seo/indexnow', {
    method: 'POST',
    credentials: 'include',
    headers: adminHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    }),
    body: JSON.stringify({ urls }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `IndexNow ping failed with status ${res.status}`);
  }
  return data;
}
