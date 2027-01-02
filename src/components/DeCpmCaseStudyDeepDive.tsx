import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Download,
  ExternalLink,
  FileText,
  Smartphone,
  Monitor,
  X,
} from 'lucide-react';
import {
  DE_CPM_ASSETS,
  DE_CPM_BEFORE_AFTER,
  DE_CPM_COMPOUND_EFFECTS,
  DE_CPM_CORE_CRISIS,
  DE_CPM_GALLERY_GROUPS,
  DE_CPM_PROBLEM_CATEGORIES,
  DE_CPM_SCREENSHOTS,
  type DeCpmDomainGroup,
  type DeCpmScreenshot,
  type DeCpmScreenshotGroup,
} from '@/src/lib/de-cpm-case-data';

export function DeCpmCaseStudyDeepDive() {
  const [domainFilter, setDomainFilter] = useState<'all' | DeCpmDomainGroup>('all');
  const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({
    '01': true,
    '02': true,
    '04': true,
    '06': true,
  });
  const [galleryFilter, setGalleryFilter] = useState<DeCpmScreenshotGroup | 'all-desktop'>('platform');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visibleCategories = useMemo(() => {
    if (domainFilter === 'all') return DE_CPM_PROBLEM_CATEGORIES;
    return DE_CPM_PROBLEM_CATEGORIES.filter((c) => c.group === domainFilter);
  }, [domainFilter]);

  const visibleScreenshots = useMemo<DeCpmScreenshot[]>(() => {
    if (galleryFilter === 'all-desktop') {
      return DE_CPM_SCREENSHOTS.filter((s) => s.device === 'desktop');
    }
    return DE_CPM_SCREENSHOTS.filter((s) => s.group === galleryFilter);
  }, [galleryFilter]);

  const toggleCategory = (num: string) => {
    setExpandedCats((prev) => ({ ...prev, [num]: !prev[num] }));
  };

  const expandAllVisible = () => {
    const next: Record<string, boolean> = { ...expandedCats };
    for (const c of visibleCategories) next[c.number] = true;
    setExpandedCats(next);
  };

  const collapseAllVisible = () => {
    const next: Record<string, boolean> = { ...expandedCats };
    for (const c of visibleCategories) next[c.number] = false;
    setExpandedCats(next);
  };

  const activeShot = lightboxIndex !== null ? visibleScreenshots[lightboxIndex] ?? null : null;

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % visibleScreenshots.length,
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + visibleScreenshots.length) % visibleScreenshots.length,
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, visibleScreenshots.length]);

  return (
    <div className="space-y-8">
      {/* Demo Pitch Deck & Download Bar */}
      <section className="dwg-frame bg-white p-6 md:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="font-mono text-[11px] text-[#525252]">
            ATTACHMENTS · DEMO PITCH DECK &amp; CASE STUDY PDF
          </div>
          <h2 className="text-lg font-semibold tracking-tight text-[#111111]">
            Download the 38-Slide Demo Presentation &amp; Square Case Study Deck
          </h2>
          <p className="text-xs md:text-sm text-[#404040] leading-relaxed">
            Every slide and screenshot in the presentation deck comes from the running DE-CPM software build, covering all 9 role portals, 47 working sections, and GST/Non-GST isolation.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href={DE_CPM_ASSETS.deckPdfUrl}
            download={DE_CPM_ASSETS.deckPdfFilename}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#111111] text-white hover:bg-[#262626] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Download Demo Pitch Deck (PDF)
          </a>
          <a
            href={DE_CPM_ASSETS.deckPdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium border border-[#111111] bg-white text-[#111111] hover:bg-[#f4f4f5] transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            View 38 Slides
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
          <a
            href={DE_CPM_ASSETS.linkedinPdfUrl}
            download={DE_CPM_ASSETS.linkedinPdfFilename}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium border border-[#111111] bg-[#fafafa] text-[#111111] hover:bg-[#f4f4f5] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Square Case Study PDF
          </a>
        </div>
      </section>

      {/* Core Operational Crisis & Quantified Leakage */}
      <section className="dwg-frame bg-white">
        <div className="p-6 md:p-8 border-b border-[#111111] space-y-3">
          <div className="font-mono text-[11px] text-[#525252]">{DE_CPM_CORE_CRISIS.eyebrow}</div>
          <h2 className="text-[clamp(1.35rem,2.4vw,1.95rem)] font-semibold tracking-tight leading-[1.15] text-[#111111] max-w-3xl text-balance">
            {DE_CPM_CORE_CRISIS.headline}
          </h2>
          <p className="text-sm text-[#404040] leading-[1.68] max-w-[74ch]">
            {DE_CPM_CORE_CRISIS.subhead}
          </p>
          <blockquote className="mt-4 border-l-2 border-[#111111] pl-4 py-1 text-sm font-medium text-[#111111] max-w-[70ch] bg-[#fafafa]">
            {DE_CPM_CORE_CRISIS.ultimateQuote}
          </blockquote>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 divide-x divide-y lg:divide-y-0 divide-[#111111] bg-[#fafafa]">
          {DE_CPM_CORE_CRISIS.impactStrip.map((item) => (
            <div key={item.label} className="p-4 space-y-0.5">
              <div className="font-mono text-[10px] text-[#666666]">{item.label.toUpperCase()}</div>
              <div className="font-mono text-base md:text-lg font-semibold text-[#111111] tabular">
                {item.value}
              </div>
              <div className="text-[11px] text-[#525252]">{item.note}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Complete 16-Category Problem Statement Matrix */}
      <section className="border border-[#111111] bg-white">
        <div className="p-6 md:p-8 border-b border-[#111111] space-y-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="font-mono text-[11px] text-[#525252]">
                PROBLEM STATEMENT INDEX · 16 CATEGORIES · 84 DOCUMENTED FAILURE POINTS
              </div>
              <h2 className="text-xl font-semibold tracking-tight text-[#111111]">
                Complete Operational, Financial &amp; Administrative Crisis
              </h2>
            </div>
            <div className="flex items-center gap-2 font-mono text-[11px]">
              <button
                type="button"
                onClick={expandAllVisible}
                className="px-3 py-1.5 border border-[#111111] bg-white text-[#111111] hover:bg-[#f4f4f5] cursor-pointer"
              >
                Expand all
              </button>
              <button
                type="button"
                onClick={collapseAllVisible}
                className="px-3 py-1.5 border border-[#d4d4d4] bg-white text-[#404040] hover:border-[#111111] cursor-pointer"
              >
                Collapse all
              </button>
            </div>
          </div>

          {/* Domain Filter Bar */}
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Problem category filters">
            {DE_CPM_CORE_CRISIS.domainGroups.map((tab) => {
              const active = domainFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setDomainFilter(tab.id)}
                  className={`px-3 py-1.5 font-mono text-[11px] border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'bg-[#fafafa] text-[#404040] border-[#d4d4d4] hover:border-[#111111] hover:text-[#111111]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="divide-y divide-[#111111]">
          {visibleCategories.map((cat) => {
            const isOpen = Boolean(expandedCats[cat.number]);
            return (
              <div key={cat.number} className="bg-white">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleCategory(cat.number)}
                  className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#fafafa] transition-colors cursor-pointer"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-4 min-w-0">
                    <span className="font-mono text-xs font-semibold text-[#111111] shrink-0">
                      CAT {cat.number}
                    </span>
                    <span className="text-sm md:text-[15px] font-semibold text-[#111111]">
                      {cat.title}
                    </span>
                    <span className="font-mono text-[10.5px] text-[#525252] border border-[#d4d4d4] bg-[#fafafa] px-2 py-0.5 w-fit shrink-0">
                      {cat.riskTag}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="hidden md:inline font-mono text-[10.5px] text-[#666666]">
                      {cat.problems.length} items
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#111111] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 pt-2 border-t border-[#e5e5e5] space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {cat.problems.map((p) => (
                        <div
                          key={p.code}
                          className="border border-[#e5e5e5] bg-[#fafafa] p-3.5 space-y-1"
                        >
                          <div className="font-mono text-[10.5px] font-semibold text-[#111111]">
                            {p.code}
                          </div>
                          <p className="text-xs md:text-[13px] text-[#333333] leading-[1.6]">
                            {p.text}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="border border-[#111111] bg-[#111111] text-white p-4 space-y-1">
                      <div className="font-mono text-[10.5px] text-[#d4d4d4]">
                        DE-CPM RESOLUTION · {cat.moduleRef.toUpperCase()}
                      </div>
                      <p className="text-xs md:text-[13px] leading-[1.6] text-[#f5f5f5]">
                        {cat.resolution}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Compounding Failure Loops */}
      <section className="border border-[#111111] bg-white">
        <div className="p-6 md:p-7 border-b border-[#111111] space-y-1">
          <div className="font-mono text-[11px] text-[#525252]">SYSTEMIC RISK ANALYSIS</div>
          <h2 className="text-lg font-semibold tracking-tight text-[#111111]">
            Why These 16 Problems Compound Together
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-y-0 divide-[#111111]">
          {DE_CPM_COMPOUND_EFFECTS.map((loop, idx) => (
            <div
              key={loop.title}
              className={`p-5 space-y-2 border-[#111111] ${
                idx < 3 ? 'lg:border-b' : ''
              } ${idx % 3 !== 2 ? 'lg:border-r' : ''} ${
                idx % 2 === 0 ? 'md:border-r lg:border-r' : 'md:border-r-0'
              } ${idx < 4 ? 'md:border-b' : ''}`}
            >
              <div className="font-mono text-[10.5px] text-[#666666]">LOOP 0{idx + 1}</div>
              <h3 className="text-sm font-semibold text-[#111111]">{loop.title}</h3>
              <p className="font-mono text-[11px] text-[#404040] leading-relaxed">{loop.chain}</p>
              <p className="text-xs text-[#525252] leading-relaxed">{loop.impact}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Before vs After Table */}
      <section className="border border-[#111111] bg-white overflow-hidden">
        <div className="p-6 md:p-7 border-b border-[#111111] space-y-1">
          <div className="font-mono text-[11px] text-[#525252]">OPERATIONAL SHIFT</div>
          <h2 className="text-lg font-semibold tracking-tight text-[#111111]">
            Before (Paper &amp; WhatsApp) vs After (DE-CPM)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs md:text-[13px]">
            <thead>
              <tr className="bg-[#111111] text-white font-mono text-[10.5px]">
                <th className="p-3.5 border-r border-[#333333]">WORKFLOW</th>
                <th className="p-3.5 border-r border-[#333333]">TODAY (PAPER &amp; WHATSAPP)</th>
                <th className="p-3.5 border-r border-[#333333]">WITH DE-CPM</th>
                <th className="p-3.5">RECOVERED</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d4d4d4]">
              {DE_CPM_BEFORE_AFTER.map((row) => (
                <tr key={row.job} className="hover:bg-[#fafafa]">
                  <td className="p-3.5 font-semibold text-[#111111] border-r border-[#e5e5e5] align-top">
                    {row.job}
                  </td>
                  <td className="p-3.5 text-[#525252] border-r border-[#e5e5e5] align-top">
                    {row.before}
                  </td>
                  <td className="p-3.5 text-[#111111] border-r border-[#e5e5e5] align-top">
                    {row.after}
                  </td>
                  <td className="p-3.5 font-mono text-[11px] font-semibold text-[#111111] align-top">
                    {row.recovered}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Complete 84-Screen Live Product Gallery */}
      <section className="border border-[#111111] bg-white">
        <div className="p-6 md:p-8 border-b border-[#111111] space-y-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="font-mono text-[11px] text-[#525252]">
                LIVE SOFTWARE SCREENSHOTS · 65 DESKTOP + 19 MOBILE PWA VIEWS
              </div>
              <h2 className="text-xl font-semibold tracking-tight text-[#111111]">
                Complete Screen-by-Screen Evidence Gallery
              </h2>
              <p className="text-xs text-[#525252]">
                Hover any frame to reveal true color, or click to inspect full-resolution screenshots. Source folders are hosted externally on Google Drive.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 font-mono text-[10.5px]">
              <a
                href={DE_CPM_ASSETS.driveDesktopFolderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#d4d4d4] bg-[#fafafa] text-[#111111] hover:border-[#111111]"
              >
                <Monitor className="w-3 h-3" />
                Desktop Folder
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={DE_CPM_ASSETS.driveMobileFolderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#d4d4d4] bg-[#fafafa] text-[#111111] hover:border-[#111111]"
              >
                <Smartphone className="w-3 h-3" />
                Mobile Folder
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Group Filter Tabs */}
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Screenshot groups">
            {DE_CPM_GALLERY_GROUPS.map((tab) => {
              const active = galleryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setGalleryFilter(tab.id);
                    setLightboxIndex(null);
                  }}
                  className={`px-3 py-1.5 font-mono text-[11px] border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'bg-[#fafafa] text-[#404040] border-[#d4d4d4] hover:border-[#111111] hover:text-[#111111]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-6 md:p-7 bg-[#fafafa]">
          {galleryFilter === 'mobile' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {visibleScreenshots.map((shot, idx) => (
                <button
                  key={shot.file}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group text-left border border-[#111111] bg-white hover:bg-[#f4f4f5] transition-colors cursor-pointer flex flex-col"
                >
                  <div className="aspect-[390/844] w-full overflow-hidden bg-[#111111] border-b border-[#111111]">
                    <img
                      src={shot.url}
                      alt={shot.title}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top media-gray-hover"
                    />
                  </div>
                  <div className="p-2.5 space-y-0.5">
                    <div className="font-mono text-[10px] font-semibold text-[#111111] truncate">
                      {shot.title}
                    </div>
                    <p className="text-[11px] text-[#525252] line-clamp-2 leading-snug">
                      {shot.caption}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {visibleScreenshots.map((shot, idx) => (
                <button
                  key={shot.file}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group text-left border border-[#111111] bg-white hover:bg-[#f4f4f5] transition-colors cursor-pointer flex flex-col"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#111111] border-b border-[#111111]">
                    <img
                      src={shot.url}
                      alt={shot.title}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top media-gray-hover"
                    />
                  </div>
                  <div className="p-3 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10.5px] font-semibold text-[#111111] truncate">
                        {shot.title}
                      </span>
                      <span className="font-mono text-[9.5px] text-[#666666] shrink-0">
                        {shot.groupLabel.split(' ')[0].toUpperCase()}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#525252] line-clamp-2 leading-relaxed">
                      {shot.caption}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Fullscreen True-Color Lightbox */}
      {activeShot && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeShot.title}
          className="fixed inset-0 z-50 bg-black/90 flex flex-col justify-between p-4 md:p-6"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="flex items-center justify-between gap-4 text-white border-b border-white/20 pb-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <div className="font-mono text-[10.5px] text-neutral-300">
                {activeShot.groupLabel.toUpperCase()} · {lightboxIndex + 1} / {visibleScreenshots.length}
              </div>
              <div className="text-sm md:text-base font-semibold truncate">{activeShot.title}</div>
            </div>
            <button
              type="button"
              aria-label="Close screenshot viewer"
              onClick={() => setLightboxIndex(null)}
              className="p-2 border border-white/40 hover:bg-white hover:text-[#111111] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div
            className="flex-1 flex items-center justify-center py-4 min-h-0 gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Previous screenshot"
              onClick={() =>
                setLightboxIndex(
                  (lightboxIndex - 1 + visibleScreenshots.length) % visibleScreenshots.length,
                )
              }
              className="p-2.5 border border-white/40 text-white hover:bg-white hover:text-[#111111] transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="flex-1 flex items-center justify-center max-h-full min-w-0">
              <img
                src={activeShot.url}
                alt={activeShot.title}
                referrerPolicy="no-referrer"
                className={
                  activeShot.device === 'mobile'
                    ? 'max-h-[72vh] w-auto object-contain border border-white/25'
                    : 'max-h-[72vh] max-w-full object-contain border border-white/25'
                }
              />
            </div>

            <button
              type="button"
              aria-label="Next screenshot"
              onClick={() => setLightboxIndex((lightboxIndex + 1) % visibleScreenshots.length)}
              className="p-2.5 border border-white/40 text-white hover:bg-white hover:text-[#111111] transition-colors cursor-pointer shrink-0"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div
            className="text-center text-xs text-neutral-200 border-t border-white/20 pt-3"
            onClick={(e) => e.stopPropagation()}
          >
            {activeShot.caption}
          </div>
        </div>
      )}
    </div>
  );
}
