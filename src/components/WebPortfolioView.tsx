import { useMemo, useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import {
  INDIA_PROJECT_ROSTER,
  OVERSEAS_PROJECT_ROSTER,
  PORTFOLIO_TOTAL_SUMMARY,
  WEB_BUILDS,
  type ProjectCategory,
} from '@/src/lib/resume-data';
import { computeCategoryCounts, filterWebBuilds } from '@/src/lib/resume-logic';
import { cn } from '@/src/lib/utils';

const CATEGORY_OPTIONS: { value: ProjectCategory; label: string }[] = [
  { value: 'all', label: 'All Sites' },
  { value: 'erp-saas', label: 'B2B / SaaS' },
  { value: 'commerce-brand', label: 'Brand / Commerce' },
  { value: 'institutional', label: 'Institutional' },
];

export function WebPortfolioView() {
  const [category, setCategory] = useState<ProjectCategory>('all');
  const [query, setQuery] = useState('');

  const counts = useMemo(() => computeCategoryCounts(WEB_BUILDS), []);
  const filtered = useMemo(
    () => filterWebBuilds(WEB_BUILDS, category, query),
    [category, query],
  );

  return (
    <section id="projects" className="space-y-5 dwg-reveal">
      {/* Portfolio Summary Header */}
      <div className="border border-[#111111] bg-white px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-[#111111]">
            {PORTFOLIO_TOTAL_SUMMARY.heading}
          </h2>
          <p className="text-xs text-[#525252] mt-0.5">
            {PORTFOLIO_TOTAL_SUMMARY.note}
          </p>
        </div>
        <span className="font-mono text-xs font-semibold text-[#111111] border border-[#111111] bg-[#fafafa] px-2.5 py-1 whitespace-nowrap shrink-0 self-start sm:self-center">
          6 Recent · {PORTFOLIO_TOTAL_SUMMARY.totalLabel} Total
        </span>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border border-[#111111] bg-[#fafafa] p-3">
        <div
          role="group"
          aria-label="Filter web builds by category"
          className="flex flex-wrap items-center gap-1"
        >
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
            placeholder="Filter sites..."
            className="w-full h-8 pl-8 pr-3 bg-white border border-[#d4d4d4] focus:border-[#111111] focus:outline-none text-xs text-[#111111] placeholder:text-[#737373]"
          />
        </label>
      </div>

      {/* Results grid */}
      {filtered.length === 0 ? (
        <div className="border border-[#d4d4d4] p-10 text-center space-y-2 bg-white">
          <p className="text-sm font-medium text-[#111111]">No matching sites</p>
          <p className="text-xs text-[#666666]">
            Clear the search query or switch the category filter.
          </p>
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
          {filtered.map((site) => (
            <article
              key={site.id}
              className="border-r border-b border-[#111111] p-5 flex flex-col justify-between gap-4 hover:bg-[#fafafa] transition-colors"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] text-[#525252]">
                  <span className="font-semibold text-[#111111]">{site.code}</span>
                  <span>
                    {site.categoryLabel} · {site.period}
                  </span>
                </div>

                <h3 className="text-[15px] font-semibold tracking-tight text-[#111111]">
                  {site.title}
                </h3>

                <p className="text-[13px] text-[#404040] leading-relaxed">
                  {site.description}
                </p>
              </div>

              <div className="pt-3 border-t border-[#e5e5e5] flex items-center justify-between gap-3">
                <span className="font-mono text-[10.5px] text-[#525252] truncate">
                  {site.stackOrNotes}
                </span>
                <a
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${site.title} live website`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#111111] hover:underline whitespace-nowrap shrink-0"
                >
                  Live
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Separated Regional Project Roster (No External Links) */}
      <div className="border border-[#111111] bg-white">
        <div className="px-4 py-3 border-b border-[#111111] bg-[#fafafa] flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-mono text-[11px] font-semibold text-[#111111]">
            ADDITIONAL PROJECT HISTORY · INDIA &amp; OVERSEAS ({PORTFOLIO_TOTAL_SUMMARY.totalLabel})
          </h3>
          <span className="font-mono text-[10.5px] text-[#666666]">
            Links omitted for older client engagements
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#111111]">
          <div className="p-5 space-y-3">
            <div className="font-mono text-[11px] font-semibold text-[#111111] border-b border-[#d4d4d4] pb-1.5">
              INDIAN PROJECTS
            </div>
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
            <div className="font-mono text-[11px] font-semibold text-[#111111] border-b border-[#d4d4d4] pb-1.5">
              OVERSEAS PROJECTS (US, UK, UAE)
            </div>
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
      </div>
    </section>
  );
}
