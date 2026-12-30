import { Printer } from 'lucide-react';
import { PROFILE } from '@/src/lib/resume-data';
import { Button } from '@/src/components/ui/button';
import { DownloadPdfButton } from '@/src/components/DownloadPdfButton';
import { VariantSwitcher, type HomeVariant } from '@/src/components/VariantSwitcher';
import { V1A4PaperSheet } from '@/src/components/V1A4PaperSheet';

interface HomepageV1A4Props {
  onSwitchVariant: (next: HomeVariant) => void;
}

export function HomepageV1A4({ onSwitchVariant }: HomepageV1A4Props) {
  return (
    <div className="no-print min-h-screen bg-[#e8e8e5] text-[#111111] flex flex-col">
      {/* Top Bar Contract: 3 clean zones (Brand, 4 single-line links, 1 primary action) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#111111]">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-6">
          <a
            href="#a4-page-1"
            className="font-mono text-sm font-semibold tracking-tight text-[#111111] whitespace-nowrap shrink-0"
          >
            {PROFILE.fullName.toUpperCase()} · A4
          </a>

          <nav
            aria-label="A4 sheet navigation"
            className="hidden md:flex items-center gap-6 text-xs font-medium text-[#525252]"
          >
            <a href="#a4-page-1" className="whitespace-nowrap shrink-0 hover:text-[#111111] transition-colors">
              Page 1
            </a>
            <a href="#a4-page-2" className="whitespace-nowrap shrink-0 hover:text-[#111111] transition-colors">
              Page 2
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 hover:text-[#111111] transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print A4
            </button>
            <button
              type="button"
              onClick={() => onSwitchVariant('v1')}
              className="whitespace-nowrap shrink-0 hover:text-[#111111] transition-colors cursor-pointer"
            >
              Back to V1
            </button>
          </nav>

          <DownloadPdfButton variant="v1-a4" label="Download A4 PDF" size="sm" />
        </div>
      </header>

      {/* Main Drafting Desk Surface */}
      <main className="flex-1 max-w-[1220px] w-full mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Quiet Utility Bar with Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="font-mono text-[11px] text-[#404040]">
            Version 1 Copy · ISO A4 Paper (210 × 297 mm) · 2 Pages · {PROFILE.revision}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => window.print()}
              className="bg-white border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white"
            >
              <Printer className="w-3.5 h-3.5" />
              Print 2 Pages
            </Button>
            <VariantSwitcher value="v1-a4" onChange={onSwitchVariant} />
          </div>
        </div>

        {/* Scrollable on small screens so literal A4 column geometry stays crisp */}
        <div className="overflow-x-auto pb-4">
          <div className="min-w-[794px]">
            <V1A4PaperSheet mode="screen" />
          </div>
        </div>
      </main>

      <footer className="border-t border-[#111111] bg-white mt-6">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono text-[11px] text-[#525252]">
          <span>{PROFILE.fullName} · A4 Paper Copy (2 Pages) · {PROFILE.docNumber}</span>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onSwitchVariant('v1')}
              className="hover:text-[#111111] underline underline-offset-4 cursor-pointer"
            >
              V1 · Interactive Spec
            </button>
            <a href={`mailto:${PROFILE.email}`} className="hover:text-[#111111] hover:underline">
              {PROFILE.email}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
