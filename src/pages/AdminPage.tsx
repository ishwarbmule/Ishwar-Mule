import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Globe,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Pencil,
  RefreshCw,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { WEB_BUILDS } from '@/src/lib/resume-data';
import { BLOG_POSTS, CASE_STUDIES } from '@/src/lib/site-content';
import {
  fetchAllBlogPostsAdmin,
  fetchAllCaseStudiesAdmin,
  fetchAllPortfolioItemsAdmin,
  fetchIndexingLogAdmin,
  fetchLeadsAdmin,
  getAdminSession,
  loginAdminPassword,
  logoutAdminPassword,
  refreshServerSeoCache,
  setupAdminPassword,
} from '@/src/lib/cms-store';
import { useCms } from '@/src/lib/cms-context';
import {
  ADMIN_ROUTE_PATH,
  type BlogCmsRecord,
  type CaseStudyCmsRecord,
  type IndexingLogRecord,
  type LeadRecord,
  type PortfolioCmsRecord,
} from '@/src/lib/seo-engine';
import { AdminLeadsTab } from '@/src/components/admin/AdminLeadsTab';
import { AdminPortfolioTab } from '@/src/components/admin/AdminPortfolioTab';
import { AdminCaseStudiesTab } from '@/src/components/admin/AdminCaseStudiesTab';
import { AdminBlogsTab } from '@/src/components/admin/AdminBlogsTab';
import { AdminSeoTab } from '@/src/components/admin/AdminSeoTab';
import { AdminLiveEditTab } from '@/src/components/admin/AdminLiveEditTab';
import { cn } from '@/src/lib/utils';

type AdminTab = 'overview' | 'leads' | 'portfolio' | 'case-studies' | 'blogs' | 'seo' | 'live-edit';

interface AdminPageProps {
  onNavigate: (path: string) => void;
}

const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'leads', label: 'Leads CRM', icon: Users },
  { id: 'portfolio', label: 'Portfolio', icon: Briefcase },
  { id: 'case-studies', label: 'Case Studies', icon: FileText },
  { id: 'blogs', label: 'Blog & Newsroom', icon: BookOpen },
  { id: 'seo', label: 'SEO & Indexing', icon: Globe },
  { id: 'live-edit', label: 'Live Edit', icon: Pencil },
];

