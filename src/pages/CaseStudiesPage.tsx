import { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { type CaseStudyCategory } from '@/src/lib/site-content';
import { useCms } from '@/src/lib/cms-context';
import { MediaFrame } from '@/src/components/MediaFrame';
import { cn } from '@/src/lib/utils';

interface CaseStudiesPageProps {
  onNavigate: (path: string) => void;
}

const CATEGORIES: { value: CaseStudyCategory; label: string }[] = [
  { value: 'all', label: 'All Case Studies' },
  { value: 'software', label: 'Software & ERP' },
  { value: 'web', label: 'Web Builds' },
  { value: 'growth', label: 'Growth & AI' },
];

export function CaseStudiesPage({ onNavigate }: CaseStudiesPageProps) {
  const { caseStudies } = useCms();
  const [category, setCategory] = useState<CaseStudyCategory>('all');

  const counts = useMemo(() => {
    const out: Record<CaseStudyCategory, number> = {
      all: caseStudies.length,
      software: 0,
      web: 0,
      growth: 0,
    };
    for (const item of caseStudies) {
      out[item.category] += 1;
    }
    return out;
  }, [caseStudies]);

  const filtered = useMemo(
    () => (category === 'all' ? caseStudies : caseStudies.filter((cs) => cs.category === category)),
    [caseStudies, category],
  );

  const [lead, ...rest] = filtered;

  return (
    <div className="space-y-8 dwg-reveal">
      {/* Page Title Block */}
      <section className="dwg-frame bg-white p-6 md:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="font-mono text-[11px] text-[#525252]">
            SHEET CS00 · {caseStudies.length} DOCUMENTED CASE STUDIES · SOFTWARE, WEB &amp; GROWTH
          </div>
          <h1 className="text-[clamp(1.85rem,3.2vw,2.6rem)] font-semibold tracking-tight leading-[1.08] text-[#111111] text-balance">
            Case Studies &amp; Recent Projects
          </h1>
          <p className="text-sm text-[#404040] leading-relaxed">
            Detailed breakdowns covering architecture decisions, implementation constraints, and measured results across ERP builds, live websites, and international growth campaigns.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter case studies"
          className="flex flex-wrap items-center gap-1 shrink-0"
        >
          {CATEGORIES.map((opt) => {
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
      </section>

      {/* Featured Lead Case Study Split */}
      {lead && (
        <article className="group dwg-frame bg-white grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] items-stretch">
          <a
            href={`/case-studies/${lead.slug}`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(`/case-studies/${lead.slug}`);
            }}
            className="p-5 border-b lg:border-b-0 lg:border-r border-[#111111] bg-[#fafafa] flex items-center"
          >
            <MediaFrame media={lead.media} aspectClass={lead.media.fit === 'contain' ? 'aspect-[2/1]' : 'aspect-[16/10]'} className="w-full" />
          </a>

          <div className="p-6 md:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-[#525252]">
                <span className="font-semibold text-[#111111]">{lead.code}</span>
                <span aria-hidden="true">·</span>
                <span>{lead.categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{lead.period}</span>
              </div>
              <h2 className="text-2xl font-semibold tracking-tight leading-snug text-[#111111] text-balance">
                <a
                  href={`/case-studies/${lead.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/case-studies/${lead.slug}`);
                  }}
                  className="hover:underline underline-offset-4"
                >
                  {lead.title}
                </a>
              </h2>
              <p className="text-sm text-[#404040] leading-relaxed">{lead.summary}</p>
            </div>

            <div className="space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-l border-[#d4d4d4]">
                {lead.metrics.map((m) => (
                  <div key={m.label} className="border-r border-b border-[#d4d4d4] px-2.5 py-2.5 bg-[#fafafa] min-w-0">
                    <div className="font-mono text-sm md:text-[15px] font-semibold text-[#111111] tabular">{m.value}</div>
                    <div className="font-mono text-[9.5px] text-[#666666] leading-tight mt-0.5">{m.label}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <a
                  href={`/case-studies/${lead.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/case-studies/${lead.slug}`);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#111111] text-white hover:bg-[#262626] transition-colors"
                >
                  Open Case Study
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
                {lead.liveUrl && (
                  <a
                    href={lead.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-[#404040] hover:text-[#111111] hover:underline"
                  >
                    Live Deployment
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </article>
      )}

      {/* Remaining Case Study Grid */}
      {rest.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-[#111111] bg-white">
          {rest.map((cs) => (
            <article
              key={cs.slug}
              className="group border-r border-b border-[#111111] p-5 flex flex-col justify-between gap-5 hover:bg-[#fafafa] transition-colors"
            >
              <div className="space-y-4">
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

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10.5px] text-[#525252]">
                    <span className="font-semibold text-[#111111]">{cs.code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{cs.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{cs.period}</span>
                  </div>

                  <h3 className="text-lg font-semibold tracking-tight text-[#111111] leading-snug">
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
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-[#e5e5e5] pt-3 font-mono text-[11px]">
                  {cs.metrics.slice(0, 3).map((m) => (
                    <div key={m.label}>
                      <span className="font-semibold text-[#111111] tabular">{m.value}</span>{' '}
                      <span className="text-[#666666]">{m.label.toLowerCase()}</span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-3">
                  <a
                    href={`/case-studies/${cs.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/case-studies/${cs.slug}`);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] underline underline-offset-4 hover:text-[#525252]"
                  >
                    Read Case Study
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                  {cs.liveUrl && (
                    <a
                      href={cs.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-[#525252] hover:text-[#111111] hover:underline"
                    >
                      Live
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
