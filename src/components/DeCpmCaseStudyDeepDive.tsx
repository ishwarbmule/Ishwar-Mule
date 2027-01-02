import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Download,
  FileText,
  Maximize2,
  X,
} from 'lucide-react';
import {
  DE_CPM_ASSETS,
  DE_CPM_BEFORE_AFTER,
  DE_CPM_CHAPTERS,
  DE_CPM_COMPOUND_EFFECTS,
  DE_CPM_CORE_CRISIS,
  DE_CPM_GALLERY_GROUPS,
  DE_CPM_LEAKAGE_BARS,
  DE_CPM_PIPELINE_STAGES,
  DE_CPM_PROBLEM_CATEGORIES,
  DE_CPM_SCREENSHOTS,
  DE_CPM_SCREENSHOT_MAP,
  type DeCpmDomainGroup,
  type DeCpmScreenshot,
  type DeCpmScreenshotGroup,
} from '@/src/lib/de-cpm-case-data';
import { parseFaqText } from '@/src/lib/seo-engine';

interface DeCpmCaseStudyDeepDiveProps {
  directAnswer?: string;
  faqText?: string;
}

const JUMP_LINKS = [
  { id: 'decpm-crisis', label: '01. The Crisis' },
  { id: 'decpm-story', label: '02. How It Works' },
  { id: 'decpm-pipeline', label: '03. 6-Stage Flow' },
  { id: 'decpm-mobile', label: '04. Mobile PWAs' },
  { id: 'decpm-compare', label: '05. Before vs After' },
  { id: 'decpm-audit', label: '06. 84-Point Audit' },
  { id: 'decpm-gallery', label: '07. Screen Archive' },
  { id: 'decpm-faq', label: '08. FAQ' },
];

