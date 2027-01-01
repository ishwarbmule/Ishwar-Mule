import { useCallback, useEffect, useMemo, useState } from 'react';
import { PROFILE, type ProductSpecId } from '@/src/lib/resume-data';
import { parseRoute } from '@/src/lib/router';
import { CmsProvider } from '@/src/lib/cms-context';
import { SeoHead } from '@/src/components/SeoHead';
import { LiveEditToolbar } from '@/src/components/LiveEditToolbar';
import { TitleBlock } from '@/src/components/TitleBlock';
import { ResumeSheetView } from '@/src/components/ResumeSheetView';
import { BlueprintSheets } from '@/src/components/BlueprintSheets';
import { WebPortfolioView } from '@/src/components/WebPortfolioView';
import { ProductSpecDialog } from '@/src/components/ProductSpecDialog';
import { PrintResumeDocument } from '@/src/components/PrintResumeDocument';
import { HomepageV1A4 } from '@/src/components/HomepageV1A4';
import { VariantSwitcher, type HomeVariant } from '@/src/components/VariantSwitcher';
import { SiteHeader } from '@/src/components/SiteHeader';
import { SiteFooter } from '@/src/components/SiteFooter';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/src/components/ui/tabs';
import { PortfolioPage } from '@/src/pages/PortfolioPage';
import { CaseStudiesPage } from '@/src/pages/CaseStudiesPage';
import { CaseStudyDetailPage } from '@/src/pages/CaseStudyDetailPage';
import { BlogPage } from '@/src/pages/BlogPage';
import { BlogDetailPage } from '@/src/pages/BlogDetailPage';
import { ContactPage } from '@/src/pages/ContactPage';
import { PrivacyPolicyPage } from '@/src/pages/PrivacyPolicyPage';
import { TermsPage } from '@/src/pages/TermsPage';
import { AdminPage } from '@/src/pages/AdminPage';
import { BrandKitPage } from '@/src/pages/BrandKitPage';
import { NotFoundPage } from '@/src/pages/NotFoundPage';

type WorkspaceTab = 'resume' | 'blueprints' | 'portfolio';

const VARIANT_STORAGE_KEY = 'resume-home-variant';

function getInitialVariant(): HomeVariant {
  if (typeof window === 'undefined') {
    return 'v1';
  }
  const param = new URLSearchParams(window.location.search).get('home');
  if (param === '1' || param === 'v1') {
    return 'v1';
  }
  if (param === '1a4' || param === 'a4' || param === 'v1-a4') {
    return 'v1-a4';
  }
  const saved = window.localStorage.getItem(VARIANT_STORAGE_KEY);
  if (saved === 'v1' || saved === 'v1-a4') {
    return saved;
  }
  return 'v1';
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/',
  );
  const [homeVariant, setHomeVariant] = useState<HomeVariant>(getInitialVariant);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('resume');
  const [selectedSpec, setSelectedSpec] = useState<ProductSpecId | null>(null);

  const route = useMemo(() => parseRoute(pathname), [pathname]);

  useEffect(() => {
    window.localStorage.setItem(VARIANT_STORAGE_KEY, homeVariant);
  }, [homeVariant]);

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Dynamic head tags, canonical URLs, verification tokens, and JSON-LD are managed by <SeoHead />.

  const navigate = useCallback((nextPath: string) => {
    if (typeof window === 'undefined') return;
    const normalized = nextPath.startsWith('/') ? nextPath : `/${nextPath}`;
    if (window.location.pathname !== normalized || window.location.search) {
      window.history.pushState({}, '', normalized);
    }
    setPathname(normalized.split('?')[0]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const switchVariant = useCallback((next: HomeVariant) => {
    setHomeVariant(next);
    if (typeof window !== 'undefined' && window.location.pathname !== '/') {
      window.history.pushState({}, '', next === 'v1-a4' ? '/?home=1a4' : '/');
      setPathname('/');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const showV1A4 = route.page === 'home' && homeVariant === 'v1-a4';

  if (route.page === 'admin') {
    return (
      <CmsProvider>
        <SeoHead route={route} />
        <AdminPage onNavigate={navigate} />
      </CmsProvider>
    );
  }

  if (route.page === 'brandkit') {
    return (
      <CmsProvider>
        <SeoHead route={route} />
        <BrandKitPage onNavigate={navigate} />
      </CmsProvider>
    );
  }

  return (
    <CmsProvider>
      <SeoHead route={route} />
      {/* Dedicated exact 2-page A4 monochrome layout for printing & PDF export */}
      <PrintResumeDocument />

      {showV1A4 ? (
        <HomepageV1A4
          route={route}
          onNavigate={navigate}
          onSwitchVariant={switchVariant}
        />
      ) : (
        <div className="no-print min-h-screen bg-white text-[#111111] flex flex-col">
          <SiteHeader route={route} onNavigate={navigate} />

          <main className="flex-1 max-w-[1220px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
            {route.page === 'home' && (
              <>
                <TitleBlock />

                <Tabs
                  value={activeTab}
                  onValueChange={(value) => setActiveTab(value as WorkspaceTab)}
                  className="w-full"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <TabsList aria-label="Resume view switch">
                      <TabsTrigger value="resume">Resume Sheet</TabsTrigger>
                      <TabsTrigger value="blueprints">System Blueprints</TabsTrigger>
                      <TabsTrigger value="portfolio">Web Portfolio (6)</TabsTrigger>
                    </TabsList>

                    <div className="flex flex-wrap items-center gap-4">
                      <span className="font-mono text-[11px] text-[#666666]">
                        Scale 1:1 · {PROFILE.revision}
                      </span>
                      <VariantSwitcher value="v1" onChange={switchVariant} />
                    </div>
                  </div>

                  <TabsContent value="resume">
                    <ResumeSheetView
                      onOpenSpec={setSelectedSpec}
                      onJumpToBlueprints={() => setActiveTab('blueprints')}
                    />
                  </TabsContent>

                  <TabsContent value="blueprints">
                    <BlueprintSheets onOpenSpec={setSelectedSpec} />
                  </TabsContent>

                  <TabsContent value="portfolio">
                    <WebPortfolioView />
                  </TabsContent>
                </Tabs>
              </>
            )}

            {route.page === 'portfolio' && <PortfolioPage onNavigate={navigate} />}
            {route.page === 'case-studies' && <CaseStudiesPage onNavigate={navigate} />}
            {route.page === 'case-study-detail' && (
              <CaseStudyDetailPage slug={route.slug} onNavigate={navigate} />
            )}
            {route.page === 'blog' && <BlogPage onNavigate={navigate} />}
            {route.page === 'blog-detail' && (
              <BlogDetailPage slug={route.slug} onNavigate={navigate} />
            )}
            {route.page === 'contact' && <ContactPage />}
            {route.page === 'privacy' && <PrivacyPolicyPage />}
            {route.page === 'terms' && <TermsPage />}
            {route.page === 'not-found' && (
              <NotFoundPage path={route.path} onNavigate={navigate} />
            )}
          </main>

          <SiteFooter
            onNavigate={navigate}
            onOpenA4Copy={() => switchVariant('v1-a4')}
          />
        </div>
      )}

      <LiveEditToolbar onNavigate={navigate} />

      {/* Technical Specification Modal */}
      <ProductSpecDialog
        productId={selectedSpec}
        onClose={() => setSelectedSpec(null)}
      />
    </CmsProvider>
  );
}
