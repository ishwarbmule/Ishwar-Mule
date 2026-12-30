import { Printer } from 'lucide-react';
import { PROFILE } from '@/src/lib/resume-data';
import { Button } from '@/src/components/ui/button';
import { VariantSwitcher, type HomeVariant } from '@/src/components/VariantSwitcher';
import { V1A4PaperSheet } from '@/src/components/V1A4PaperSheet';
import { SiteHeader } from '@/src/components/SiteHeader';
import { SiteFooter } from '@/src/components/SiteFooter';
import type { RouteMatch } from '@/src/lib/router';

interface HomepageV1A4Props {
  route: RouteMatch;
  onNavigate: (path: string) => void;
  onSwitchVariant: (next: HomeVariant) => void;
}

export function HomepageV1A4({ route, onNavigate, onSwitchVariant }: HomepageV1A4Props) {
  return (
    <div className="no-print min-h-screen bg-[#e8e8e5] text-[#111111] flex flex-col">
      <SiteHeader
        route={route}
        onNavigate={onNavigate}
        pdfVariant="v1-a4"
        pdfLabel="Download A4 PDF"
      />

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

      <SiteFooter
        onNavigate={onNavigate}
        onOpenA4Copy={() => onSwitchVariant('v1-a4')}
      />
    </div>
  );
}
