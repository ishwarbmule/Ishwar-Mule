import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { WEB_BUILDS, type WebBuildItem } from '@/src/lib/resume-data';
import {
  BLOG_POSTS,
  CASE_STUDIES,
  type BlogPostRecord,
  type CaseStudyRecord,
} from '@/src/lib/site-content';
import {
  deleteLiveEdit,
  fetchPublicCmsBundle,
  getAdminSession,
  upsertLiveEdit,
} from '@/src/lib/cms-store';
import {
  PAGE_SEO_DEFAULTS,
  parseBlogSectionsText,
  SITE_SETTINGS_DEFAULT,
  type BlogCmsRecord,
  type CaseStudyCmsRecord,
  type LiveEditRecord,
  type PageSeoRecord,
  type PortfolioCmsRecord,
  type SiteSettingsRecord,
} from '@/src/lib/seo-engine';

export interface MergedCaseStudy extends CaseStudyRecord {
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  directAnswer?: string;
  entityNames?: string;
  canonicalUrl?: string;
  jsonLdType?: string;
  faqText?: string;
  robotsIndex?: boolean;
  fromDatabase?: boolean;
}

export interface MergedBlogPost extends BlogPostRecord {
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  directAnswer?: string;
  entityNames?: string;
  canonicalUrl?: string;
  jsonLdType?: string;
  faqText?: string;
  robotsIndex?: boolean;
  fromDatabase?: boolean;
}

interface CmsContextValue {
  authReady: boolean;
  isAdmin: boolean;
  setAdminAuthenticated: (next: boolean) => void;
  refreshAuthSession: () => Promise<boolean>;
  cmsLoaded: boolean;
  siteSettings: SiteSettingsRecord;
  pageSeoMap: Record<string, PageSeoRecord>;
  portfolioBuilds: WebBuildItem[];
  portfolioRecords: PortfolioCmsRecord[];
  caseStudies: MergedCaseStudy[];
  blogPosts: MergedBlogPost[];
  liveEdits: Record<string, LiveEditRecord>;
  liveEditMode: boolean;
  setLiveEditMode: (next: boolean) => void;
  getLiveText: (key: string, fallback: string) => string;
  saveLiveText: (edit: { key: string; page: string; label: string; value: string }) => Promise<void>;
  resetLiveText: (key: string) => Promise<void>;
  reloadCms: () => Promise<void>;
}

const CmsContext = createContext<CmsContextValue | null>(null);

function mapCmsCaseStudy(doc: CaseStudyCmsRecord): MergedCaseStudy {
  const bundled = CASE_STUDIES.find((c) => c.slug === doc.slug);
  return {
    slug: doc.slug,
    code: doc.code || bundled?.code || 'CS',
    title: doc.title || bundled?.title || doc.slug,
    shortTitle: doc.shortTitle || bundled?.shortTitle || doc.title,
    client: doc.client || bundled?.client || 'Client',
    category: doc.category || bundled?.category || 'web',
    categoryLabel: doc.categoryLabel || bundled?.categoryLabel || 'Web Build',
    period: doc.period || bundled?.period || '',
    role: doc.role || bundled?.role || '',
    liveUrl: doc.liveUrl || bundled?.liveUrl,
    secondaryUrl: bundled?.secondaryUrl,
    status: doc.statusLabel || bundled?.status || 'Live',
    summary: doc.summary || bundled?.summary || '',
    challenge: doc.challenge || bundled?.challenge || '',
    approach: doc.approach && doc.approach.length > 0 ? doc.approach : bundled?.approach || [],
    deliverables:
      doc.deliverables && doc.deliverables.length > 0
        ? doc.deliverables
        : bundled?.deliverables || [],
    stack: doc.stack && doc.stack.length > 0 ? doc.stack : bundled?.stack || [],
    metrics:
      doc.metrics && doc.metrics.length > 0 ? doc.metrics : bundled?.metrics || [],
    outcomes:
      doc.outcomes && doc.outcomes.length > 0 ? doc.outcomes : bundled?.outcomes || [],
    media: {
      src: doc.imageUrl || bundled?.media.src,
      alt: doc.imageAlt || bundled?.media.alt || doc.title,
      caption: bundled?.media.caption,
      fit: !doc.imageUrl ? bundled?.media.fit : undefined,
      bgColor: !doc.imageUrl ? bundled?.media.bgColor : undefined,
      specimenTheme: !doc.imageUrl ? bundled?.media.specimenTheme || 'workflow' : undefined,
      specimenCode: !doc.imageUrl ? bundled?.media.specimenCode || doc.code : undefined,
      specimenLabel: !doc.imageUrl ? bundled?.media.specimenLabel || doc.shortTitle : undefined,
    },
    featured: doc.featured ?? bundled?.featured,
    linkedWebBuildId: bundled?.linkedWebBuildId,
    linkedProductId: bundled?.linkedProductId,
    seoTitle: doc.seoTitle || bundled?.seoTitle,
    seoDescription: doc.seoDescription || bundled?.seoDescription,
    seoKeywords: doc.seoKeywords || bundled?.seoKeywords,
    directAnswer: doc.directAnswer || bundled?.directAnswer,
    entityNames: doc.entityNames || bundled?.entityNames,
    canonicalUrl: doc.canonicalUrl || bundled?.canonicalUrl,
    jsonLdType: doc.jsonLdType || bundled?.jsonLdType,
    faqText: doc.faqText || bundled?.faqText,
    robotsIndex: doc.robotsIndex,
    fromDatabase: true,
  };
}

