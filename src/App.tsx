import { useEffect, useState } from 'react';
import { PROFILE, type ProductSpecId } from '@/src/lib/resume-data';
import { TitleBlock } from '@/src/components/TitleBlock';
import { ResumeSheetView } from '@/src/components/ResumeSheetView';
import { BlueprintSheets } from '@/src/components/BlueprintSheets';
import { WebPortfolioView } from '@/src/components/WebPortfolioView';
import { ProductSpecDialog } from '@/src/components/ProductSpecDialog';
import { PrintResumeDocument } from '@/src/components/PrintResumeDocument';
import { HomepageV1A4 } from '@/src/components/HomepageV1A4';
import { DownloadPdfButton } from '@/src/components/DownloadPdfButton';
import { VariantSwitcher, type HomeVariant } from '@/src/components/VariantSwitcher';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/src/components/ui/tabs';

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
  const [homeVariant, setHomeVariant] = useState<HomeVariant>(getInitialVariant);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('resume');
  const [selectedSpec, setSelectedSpec] = useState<ProductSpecId | null>(null);

  useEffect(() => {
    window.localStorage.setItem(VARIANT_STORAGE_KEY, homeVariant);
  }, [homeVariant]);

  const switchVariant = (next: HomeVariant) => {
    setHomeVariant(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Dedicated exact 2-page A4 monochrome layout for printing & PDF export */}
      <PrintResumeDocument />

      {homeVariant === 'v1-a4' ? (
        <HomepageV1A4 onSwitchVariant={switchVariant} />
      ) : (
        <div className="no-print min-h-screen bg-white text-[#111111] flex flex-col">
          {/* Top Bar Contract: exactly 3 zones (Brand, 4 single-line links, 1 primary action) */}
          <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#111111]">
            <div className="max-w-[1220px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
              <a
                href="#summary"
                onClick={() => setActiveTab('resume')}
                className="font-mono text-sm font-semibold tracking-tight text-[#111111] whitespace-nowrap shrink-0"
              >
                {PROFILE.fullName.toUpperCase()}
              </a>

              <nav
                aria-label="Primary sections"
                className="hidden md:flex items-center gap-6 text-xs font-medium text-[#525252]"
              >
                <button
                  type="button"
                  onClick={() => setActiveTab('resume')}
                  className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    activeTab === 'resume'
                      ? 'text-[#111111] underline underline-offset-4'
                      : 'hover:text-[#111111]'
                  }`}
                >
                  Resume
                </button>
                <a
                  href="#experience"
                  onClick={() => setActiveTab('resume')}
                  className="whitespace-nowrap shrink-0 hover:text-[#111111] transition-colors"
                >
                  Experience
                </a>
                <button
                  type="button"
                  onClick={() => setActiveTab('blueprints')}
                  className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    activeTab === 'blueprints'
                      ? 'text-[#111111] underline underline-offset-4'
                      : 'hover:text-[#111111]'
                  }`}
                >
                  Blueprints
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('portfolio')}
                  className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    activeTab === 'portfolio'
                      ? 'text-[#111111] underline underline-offset-4'
                      : 'hover:text-[#111111]'
                  }`}
                >
                  Web Builds
                </button>
              </nav>

              <DownloadPdfButton variant="v1" size="sm" />
            </div>
          </header>

          {/* Main Sheet Container */}
          <main className="flex-1 max-w-[1220px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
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
          </main>

          {/* Drafting Sheet Footer */}
          <footer className="border-t border-[#111111] bg-[#fafafa] mt-8">
            <div className="max-w-[1220px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono text-[11px] text-[#525252]">
              <span>
                {PROFILE.periodLabel} · {PROFILE.fullName} · {PROFILE.docNumber}
              </span>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <button
                  type="button"
                  onClick={() => switchVariant('v1-a4')}
                  className="hover:text-[#111111] underline underline-offset-4 cursor-pointer"
                >
                  V1 Copy · A4 (2 Pages)
                </button>
                <a href={`mailto:${PROFILE.email}`} className="hover:text-[#111111] hover:underline">
                  {PROFILE.email}
                </a>
              </div>
            </div>
          </footer>
        </div>
      )}

      {/* Technical Specification Modal */}
      <ProductSpecDialog
        productId={selectedSpec}
        onClose={() => setSelectedSpec(null)}
      />
    </>
  );
}
