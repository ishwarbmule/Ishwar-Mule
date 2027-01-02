import { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, Search } from 'lucide-react';
import {
  INDIA_PROJECT_ROSTER,
  OVERSEAS_PROJECT_ROSTER,
  PORTFOLIO_TOTAL_SUMMARY,
  type ProjectCategory,
} from '@/src/lib/resume-data';
import { computeCategoryCounts, filterWebBuilds } from '@/src/lib/resume-logic';
import { useCms } from '@/src/lib/cms-context';
import { LiveText } from '@/src/components/LiveText';
import { MediaFrame } from '@/src/components/MediaFrame';
import { CreativeDesignsArchive } from '@/src/components/CreativeDesignsArchive';
import { cn } from '@/src/lib/utils';

interface PortfolioPageProps {
  onNavigate: (path: string) => void;
}

const CATEGORY_OPTIONS: { value: ProjectCategory; label: string }[] = [
  { value: 'all', label: 'All Sites' },
  { value: 'erp-saas', label: 'B2B / SaaS' },
  { value: 'commerce-brand', label: 'Brand / Commerce' },
  { value: 'institutional', label: 'Institutional' },
];

export function PortfolioPage({ onNavigate }: PortfolioPageProps) {
  const { portfolioBuilds, caseStudies } = useCms();
  const [category, setCategory] = useState<ProjectCategory>('all');
  const [query, setQuery] = useState('');

  const counts = useMemo(() => computeCategoryCounts(portfolioBuilds), [portfolioBuilds]);
  const filtered = useMemo(
    () => filterWebBuilds(portfolioBuilds, category, query),
    [portfolioBuilds, category, query],
  );

  const flagshipSoftware = caseStudies.filter((cs) => cs.category === 'software');

  const findCaseStudyByBuildId = (buildId: string) =>
    caseStudies.find((cs) => cs.linkedWebBuildId === buildId);

  return (
    <div className="space-y-8 dwg-reveal">
      {/* Page Title Block */}
      <section className="dwg-frame bg-white p-6 md:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="font-mono text-[11px] text-[#525252]">
            SHEET P01 · {PORTFOLIO_TOTAL_SUMMARY.totalLabel} TOTAL PROJECTS · MAY TO DEC 2026 HIGHLIGHTS
          </div>
          <h1 className="text-[clamp(1.85rem,3.2vw,2.6rem)] font-semibold tracking-tight leading-[1.08] text-[#111111] text-balance">
            <LiveText
              editKey="portfolio_title"
              page="portfolio"
              label="Portfolio Page Title"
              defaultValue="Selected Portfolio & Live Builds"
            />
          </h1>
          <p className="text-sm text-[#404040] leading-relaxed">
            <LiveText
              editKey="portfolio_intro"
              page="portfolio"
              label="Portfolio Intro Copy"
              defaultValue="Production ERPs, multi-tenant SaaS products, and live client websites built across India, the US, the UK, and the UAE. Hover any image to view its true color."
              multiline
            />
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href="/case-studies"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/case-studies');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#111111] text-white hover:bg-[#262626] transition-colors whitespace-nowrap"
          >
            Read Case Studies
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
          <a
            href="#creative-designs"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#111111] text-[#111111] hover:bg-[#fafafa] transition-colors whitespace-nowrap"
          >
            Creative Designs (100)
          </a>
          <a
            href="/contact"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/contact');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#111111] text-[#111111] hover:bg-[#fafafa] transition-colors whitespace-nowrap"
          >
            Start a Project
          </a>
        </div>
      </section>

      {/* Flagship Software Systems */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#111111] pb-2">
          <h2 className="font-mono text-xs font-semibold text-[#111111]">
            01. FLAGSHIP SOFTWARE SYSTEMS
          </h2>
          <span className="font-mono text-[11px] text-[#666666]">
            Production ERP &amp; SaaS architecture
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 border-t border-l border-[#111111] bg-white">
          {flagshipSoftware.map((cs) => (
            <article
              key={cs.slug}
              className="group border-r border-b border-[#111111] p-5 flex flex-col gap-4 hover:bg-[#fafafa] transition-colors"
            >
              <a
                href={`/case-studies/${cs.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/case-studies/${cs.slug}`);
                }}
                className="block"
              >
                <MediaFrame media={cs.media} aspectClass={cs.media.fit === 'contain' ? 'aspect-[2/1]' : 'aspect-[16/9]'} />
              </a>

              <div className="flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] text-[#525252]">
                    <span className="font-semibold text-[#111111]">{cs.code} · {cs.status}</span>
                    <span>{cs.period}</span>
                  </div>
                  <h3 className="text-lg font-semibold tracking-tight text-[#111111]">
                    <a
                      href={`/case-studies/${cs.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/case-studies/${cs.slug}`);
                      }}
                      className="hover:underline underline-offset-4"
                    >
                      {cs.title}
                    </a>
                  </h3>
                  <p className="text-sm text-[#404040] leading-relaxed">{cs.summary}</p>
                </div>

                <div className="mt-auto space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-l border-[#d4d4d4] bg-white">
                    {cs.metrics.map((m) => (
                      <div key={m.label} className="border-r border-b border-[#d4d4d4] px-2.5 py-2 min-w-0">
                        <div className="font-mono text-sm font-semibold text-[#111111] tabular">{m.value}</div>
                        <div className="font-mono text-[9.5px] text-[#666666] leading-tight mt-0.5 truncate">{m.label}</div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                  <a
                    href={`/case-studies/${cs.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/case-studies/${cs.slug}`);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] underline underline-offset-4 hover:text-[#525252]"
                  >
                    View Case Study
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                  {cs.liveUrl && (
                    <a
                      href={cs.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-[#404040] hover:text-[#111111] hover:underline"
                    >
                      Live Site
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Filterable Web Builds Showcase */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#111111] pb-2">
          <h2 className="font-mono text-xs font-semibold text-[#111111]">
            02. LIVE WEB BUILDS &amp; REVAMPS ({portfolioBuilds.length})
          </h2>
          <span className="font-mono text-[11px] text-[#666666]">
            May to Dec 2026 deployments
          </span>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border border-[#111111] bg-[#fafafa] p-3">
          <div role="group" aria-label="Filter web builds" className="flex flex-wrap items-center gap-1">
            {CATEGORY_OPTIONS.map((opt) => {
              const active = category === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(opt.value)}
                  className={cn(
                    'px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer tabular',
                    active
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'bg-white text-[#404040] border-[#d4d4d4] hover:border-[#111111] hover:text-[#111111]',
                  )}
                >
                  {opt.label} ({counts[opt.value]})
                </button>
              );
            })}
          </div>

          <label className="relative flex items-center w-full md:w-64">
            <span className="sr-only">Search web builds</span>
            <Search className="w-3.5 h-3.5 text-[#666666] absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search websites..."
              className="w-full h-8 pl-8 pr-3 bg-white border border-[#d4d4d4] focus:border-[#111111] focus:outline-none text-xs text-[#111111] placeholder:text-[#737373]"
            />
          </label>
        </div>

        {filtered.length === 0 ? (
          <div className="border border-[#d4d4d4] p-10 text-center space-y-2 bg-white">
            <p className="text-sm font-medium text-[#111111]">No matching websites</p>
            <p className="text-xs text-[#666666]">Clear your search term or reset the category filter.</p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setQuery('');
              }}
              className="mt-2 px-3 py-1.5 text-xs font-medium border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#111111] bg-white">
            {filtered.map((site) => {
              const linkedCs = findCaseStudyByBuildId(site.id);
              return (
                <article
                  key={site.id}
                  className="group border-r border-b border-[#111111] p-4 flex flex-col justify-between gap-4 hover:bg-[#fafafa] transition-colors"
                >
                  <div className="space-y-3">
                    {linkedCs && (
                      <a
                        href={`/case-studies/${linkedCs.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/case-studies/${linkedCs.slug}`);
                        }}
                        className="block"
                      >
                        <MediaFrame media={linkedCs.media} aspectClass={linkedCs.media.fit === 'contain' ? 'aspect-[2/1]' : 'aspect-[16/10]'} />
                      </a>
                    )}

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] text-[#525252]">
                        <span className="font-semibold text-[#111111]">{site.code}</span>
                        <span>{site.categoryLabel}</span>
                      </div>
                      <h3 className="text-[15px] font-semibold tracking-tight text-[#111111]">
                        {site.title}
                      </h3>
                      <p className="text-[13px] text-[#404040] leading-relaxed">
                        {site.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#e5e5e5] flex items-center justify-between gap-3">
                    {linkedCs ? (
                      <a
                        href={`/case-studies/${linkedCs.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/case-studies/${linkedCs.slug}`);
                        }}
                        className="text-xs font-medium text-[#111111] underline underline-offset-4 hover:text-[#525252]"
                      >
                        Case Study
                      </a>
                    ) : (
                      <span className="font-mono text-[10.5px] text-[#666666] truncate">{site.scope}</span>
                    )}
                    <a
                      href={site.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#111111] hover:underline whitespace-nowrap shrink-0"
                    >
                      Live Site
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Regional Client Roster */}
      <section className="border border-[#111111] bg-white">
        <div className="px-5 py-3.5 border-b border-[#111111] bg-[#fafafa] flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-mono text-xs font-semibold text-[#111111]">
            03. FULL PROJECT ROSTER · INDIA &amp; OVERSEAS ({PORTFOLIO_TOTAL_SUMMARY.totalLabel})
          </h2>
          <span className="font-mono text-[10.5px] text-[#666666]">
            Older engagements listed without external links
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#111111]">
          <div className="p-5 space-y-3">
            <h3 className="font-mono text-[11px] font-semibold text-[#111111] border-b border-[#d4d4d4] pb-1.5">
              INDIA PROJECTS
            </h3>
            <ul className="space-y-2 text-xs">
              {INDIA_PROJECT_ROSTER.map((proj) => (
                <li key={proj.name} className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold text-[#111111]">{proj.name}</span>
                  <span className="text-[#525252] text-right">{proj.scope}</span>
                </li>
              ))}
            </ul>
            <p className="text-[11px] text-[#666666] leading-relaxed pt-2 border-t border-[#e5e5e5]">
              {PORTFOLIO_TOTAL_SUMMARY.indiaNote}
            </p>
          </div>

          <div className="p-5 space-y-3">
            <h3 className="font-mono text-[11px] font-semibold text-[#111111] border-b border-[#d4d4d4] pb-1.5">
              OVERSEAS PROJECTS (US, UK, UAE)
            </h3>
            <ul className="space-y-2 text-xs">
              {OVERSEAS_PROJECT_ROSTER.map((proj) => (
                <li key={proj.name} className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold text-[#111111]">{proj.name}</span>
                  <span className="text-[#525252] text-right">{proj.market}</span>
                </li>
              ))}
            </ul>
            <p className="text-[11px] text-[#666666] leading-relaxed pt-2 border-t border-[#e5e5e5]">
              {PORTFOLIO_TOTAL_SUMMARY.overseasNote}
            </p>
          </div>
        </div>
      </section>

      {/* Cloudinary Creative Designs Archive */}
      <CreativeDesignsArchive />
    </div>
  );
}