function mapCmsBlogPost(doc: BlogCmsRecord): MergedBlogPost {
  const bundled = BLOG_POSTS.find((p) => p.slug === doc.slug);
  const parsedSections = parseBlogSectionsText(doc.sectionsText);
  return {
    slug: doc.slug,
    code: doc.code || bundled?.code || 'BLG',
    title: doc.title || bundled?.title || doc.slug,
    category: doc.category || bundled?.category || 'seo-ai',
    categoryLabel: doc.categoryLabel || bundled?.categoryLabel || 'Article',
    publishedDate: doc.publishedDate || bundled?.publishedDate || '2026',
    readTime: doc.readTime || bundled?.readTime || '5 min read',
    excerpt: doc.excerpt || bundled?.excerpt || '',
    media: {
      src: doc.imageUrl || bundled?.media.src,
      alt: doc.imageAlt || bundled?.media.alt || doc.title,
      caption: bundled?.media.caption,
      specimenTheme: !doc.imageUrl ? bundled?.media.specimenTheme || 'search' : undefined,
      specimenCode: !doc.imageUrl ? bundled?.media.specimenCode || doc.code : undefined,
      specimenLabel: !doc.imageUrl ? bundled?.media.specimenLabel || doc.categoryLabel : undefined,
    },
    keyTakeaways:
      doc.keyTakeaways && doc.keyTakeaways.length > 0
        ? doc.keyTakeaways
        : bundled?.keyTakeaways || [],
    sections: parsedSections.length > 0 ? parsedSections : bundled?.sections || [],
    featured: doc.featured ?? bundled?.featured,
    seoTitle: doc.seoTitle,
    seoDescription: doc.seoDescription,
    seoKeywords: doc.seoKeywords,
    directAnswer: doc.directAnswer,
    entityNames: doc.entityNames,
    canonicalUrl: doc.canonicalUrl,
    jsonLdType: doc.jsonLdType,
    faqText: doc.faqText,
    robotsIndex: doc.robotsIndex,
    fromDatabase: true,
  };
}