export function DeCpmCaseStudyDeepDive({ directAnswer, faqText }: DeCpmCaseStudyDeepDiveProps) {
  const [domainFilter, setDomainFilter] = useState<'all' | DeCpmDomainGroup>('all');
  const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({});
  const [galleryFilter, setGalleryFilter] = useState<DeCpmScreenshotGroup | 'all-desktop'>('all-desktop');
  const [lightboxList, setLightboxList] = useState<DeCpmScreenshot[] | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const faqs = useMemo(() => parseFaqText(faqText), [faqText]);

  const mobileShots = useMemo(
    () => DE_CPM_SCREENSHOTS.filter((s) => s.device === 'mobile'),
    [],
  );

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

  const openShot = (shot: DeCpmScreenshot, contextList?: DeCpmScreenshot[]) => {
    const list = contextList && contextList.length > 0 ? contextList : DE_CPM_SCREENSHOTS;
    const idx = list.findIndex((item) => item.file === shot.file);
    setLightboxList(list);
    setLightboxIndex(idx >= 0 ? idx : 0);
  };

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

  const activeShot =
    lightboxList && lightboxIndex !== null ? lightboxList[lightboxIndex] ?? null : null;

  useEffect(() => {
    if (!lightboxList || lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxList(null);
        setLightboxIndex(null);
      }
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % lightboxList.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + lightboxList.length) % lightboxList.length,
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxList, lightboxIndex]);

  return (
    <div className="space-y-10">
      {/* Direct Answer + Deck Downloads */}
      <section className="dwg-frame bg-white grid grid-cols-1 lg:grid-cols-[1fr_360px]">
        <div className="p-6 md:p-8 space-y-3 border-b lg:border-b-0 lg:border-r border-[#111111]">
          <div className="font-mono text-[11px] text-[#525252]">
            Direct Answer · Executive Summary
          </div>
          <p className="text-sm md:text-[15px] text-[#1f1f1f] leading-[1.68] max-w-[68ch]">
            {directAnswer}
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 font-mono text-[11px] text-[#525252]">
            <span>9 Role PWAs</span>
            <span aria-hidden="true">·</span>
            <span>47 Working Sections</span>
            <span aria-hidden="true">·</span>
            <span>50+ Prisma Models</span>
            <span aria-hidden="true">·</span>
            <span>GST &amp; Non-GST Isolated</span>
          </div>
        </div>

        <div className="p-6 md:p-7 bg-[#fafafa] flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <div className="font-mono text-[11px] text-[#525252]">Downloads</div>
            <h2 className="text-base font-semibold text-[#111111]">
              Pitch Deck &amp; LinkedIn Case Study PDF
            </h2>
            <p className="text-xs text-[#525252] leading-relaxed">
              Every screenshot in both PDFs comes straight from the live DE-CPM software build.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <a
              href={DE_CPM_ASSETS.deckPdfUrl}
              download={DE_CPM_ASSETS.deckPdfFilename}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#111111] text-white hover:bg-[#262626] transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Download 38-Slide Pitch Deck
            </a>
            <div className="grid grid-cols-2 gap-2">
              <a
                href={DE_CPM_ASSETS.deckPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-medium border border-[#111111] bg-white text-[#111111] hover:bg-[#f4f4f5] transition-colors whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5" />
                View Deck
                <ArrowUpRight className="w-3 h-3" />
              </a>
              <a
                href={DE_CPM_ASSETS.linkedinPdfUrl}
                download={DE_CPM_ASSETS.linkedinPdfFilename}
                className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-medium border border-[#111111] bg-white text-[#111111] hover:bg-[#f4f4f5] transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Square PDF
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Section Jump Bar */}
      <nav
        aria-label="Case study sections"
        className="border border-[#111111] bg-[#fafafa] px-4 py-2.5 flex items-center gap-2 overflow-x-auto"
      >
        {JUMP_LINKS.map((link) => (
          <a
            key={link.id}
            href={`#${link.id}`}
            className="font-mono text-[11px] text-[#333333] hover:text-[#111111] hover:underline underline-offset-4 px-2.5 py-1 whitespace-nowrap shrink-0"
          >
            {link.label}
          </a>
        ))}
      </nav>

      {/* 01. The Rs 3,000 Cr Crisis + Visual Leakage Chart */}
      <section id="decpm-crisis" className="dwg-frame bg-white scroll-mt-24">
        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] border-b border-[#111111]">
          <div className="p-6 md:p-8 space-y-4 border-b lg:border-b-0 lg:border-r border-[#111111]">
            <div className="font-mono text-[11px] text-[#525252]">
              01 · Operational Reality · Rs 3,000 Cr Scale
            </div>
            <h2 className="text-[clamp(1.45rem,2.6vw,2.15rem)] font-semibold tracking-tight leading-[1.12] text-[#111111] text-balance">
              {DE_CPM_CORE_CRISIS.headline}
            </h2>
            <p className="text-sm md:text-[15px] text-[#404040] leading-[1.68] max-w-[62ch]">
              {DE_CPM_CORE_CRISIS.subhead}
            </p>
            <blockquote className="border border-[#111111] bg-[#fafafa] p-4 md:p-5 text-sm font-medium text-[#111111] leading-[1.62]">
              {DE_CPM_CORE_CRISIS.ultimateQuote}
            </blockquote>
          </div>

          <div className="p-6 md:p-8 bg-[#fafafa] space-y-4 flex flex-col justify-center">
            <div className="space-y-1">
              <div className="font-mono text-[11px] text-[#525252]">
                Estimated Annual Leakage Vectors
              </div>
              <h3 className="text-base font-semibold text-[#111111]">
                Where Rs 127 to 275 Cr Disappears Every Year
              </h3>
            </div>
            <div className="space-y-3.5">
              {DE_CPM_LEAKAGE_BARS.map((bar) => (
                <div key={bar.label} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-medium text-[#111111]">{bar.label}</span>
                    <span className="font-mono text-[11px] font-semibold text-[#111111] tabular shrink-0">
                      {bar.range}
                    </span>
                  </div>
                  <div className="h-2.5 w-full bg-[#e5e5e5] border border-[#d4d4d4]">
                    <div
                      className="h-full bg-[#111111]"
                      style={{ width: `${bar.pct}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-[#525252]">{bar.note}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 divide-x divide-y lg:divide-y-0 divide-[#111111] bg-white">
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

      {/* 02. Chaptered Narrative Walkthrough With Matching Real Screenshots */}
      <section id="decpm-story" className="space-y-8 scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 border-b border-[#111111] pb-4">
          <div className="space-y-1">
            <div className="font-mono text-[11px] text-[#525252]">
              02 · System Walkthrough · Live Software Evidence
            </div>
            <h2 className="text-[clamp(1.35rem,2.4vw,1.95rem)] font-semibold tracking-tight text-[#111111]">
              How DE-CPM Works, Chapter by Chapter
            </h2>
          </div>
          <p className="text-xs text-[#525252] max-w-sm">
            Every chapter pairs the operational failure with the exact live screen engineered to close it. Click any screenshot to inspect full resolution.
          </p>
        </div>

        <div className="space-y-10">
          {DE_CPM_CHAPTERS.map((chapter, idx) => {
            const hero = DE_CPM_SCREENSHOT_MAP[chapter.heroShot];
            const secondary = chapter.secondaryShots
              .map((file) => DE_CPM_SCREENSHOT_MAP[file])
              .filter(Boolean);
            const chapterContext = [hero, ...secondary].filter(Boolean);
            const reverseDesktop = idx % 2 === 1;

            return (
              <div key={chapter.id} className="space-y-6">
                <article
                  id={chapter.id}
                  className="dwg-frame bg-white overflow-hidden scroll-mt-24"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] items-stretch">
                    {/* Story Column */}
                    <div
                      className={`p-6 md:p-8 flex flex-col justify-between gap-5 ${
                        reverseDesktop
                          ? 'lg:order-2 lg:border-l border-b lg:border-b-0 border-[#111111]'
                          : 'lg:border-r border-b lg:border-b-0 border-[#111111]'
                      }`}
                    >
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-[#525252]">
                          <span className="font-semibold text-[#111111]">
                            Chapter {chapter.number}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{chapter.kicker}</span>
                          <span aria-hidden="true">·</span>
                          <span>{chapter.categoriesSolved}</span>
                        </div>

                        <h3 className="text-xl md:text-2xl font-semibold tracking-tight leading-[1.16] text-[#111111] text-balance">
                          {chapter.title}
                        </h3>

                        <div className="font-mono text-[11px] font-semibold text-[#111111] bg-[#fafafa] border border-[#d4d4d4] px-3 py-2 inline-block tabular">
                          {chapter.problemStat}
                        </div>

                        <p className="text-sm text-[#333333] leading-[1.68] max-w-[60ch]">
                          {chapter.summary}
                        </p>

                        <ul className="space-y-2 text-[13px] text-[#262626] leading-[1.6] list-disc pl-5 marker:text-[#111111]">
                          {chapter.howItWorks.map((point) => (
                            <li key={point}>{point}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="border-t border-[#d4d4d4] pt-4 space-y-1">
                        <div className="font-mono text-[10px] text-[#666666]">
                          VERIFIED IMPACT
                        </div>
                        <p className="text-xs md:text-[13px] font-medium text-[#111111] leading-relaxed">
                          {chapter.outcome}
                        </p>
                      </div>
                    </div>

                    {/* Primary Live Screenshot Column */}
                    {hero && (
                      <div
                        className={`bg-[#0a0a0a] flex flex-col justify-between ${
                          reverseDesktop ? 'lg:order-1' : ''
                        }`}
                      >
                        <div className="px-3.5 py-2 border-b border-white/15 flex items-center justify-between gap-2 text-[10px] font-mono text-neutral-300">
                          <span className="truncate">LIVE SCREEN · {hero.title}</span>
                          <button
                            type="button"
                            onClick={() => openShot(hero, chapterContext)}
                            className="inline-flex items-center gap-1 text-white hover:underline underline-offset-2 cursor-pointer shrink-0"
                          >
                            <Maximize2 className="w-3 h-3" />
                            Inspect
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => openShot(hero, chapterContext)}
                          className="group relative w-full flex-1 flex items-center justify-center overflow-hidden bg-[#0a0a0a] p-3 md:p-4 cursor-pointer text-left"
                        >
                          <img
                            src={hero.url}
                            alt={hero.title}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-auto max-h-[420px] object-contain border border-white/10 transition-transform duration-300 group-hover:scale-[1.015]"
                          />
                        </button>

                        <div className="px-3.5 py-2.5 border-t border-white/15 text-[11px] text-neutral-200 leading-snug">
                          {hero.caption}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Supporting Screens Strip for This Chapter */}
                  {secondary.length > 0 && (
                    <div className="border-t border-[#111111] bg-[#fafafa] p-4 md:p-5 space-y-3">
                      <div className="font-mono text-[10.5px] text-[#525252]">
                        Supporting Screens in Chapter {chapter.number} ({secondary.length})
                      </div>
                      <div
                        className={`grid grid-cols-1 sm:grid-cols-2 ${
                          secondary.length >= 4
                            ? 'lg:grid-cols-4'
                            : secondary.length === 3
                              ? 'lg:grid-cols-3'
                              : 'lg:grid-cols-2'
                        } gap-3`}
                      >
                        {secondary.map((shot) => (
                          <button
                            key={shot.file}
                            type="button"
                            onClick={() => openShot(shot, chapterContext)}
                            className="group text-left border border-[#111111] bg-white hover:bg-[#f4f4f5] transition-colors cursor-pointer flex flex-col"
                          >
                            <div className="aspect-[16/10] w-full overflow-hidden bg-[#0a0a0a] border-b border-[#111111]">
                              <img
                                src={shot.url}
                                alt={shot.title}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.02]"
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
                    </div>
                  )}
                </article>

                {/* Insert 6-Stage Material Pipeline Diagram right after Chapter 03 */}
                {chapter.id === 'ch-material' && (
                  <div
                    id="decpm-pipeline"
                    className="border border-[#111111] bg-[#111111] text-white p-6 md:p-8 space-y-5 scroll-mt-24"
                  >
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-2">
                      <div className="space-y-1">
                        <div className="font-mono text-[10.5px] text-neutral-300">
                          03 · Signature Architecture · Pricing-Blind Control
                        </div>
                        <h3 className="text-lg md:text-xl font-semibold tracking-tight text-white">
                          The 6-Stage Material-to-Money Pipeline
                        </h3>
                      </div>
                      <span className="font-mono text-[11px] text-neutral-300">
                        Zero rate exposure to site staff
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                      {DE_CPM_PIPELINE_STAGES.map((stage) => (
                        <div
                          key={stage.step}
                          className="border border-white/25 bg-white/5 p-3.5 space-y-1.5"
                        >
                          <div className="font-mono text-[11px] font-semibold text-neutral-300 tabular">
                            {stage.step}
                          </div>
                          <div className="text-sm font-semibold text-white leading-snug">
                            {stage.title}
                          </div>
                          <div className="font-mono text-[10px] text-neutral-300">
                            {stage.role}
                          </div>
                          <p className="text-[11px] text-neutral-200 leading-relaxed pt-1">
                            {stage.control}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 04. Mobile Field PWAs Showcase */}
      <section id="decpm-mobile" className="border border-[#111111] bg-white scroll-mt-24">
        <div className="p-6 md:p-8 border-b border-[#111111] space-y-1.5">
          <div className="font-mono text-[11px] text-[#525252]">
            04 · Android &amp; iOS Installable PWAs · Field Apps
          </div>
          <h2 className="text-xl font-semibold tracking-tight text-[#111111]">
            Built for Mud, Dust, and One-Handed Site Updates
          </h2>
          <p className="text-sm text-[#525252] max-w-[68ch]">
            Every role installs its own lightweight web app straight from the browser with zero app store friction. Engineers never see rate cards; vendors only see their own dispatches.
          </p>
        </div>

        <div className="p-6 md:p-7 bg-[#fafafa] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {mobileShots.map((shot) => (
            <button
              key={shot.file}
              type="button"
              onClick={() => openShot(shot, mobileShots)}
              className="group text-left border border-[#111111] bg-white hover:bg-[#f4f4f5] transition-colors cursor-pointer flex flex-col"
            >
              <div className="aspect-[390/844] w-full overflow-hidden bg-[#0a0a0a] border-b border-[#111111]">
                <img
                  src={shot.url}
                  alt={shot.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.02]"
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
      </section>

      {/* 05. Before vs After & Compounding Risk Loops */}
      <section id="decpm-compare" className="space-y-8 scroll-mt-24">
        <div className="border border-[#111111] bg-white overflow-hidden">
          <div className="p-6 md:p-7 border-b border-[#111111] space-y-1">
            <div className="font-mono text-[11px] text-[#525252]">
              05 · Operational Shift
            </div>
            <h2 className="text-lg md:text-xl font-semibold tracking-tight text-[#111111]">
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
                    <td className="p-3.5 font-mono text-[11px] font-semibold text-[#111111] tabular align-top">
                      {row.recovered}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="border border-[#111111] bg-white">
          <div className="p-6 md:p-7 border-b border-[#111111] space-y-1">
            <div className="font-mono text-[11px] text-[#525252]">Systemic Risk Analysis</div>
            <h3 className="text-lg font-semibold tracking-tight text-[#111111]">
              Six Compounding Failure Loops Broken by DE-CPM
            </h3>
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
                <div className="font-mono text-[10.5px] text-[#666666] tabular">
                  Loop 0{idx + 1}
                </div>
                <h4 className="text-sm font-semibold text-[#111111]">{loop.title}</h4>
                <p className="font-mono text-[11px] text-[#404040] leading-relaxed">{loop.chain}</p>
                <p className="text-xs text-[#525252] leading-relaxed">{loop.impact}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 06. Complete 16-Category / 84-Point Problem Statement Index */}
      <section id="decpm-audit" className="border border-[#111111] bg-white scroll-mt-24">
        <div className="p-6 md:p-8 border-b border-[#111111] space-y-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="font-mono text-[11px] text-[#525252]">
                06 · Full Problem Index · 16 Categories · 84 Failure Points
              </div>
              <h2 className="text-xl font-semibold tracking-tight text-[#111111]">
                Complete Operational, Financial &amp; Tax Crisis Audit
              </h2>
              <p className="text-xs text-[#525252] max-w-2xl">
                Collapsed for quick scanning. Expand any category below to read every documented break point (P1.1 to P16.4) paired with the exact DE-CPM resolution.
              </p>
            </div>
            <div className="flex items-center gap-2 font-mono text-[11px]">
              <button
                type="button"
                onClick={expandAllVisible}
                className="px-3 py-1.5 border border-[#111111] bg-white text-[#111111] hover:bg-[#f4f4f5] cursor-pointer whitespace-nowrap"
              >
                Expand all
              </button>
              <button
                type="button"
                onClick={collapseAllVisible}
                className="px-3 py-1.5 border border-[#d4d4d4] bg-white text-[#404040] hover:border-[#111111] cursor-pointer whitespace-nowrap"
              >
                Collapse all
              </button>
            </div>
          </div>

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
                  className={`px-3 py-1.5 font-mono text-[11px] border transition-colors cursor-pointer whitespace-nowrap ${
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
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 min-w-0">
                    <span className="font-mono text-xs font-semibold text-[#111111] tabular shrink-0">
                      CAT {cat.number}
                    </span>
                    <span className="text-sm md:text-[15px] font-semibold text-[#111111]">
                      {cat.title}
                    </span>
                    <span className="font-mono text-[11px] text-[#525252] shrink-0">
                      · {cat.riskTag}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="hidden md:inline font-mono text-[10.5px] text-[#666666] tabular">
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
                          <div className="font-mono text-[10.5px] font-semibold text-[#111111] tabular">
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

      {/* 07. Curated Local Screenshot Archive (33 Verified Unique Screens) */}
      <section id="decpm-gallery" className="border border-[#111111] bg-white scroll-mt-24">
        <div className="p-6 md:p-8 border-b border-[#111111] space-y-4">
          <div className="space-y-1.5">
            <div className="font-mono text-[11px] text-[#525252]">
              07 · Curated Screenshot Archive · 27 Desktop + 6 Mobile PWA Views
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-[#111111]">
              Filter Every Live Screen Shown in This Case Study
            </h2>
            <p className="text-xs text-[#525252]">
              Served directly as optimized local images with zero external storage links. Click any screen for full-resolution viewing.
            </p>
          </div>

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
                  className={`px-3 py-1.5 font-mono text-[11px] border transition-colors cursor-pointer whitespace-nowrap ${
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
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {visibleScreenshots.map((shot) => (
                <button
                  key={shot.file}
                  type="button"
                  onClick={() => openShot(shot, visibleScreenshots)}
                  className="group text-left border border-[#111111] bg-white hover:bg-[#f4f4f5] transition-colors cursor-pointer flex flex-col"
                >
                  <div className="aspect-[390/844] w-full overflow-hidden bg-[#0a0a0a] border-b border-[#111111]">
                    <img
                      src={shot.url}
                      alt={shot.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.02]"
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
              {visibleScreenshots.map((shot) => (
                <button
                  key={shot.file}
                  type="button"
                  onClick={() => openShot(shot, visibleScreenshots)}
                  className="group text-left border border-[#111111] bg-white hover:bg-[#f4f4f5] transition-colors cursor-pointer flex flex-col"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#0a0a0a] border-b border-[#111111]">
                    <img
                      src={shot.url}
                      alt={shot.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.02]"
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

      {/* 08. Structured FAQ (AEO / GEO / FAQPage Schema Synced) */}
      {faqs.length > 0 && (
        <section id="decpm-faq" className="border border-[#111111] bg-white scroll-mt-24">
          <div className="p-6 md:p-8 border-b border-[#111111] space-y-1">
            <div className="font-mono text-[11px] text-[#525252]">
              08 · Frequently Asked Questions
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-[#111111]">
              Technical &amp; Operational Answers
            </h2>
          </div>
          <div className="divide-y divide-[#d4d4d4]">
            {faqs.map((faq) => (
              <details key={faq.question} className="p-5 md:px-8 bg-white group">
                <summary className="text-sm md:text-[15px] font-semibold text-[#111111] cursor-pointer list-none flex items-center justify-between gap-4">
                  <span>{faq.question}</span>
                  <ChevronDown className="w-4 h-4 text-[#525252] shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <p className="text-sm text-[#404040] leading-[1.68] mt-3 max-w-[74ch]">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Lightbox */}
      {activeShot && lightboxList && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeShot.title}
          className="fixed inset-0 z-50 bg-black/92 flex flex-col justify-between p-4 md:p-6"
          onClick={() => {
            setLightboxList(null);
            setLightboxIndex(null);
          }}
        >
          <div
            className="flex items-center justify-between gap-4 text-white border-b border-white/20 pb-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <div className="font-mono text-[10.5px] text-neutral-300 tabular">
                {activeShot.groupLabel.toUpperCase()} · {lightboxIndex + 1} / {lightboxList.length}
              </div>
              <div className="text-sm md:text-base font-semibold truncate">{activeShot.title}</div>
            </div>
            <button
              type="button"
              aria-label="Close screenshot viewer"
              onClick={() => {
                setLightboxList(null);
                setLightboxIndex(null);
              }}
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
                setLightboxIndex((lightboxIndex - 1 + lightboxList.length) % lightboxList.length)
              }
              className="p-2.5 border border-white/40 text-white hover:bg-white hover:text-[#111111] transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="flex-1 flex items-center justify-center max-h-full min-w-0">
              <img
                src={activeShot.url}
                alt={activeShot.title}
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
              onClick={() => setLightboxIndex((lightboxIndex + 1) % lightboxList.length)}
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