export function AdminPage({ onNavigate }: AdminPageProps) {
  const {
    authReady,
    user,
    isAdmin,
    signInWithGoogle,
    signOutUser,
    reloadCms,
    getIdToken,
    siteSettings,
  } = useCms();

  // Layer 1: Password session state
  const [sessionReady, setSessionReady] = useState(false);
  const [pwUnlocked, setPwUnlocked] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [passwordSource, setPasswordSource] = useState<'env' | 'session-setup' | 'unset'>('unset');
  const [cloudinaryConfigured, setCloudinaryConfigured] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmInput, setConfirmInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Dashboard state
  const [tab, setTab] = useState<AdminTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [portfolioItems, setPortfolioItems] = useState<PortfolioCmsRecord[]>([]);
  const [caseStudies, setCaseStudies] = useState<CaseStudyCmsRecord[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogCmsRecord[]>([]);
  const [indexingLogs, setIndexingLogs] = useState<IndexingLogRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice((prev) => (prev === msg ? null : prev)), 5000);
  }, []);

  const checkSession = useCallback(async () => {
    try {
      const s = await getAdminSession();
      setPwUnlocked(s.authenticated);
      setNeedsSetup(s.needsSetup);
      setPasswordSource(s.passwordSource);
      setCloudinaryConfigured(s.cloudinaryConfigured);
    } catch {
      setPwUnlocked(false);
      setAuthError('Could not verify console session with the server.');
    } finally {
      setSessionReady(true);
    }
  }, []);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  const loadAdminData = useCallback(async () => {
    if (!pwUnlocked || !isAdmin) return;
    setLoading(true);
    setErr(null);
    try {
      const [leadRows, pRows, cRows, bRows, logRows] = await Promise.all([
        fetchLeadsAdmin(),
        fetchAllPortfolioItemsAdmin(),
        fetchAllCaseStudiesAdmin(),
        fetchAllBlogPostsAdmin(),
        fetchIndexingLogAdmin(),
      ]);
      setLeads(leadRows);
      setPortfolioItems(pRows);
      setCaseStudies(cRows);
      setBlogPosts(bRows);
      setIndexingLogs(logRows);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Could not load admin data.');
    } finally {
      setLoading(false);
    }
  }, [pwUnlocked, isAdmin]);

  useEffect(() => {
    if (pwUnlocked && authReady && isAdmin) {
      void loadAdminData();
    }
  }, [pwUnlocked, authReady, isAdmin, loadAdminData]);

  const syncServerSeo = useCallback(async () => {
    const token = await getIdToken();
    if (!token) return {};
    return refreshServerSeoCache(token);
  }, [getIdToken]);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (needsSetup) {
      if (passwordInput.trim().length < 10) {
        setAuthError('Choose a password of at least 10 characters.');
        return;
      }
      if (passwordInput !== confirmInput) {
        setAuthError('Passwords do not match.');
        return;
      }
      setAuthSubmitting(true);
      try {
        await setupAdminPassword(passwordInput);
        setPasswordInput('');
        setConfirmInput('');
        await checkSession();
        notify('Preview password saved. Set ADMIN_PANEL_PASSWORD in Settings > Secrets for permanent deployments.');
      } catch (error) {
        setAuthError(error instanceof Error ? error.message : 'Setup failed.');
      } finally {
        setAuthSubmitting(false);
      }
      return;
    }

    if (!passwordInput) {
      setAuthError('Enter your operations console password.');
      return;
    }
    setAuthSubmitting(true);
    try {
      await loginAdminPassword(passwordInput);
      setPasswordInput('');
      await checkSession();
    } catch (error) {
      const typed = error as Error & { needsSetup?: boolean };
      if (typed.needsSetup) setNeedsSetup(true);
      setAuthError(typed.message || 'Incorrect password.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLockAndSignOut = async () => {
    await logoutAdminPassword();
    if (user) await signOutUser();
    setPwUnlocked(false);
    setLeads([]);
    setPortfolioItems([]);
    setCaseStudies([]);
    setBlogPosts([]);
    setIndexingLogs([]);
    await checkSession();
  };

  const totalPortfolio = useMemo(() => {
    const ids = new Set<string>(WEB_BUILDS.map((b) => b.id.toLowerCase()));
    for (const p of portfolioItems) ids.add(p.id.toLowerCase());
    return ids.size;
  }, [portfolioItems]);

  const totalCases = useMemo(() => {
    const ids = new Set<string>(CASE_STUDIES.map((c) => c.slug.toLowerCase()));
    for (const c of caseStudies) ids.add(c.slug.toLowerCase());
    return ids.size;
  }, [caseStudies]);

  const totalBlogs = useMemo(() => {
    const ids = new Set<string>(BLOG_POSTS.map((b) => b.slug.toLowerCase()));
    for (const b of blogPosts) ids.add(b.slug.toLowerCase());
    return ids.size;
  }, [blogPosts]);

  const newLeadsCount = useMemo(
    () => leads.filter((l) => l.status === 'new').length,
    [leads],
  );

  const activeNav = NAV_ITEMS.find((n) => n.id === tab) || NAV_ITEMS[0];

  // Loading state
  if (!sessionReady) {
    return (
      <div className="min-h-screen bg-[#0c0d10] text-slate-200 flex items-center justify-center p-6">
        <div className="flex items-center gap-2.5 text-xs font-mono text-slate-400">
          <RefreshCw className="w-4 h-4 animate-spin" />
          Initializing Operations Console...
        </div>
      </div>
    );
  }

  // Layer 1: Password Gate
  if (!pwUnlocked) {
    return (
      <div className="min-h-screen bg-[#0c0d10] text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-xl border border-slate-800 bg-[#14161c] p-7 sm:p-8 shadow-2xl space-y-6">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center">
              <Lock className="w-4 h-4 text-slate-200" />
            </div>
            <div>
              <div className="font-mono text-[10.5px] tracking-wider uppercase text-slate-400">
                PRIVATE CONSOLE · NOINDEX
              </div>
              <h1 className="text-xl font-semibold tracking-tight text-white mt-1">
                {needsSetup ? 'Set Console Password' : 'Operations Console Sign-In'}
              </h1>
              <p className="text-xs text-slate-400 leading-relaxed mt-1.5">
                {needsSetup
                  ? 'No ADMIN_PANEL_PASSWORD secret is configured yet. Create a temporary password (10+ characters) for this session, or set ADMIN_PANEL_PASSWORD in Settings > Secrets for permanent deployments.'
                  : 'Enter your operations password to access the CMS, lead pipeline, Cloudinary media uploader, and SEO controls.'}
              </p>
            </div>
          </div>

          <form onSubmit={(e) => void handlePasswordSubmit(e)} className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-[11px] font-medium text-slate-300">
                {needsSetup ? 'New Console Password' : 'Console Password'}
              </span>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoFocus
                  autoComplete={needsSetup ? 'new-password' : 'current-password'}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder={needsSetup ? 'Minimum 10 characters' : 'Enter password'}
                  className="w-full h-10 pl-3 pr-10 rounded-lg border border-slate-700 bg-[#0c0d10] text-sm text-white placeholder:text-slate-500 focus:border-slate-400 focus:outline-none"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            {needsSetup && (
              <label className="block space-y-1.5">
                <span className="text-[11px] font-medium text-slate-300">Confirm Password</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  value={confirmInput}
                  onChange={(e) => setConfirmInput(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full h-10 px-3 rounded-lg border border-slate-700 bg-[#0c0d10] text-sm text-white placeholder:text-slate-500 focus:border-slate-400 focus:outline-none"
                />
              </label>
            )}

            {authError && (
              <div role="alert" className="rounded-lg border border-rose-900/70 bg-rose-950/60 px-3 py-2 text-xs text-rose-200">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full h-10 rounded-lg bg-white text-slate-950 text-xs font-semibold hover:bg-slate-200 transition-colors cursor-pointer disabled:opacity-50"
            >
              {authSubmitting
                ? needsSetup
                  ? 'Saving Password...'
                  : 'Verifying...'
                : needsSetup
                  ? 'Set Password & Unlock'
                  : 'Unlock Console'}
            </button>
          </form>

          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
            <span className="font-mono">{ADMIN_ROUTE_PATH}</span>
            <span>Excluded from SEO &amp; sitemap</span>
          </div>
        </div>
      </div>
    );
  }

  // Layer 2: Verified Google Admin Sign-In for Firestore + Cloudinary
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#f4f5f7] text-slate-700 flex items-center justify-center p-6">
        <div className="flex items-center gap-2 text-xs font-mono">
          <RefreshCw className="w-4 h-4 animate-spin" />
          Checking administrator session...
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#f4f5f7] text-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-7 sm:p-8 shadow-sm space-y-5 text-center">
          <div className="w-11 h-11 rounded-lg bg-slate-900 text-white flex items-center justify-center mx-auto">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <div className="font-mono text-[10.5px] uppercase tracking-wider text-slate-500">
              {user ? 'UNAUTHORIZED ACCOUNT' : 'STEP 2 OF 2 · DATA ACCESS'}
            </div>
            <h1 className="text-lg font-semibold text-slate-900">
              {user ? 'Switch Google Account' : 'Verify Administrator Google Account'}
            </h1>
            <p className="text-xs text-slate-500 leading-relaxed">
              {user
                ? `Signed in as ${user.email}. Only the verified site administrator can read leads, write CMS records, or upload media to Cloudinary.`
                : 'Console unlocked. Sign in with the verified administrator Google account to load Firestore leads, edit content, and upload images to Cloudinary.'}
            </p>
          </div>

          <div className="space-y-2.5">
            {!user ? (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="w-full h-10 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
              >
                Sign in with Google
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="w-full h-10 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
              >
                Sign out of Google
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleLockAndSignOut()}
              className="w-full h-9 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Lock Console
            </button>
          </div>
        </div>
      </div>
    );
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0f1115] text-slate-300">
      <div className="h-14 px-5 border-b border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-md bg-white text-slate-950 font-mono font-bold text-xs flex items-center justify-center shrink-0">
            IM
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate">Ops Console</div>
            <div className="text-[10px] font-mono text-slate-400 truncate">CMS &amp; Growth CRM</div>
          </div>
        </div>
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1 text-slate-400 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav aria-label="Console navigation" className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          const badge =
            item.id === 'leads' && newLeadsCount > 0
              ? String(newLeadsCount)
              : item.id === 'portfolio'
                ? String(totalPortfolio)
                : item.id === 'case-studies'
                  ? String(totalCases)
                  : item.id === 'blogs'
                    ? String(totalBlogs)
                    : null;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setMobileMenuOpen(false);
              }}
              className={cn(
                'w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer',
                active
                  ? 'bg-white text-slate-950'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white',
              )}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {badge && (
                <span
                  className={cn(
                    'font-mono text-[10px] px-1.5 py-0.5 rounded tabular',
                    active ? 'bg-slate-900 text-white' : 'bg-slate-800 text-slate-300',
                  )}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-800 space-y-2 shrink-0">
        <div className="px-2.5 py-2 rounded-md bg-slate-900/90 border border-slate-800">
          <div className="text-[10px] font-mono text-slate-400 uppercase">Signed In</div>
          <div className="text-[11px] font-medium text-white truncate mt-0.5">{user.email}</div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
        >
          <span>View Live Site</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => void handleLockAndSignOut()}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium text-rose-300 hover:bg-rose-950/60 hover:text-rose-200 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Lock &amp; Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f4f5f7] text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 border-r border-slate-800 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative w-64 max-w-[82vw] h-full shadow-2xl">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean SaaS Top Bar */}
        <header className="sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 rounded-md border border-slate-200 hover:bg-slate-50 cursor-pointer"
            >
              <Menu className="w-4 h-4 text-slate-700" />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm font-semibold text-slate-900 truncate">{activeNav.label}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-slate-200 bg-white text-[11px] font-medium text-slate-700 hover:bg-slate-50"
            >
              <Globe className="w-3.5 h-3.5" />
              sitemap.xml
            </a>
            <button
              type="button"
              disabled={loading}
              onClick={() => void loadAdminData()}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-slate-900 text-white text-[11px] font-medium hover:bg-slate-800 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={cn('w-3.5 h-3.5', loading && 'animate-spin')} />
              <span className="hidden sm:inline">Refresh Data</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 space-y-5 max-w-[1440px] w-full mx-auto">
          {notice && (
            <div
              role="status"
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800"
            >
              {notice}
            </div>
          )}

          {err && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700"
            >
              {err}
            </div>
          )}

          {tab === 'overview' && (
            <div className="space-y-5">
              {/* KPI Strip */}
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                  {
                    label: 'Total Leads',
                    value: leads.length,
                    sub: `${newLeadsCount} awaiting reply`,
                    target: 'leads' as AdminTab,
                  },
                  {
                    label: 'Portfolio Builds',
                    value: totalPortfolio,
                    sub: `${portfolioItems.length} DB overrides/custom`,
                    target: 'portfolio' as AdminTab,
                  },
                  {
                    label: 'Case Studies',
                    value: totalCases,
                    sub: `${caseStudies.length} DB overrides/custom`,
                    target: 'case-studies' as AdminTab,
                  },
                  {
                    label: 'Blog Articles',
                    value: totalBlogs,
                    sub: `${blogPosts.length} DB overrides/custom`,
                    target: 'blogs' as AdminTab,
                  },
                ].map((kpi) => (
                  <button
                    key={kpi.label}
                    type="button"
                    onClick={() => setTab(kpi.target)}
                    className="text-left rounded-lg border border-slate-200 bg-white p-5 shadow-xs hover:border-slate-400 transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-medium text-slate-500">{kpi.label}</div>
                    <div className="text-3xl font-semibold tracking-tight text-slate-900 tabular mt-2">
                      {kpi.value}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">{kpi.sub}</div>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-[1.5fr_1fr] gap-5">
                {/* Recent Leads */}
                <section className="rounded-lg border border-slate-200 bg-white shadow-xs overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-slate-900">Recent Inquiries</h2>
                    <button
                      type="button"
                      onClick={() => setTab('leads')}
                      className="text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      Open CRM
                    </button>
                  </div>
                  {leads.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500">
                      No leads submitted yet. New entries from /contact appear here automatically.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {leads.slice(0, 5).map((lead) => (
                        <div key={lead.id} className="px-5 py-3 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-slate-900 truncate">{lead.name}</div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {lead.topic} · {lead.email}
                            </div>
                          </div>
                          <span className="shrink-0 font-mono text-[10px] uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                            {lead.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Readiness Checklist */}
                <section className="rounded-lg border border-slate-200 bg-white shadow-xs p-5 space-y-4">
                  <h2 className="text-sm font-semibold text-slate-900">Workspace Readiness</h2>
                  <div className="space-y-3 text-xs">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-medium text-slate-900">Password Protection</div>
                        <div className="text-[11px] text-slate-500">
                          {passwordSource === 'env'
                            ? 'Managed via ADMIN_PANEL_PASSWORD secret.'
                            : 'Using preview session password. Set ADMIN_PANEL_PASSWORD for production.'}
                        </div>
                      </div>
                      <CheckCircle2
                        className={cn(
                          'w-4 h-4 shrink-0 mt-0.5',
                          passwordSource === 'env' ? 'text-emerald-600' : 'text-amber-500',
                        )}
                      />
                    </div>

                    <div className="flex items-start justify-between gap-3 pt-2.5 border-t border-slate-100">
                      <div>
                        <div className="font-medium text-slate-900">Cloudinary Direct Upload</div>
                        <div className="text-[11px] text-slate-500">
                          {cloudinaryConfigured
                            ? 'Signed server-side uploads ready.'
                            : 'Add CLOUDINARY_CLOUD_NAME, API_KEY, and API_SECRET in Secrets.'}
                        </div>
                      </div>
                      <CheckCircle2
                        className={cn(
                          'w-4 h-4 shrink-0 mt-0.5',
                          cloudinaryConfigured ? 'text-emerald-600' : 'text-amber-500',
                        )}
                      />
                    </div>

                    <div className="flex items-start justify-between gap-3 pt-2.5 border-t border-slate-100">
                      <div>
                        <div className="font-medium text-slate-900">SEO &amp; AI Crawler Controls</div>
                        <div className="text-[11px] text-slate-500">
                          {siteSettings.allowAiCrawlers
                            ? 'AI crawlers enabled; admin route excluded from sitemap and robots.'
                            : 'AI crawlers blocked in robots.txt.'}
                        </div>
                      </div>
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                    </div>

                    <div className="flex items-start justify-between gap-3 pt-2.5 border-t border-slate-100">
                      <div>
                        <div className="font-medium text-slate-900">Private Route Isolation</div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {ADMIN_ROUTE_PATH} · noindex
                        </div>
                      </div>
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                    </div>
                  </div>
                </section>
              </div>
            </div>
          )}

          {tab === 'leads' && (
            <AdminLeadsTab leads={leads} onReload={loadAdminData} onNotify={notify} />
          )}
          {tab === 'portfolio' && (
            <AdminPortfolioTab
              items={portfolioItems}
              cloudinaryConfigured={cloudinaryConfigured}
              onReload={async () => {
                await loadAdminData();
                await reloadCms();
              }}
              onSyncSeo={async () => {
                await syncServerSeo();
              }}
              onNotify={notify}
            />
          )}
          {tab === 'case-studies' && (
            <AdminCaseStudiesTab
              items={caseStudies}
              cloudinaryConfigured={cloudinaryConfigured}
              onReload={async () => {
                await loadAdminData();
                await reloadCms();
              }}
              onSyncSeo={async () => {
                await syncServerSeo();
              }}
              onNotify={notify}
            />
          )}
          {tab === 'blogs' && (
            <AdminBlogsTab
              items={blogPosts}
              cloudinaryConfigured={cloudinaryConfigured}
              onReload={async () => {
                await loadAdminData();
                await reloadCms();
              }}
              onSyncSeo={async () => {
                await syncServerSeo();
              }}
              onNotify={notify}
            />
          )}
          {tab === 'seo' && (
            <AdminSeoTab
              logs={indexingLogs}
              cloudinaryConfigured={cloudinaryConfigured}
              onReloadLogs={loadAdminData}
              onSyncSeo={syncServerSeo}
              onNotify={notify}
            />
          )}
          {tab === 'live-edit' && (
            <AdminLiveEditTab onNavigate={onNavigate} onNotify={notify} />
          )}
        </main>
      </div>
    </div>
  );
}