export function CmsProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [cmsLoaded, setCmsLoaded] = useState(false);
  const [siteSettings, setSiteSettings] = useState<SiteSettingsRecord>(SITE_SETTINGS_DEFAULT);
  const [pageSeoList, setPageSeoList] = useState<PageSeoRecord[]>(PAGE_SEO_DEFAULTS);
  const [portfolioRecords, setPortfolioRecords] = useState<PortfolioCmsRecord[]>([]);
  const [caseStudyRecords, setCaseStudyRecords] = useState<CaseStudyCmsRecord[]>([]);
  const [blogRecords, setBlogRecords] = useState<BlogCmsRecord[]>([]);
  const [liveEdits, setLiveEdits] = useState<Record<string, LiveEditRecord>>({});
  const [liveEditMode, setLiveEditModeState] = useState(false);

  const setAdminAuthenticated = useCallback((next: boolean) => {
    setIsAdmin(next);
    if (!next) setLiveEditModeState(false);
  }, []);

  const refreshAuthSession = useCallback(async () => {
    try {
      const session = await getAdminSession();
      setAdminAuthenticated(Boolean(session.authenticated));
      return Boolean(session.authenticated);
    } catch {
      setAdminAuthenticated(false);
      return false;
    } finally {
      setAuthReady(true);
    }
  }, [setAdminAuthenticated]);

  useEffect(() => {
    void refreshAuthSession();
  }, [refreshAuthSession]);

  const reloadCms = useCallback(async () => {
    try {
      const bundle = await fetchPublicCmsBundle();
      setSiteSettings(bundle.settings);
      if (bundle.pageSeo.length > 0) {
        const merged = new Map<string, PageSeoRecord>();
        for (const def of PAGE_SEO_DEFAULTS) merged.set(def.pageKey, def);
        for (const p of bundle.pageSeo) merged.set(p.pageKey, p);
        setPageSeoList(Array.from(merged.values()));
      } else {
        setPageSeoList(PAGE_SEO_DEFAULTS);
      }
      setPortfolioRecords(bundle.portfolioItems);
      setCaseStudyRecords(bundle.caseStudies);
      setBlogRecords(bundle.blogPosts);
      const editMap: Record<string, LiveEditRecord> = {};
      for (const e of bundle.liveEdits) editMap[e.key] = e;
      setLiveEdits(editMap);
    } catch {
      // Keep bundled defaults visible if API is temporarily unreachable
    } finally {
      setCmsLoaded(true);
    }
  }, []);

  useEffect(() => {
    void reloadCms();
  }, [reloadCms]);

  const pageSeoMap = useMemo(() => {
    const map: Record<string, PageSeoRecord> = {};
    for (const p of pageSeoList) map[p.pageKey] = p;
    return map;
  }, [pageSeoList]);

  const portfolioBuilds = useMemo<WebBuildItem[]>(() => {
    const byId = new Map<string, WebBuildItem>();
    for (const b of WEB_BUILDS) byId.set(b.id, b);
    const sorted = [...portfolioRecords].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    for (const rec of sorted) {
      const existing = byId.get(rec.id);
      byId.set(rec.id, {
        id: rec.id,
        code: rec.code,
        title: rec.title,
        url: rec.url || existing?.url || '',
        category: rec.category,
        categoryLabel: rec.categoryLabel,
        period: existing?.period || '2026',
        scope: rec.scope || existing?.scope || '',
        description: rec.description,
        stackOrNotes: existing?.stackOrNotes || rec.entityNames || rec.seoKeywords || rec.scope || '',
      });
    }
    return Array.from(byId.values());
  }, [portfolioRecords]);

  const caseStudies = useMemo<MergedCaseStudy[]>(() => {
    const map = new Map<string, MergedCaseStudy>();
    for (const c of CASE_STUDIES) map.set(c.slug, { ...c, fromDatabase: false });
    for (const doc of caseStudyRecords) {
      map.set(doc.slug, mapCmsCaseStudy(doc));
    }
    return Array.from(map.values());
  }, [caseStudyRecords]);

  const blogPosts = useMemo<MergedBlogPost[]>(() => {
    const map = new Map<string, MergedBlogPost>();
    for (const p of BLOG_POSTS) map.set(p.slug, { ...p, fromDatabase: false });
    for (const doc of blogRecords) {
      map.set(doc.slug, mapCmsBlogPost(doc));
    }
    return Array.from(map.values());
  }, [blogRecords]);

  const getLiveText = useCallback(
    (key: string, fallback: string) => {
      const hit = liveEdits[key];
      return hit && hit.value.trim().length > 0 ? hit.value : fallback;
    },
    [liveEdits],
  );

  const saveLiveText = useCallback(
    async (edit: { key: string; page: string; label: string; value: string }) => {
      if (!isAdmin) throw new Error('Admin access required.');
      await upsertLiveEdit(edit);
      setLiveEdits((prev) => ({
        ...prev,
        [edit.key]: {
          ...edit,
          updatedAt: new Date().toISOString(),
          updatedBy: 'admin',
        },
      }));
    },
    [isAdmin],
  );

  const resetLiveText = useCallback(
    async (key: string) => {
      if (!isAdmin) throw new Error('Admin access required.');
      await deleteLiveEdit(key);
      setLiveEdits((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    },
    [isAdmin],
  );

  const setLiveEditMode = useCallback(
    (next: boolean) => {
      if (next && !isAdmin) return;
      setLiveEditModeState(next);
    },
    [isAdmin],
  );

  const value = useMemo<CmsContextValue>(
    () => ({
      authReady,
      isAdmin,
      setAdminAuthenticated,
      refreshAuthSession,
      cmsLoaded,
      siteSettings,
      pageSeoMap,
      portfolioBuilds,
      portfolioRecords,
      caseStudies,
      blogPosts,
      liveEdits,
      liveEditMode,
      setLiveEditMode,
      getLiveText,
      saveLiveText,
      resetLiveText,
      reloadCms,
    }),
    [
      authReady,
      isAdmin,
      setAdminAuthenticated,
      refreshAuthSession,
      cmsLoaded,
      siteSettings,
      pageSeoMap,
      portfolioBuilds,
      portfolioRecords,
      caseStudies,
      blogPosts,
      liveEdits,
      liveEditMode,
      setLiveEditMode,
      getLiveText,
      saveLiveText,
      resetLiveText,
      reloadCms,
    ],
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCms must be used inside CmsProvider');
  }
  return ctx;
}
