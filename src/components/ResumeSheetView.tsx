import { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  ACHIEVEMENTS,
  CERTIFICATIONS,
  CLIENT_ROSTER,
  COMPETENCY_GROUPS,
  EDUCATION,
  EXPERIENCE_ENTRIES,
  INDIA_PROJECT_ROSTER,
  OVERSEAS_PROJECT_ROSTER,
  PORTFOLIO_TOTAL_SUMMARY,
  PRODUCT_SPECS,
  WEB_BUILDS,
  type ExperienceTrack,
  type ProductSpecId,
} from '@/src/lib/resume-data';
import {
  computeTenureMonths,
  filterExperience,
  formatTenure,
} from '@/src/lib/resume-logic';
import { Button } from '@/src/components/ui/button';
import { cn } from '@/src/lib/utils';

interface ResumeSheetViewProps {
  onOpenSpec: (id: ProductSpecId) => void;
  onJumpToBlueprints: () => void;
}

const TRACK_FILTERS: { value: ExperienceTrack; label: string }[] = [
  { value: 'all', label: 'All Roles' },
  { value: 'engineering', label: 'Product Engineering' },
  { value: 'growth', label: 'Growth & Marketing' },
];

export function ResumeSheetView({
  onOpenSpec,
  onJumpToBlueprints,
}: ResumeSheetViewProps) {
  const [track, setTrack] = useState<ExperienceTrack>('all');
  const filteredExperience = useMemo(
    () => filterExperience(EXPERIENCE_ENTRIES, track),
    [track],
  );

  const featuredProducts: ProductSpecId[] = ['dmk-erp', 'de-cpm', 'techguild'];

  return (
    <div className="space-y-6 dwg-reveal">
      {/* Main 2-column shadcn asymmetric layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_310px] border border-[#111111] bg-white">
        {/* LEFT COLUMN: Experience, Core Builds, 6 Web Projects Ledger */}
        <div className="lg:border-r border-[#111111] divide-y divide-[#111111]">
          {/* Section 01: Flagship Products Built May to Dec 2026 */}
          <section className="p-5 md:p-6 space-y-4 print-avoid-break">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold tracking-tight text-[#111111]">
                  01. Flagship Products (May to Dec 2026)
                </h2>
                <p className="font-mono text-[10.5px] text-[#666666]">
                  Freelance client delivery and proprietary software builds
                </p>
              </div>
              <Button
                variant="hairline"
                size="sm"
                className="no-print"
                onClick={onJumpToBlueprints}
              >
                View Blueprints
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-[#111111]">
              {featuredProducts.map((id) => {
                const spec = PRODUCT_SPECS[id];
                return (
                  <div
                    key={spec.id}
                    className="border-r border-b border-[#111111] p-4 flex flex-col justify-between gap-3 bg-[#fafafa] hover:bg-white transition-colors"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-[#525252]">
                        <span className="font-semibold text-[#111111] whitespace-nowrap shrink-0">{spec.code}</span>
                        <span className="whitespace-nowrap truncate">{spec.status}</span>
                      </div>
                      <h3 className="text-[13.5px] font-semibold text-[#111111] leading-snug">
                        {spec.name}
                      </h3>
                      <p className="text-[12px] text-[#404040] leading-relaxed">
                        {spec.tagline}
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-[#e5e5e5] flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] text-[#525252] truncate tabular">
                        {spec.metrics[0]?.value} {spec.metrics[0]?.label.toLowerCase()}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenSpec(spec.id)}
                        className="no-print font-mono text-[11px] font-medium text-[#111111] underline underline-offset-4 hover:text-[#525252] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Spec
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Section 02: Experience Ledger */}
          <section id="experience" className="p-5 md:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold tracking-tight text-[#111111]">
                  02. Professional Experience
                </h2>
                <p className="font-mono text-[10.5px] text-[#666666]">
                  Chronological record from Jan 2020 to Present
                </p>
              </div>

              <div
                role="group"
                aria-label="Filter experience by discipline"
                className="no-print inline-flex items-center border border-[#d4d4d4] bg-white p-0.5 self-start sm:self-auto"
              >
                {TRACK_FILTERS.map((opt) => {
                  const active = track === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setTrack(opt.value)}
                      className={cn(
                        'px-2.5 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer',
                        active
                          ? 'bg-[#111111] text-white'
                          : 'text-[#525252] hover:text-[#111111]',
                      )}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="divide-y divide-[#d4d4d4]">
              {filteredExperience.map((entry) => {
                const tenure = formatTenure(computeTenureMonths(entry));
                return (
                  <article
                    key={entry.id}
                    className="py-5 first:pt-1 last:pb-1 space-y-2.5 print-avoid-break"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                      <div>
                        <h3 className="text-[15px] font-semibold tracking-tight text-[#111111]">
                          {entry.role}
                        </h3>
                        <p className="text-xs text-[#404040] mt-0.5">
                          <span className="font-medium text-[#111111]">{entry.company}</span>
                          <span aria-hidden="true" className="mx-1.5 text-[#a3a3a3]">·</span>
                          <span>{entry.locationAndType}</span>
                        </p>
                      </div>

                      <div className="font-mono text-[11px] text-[#111111] whitespace-nowrap shrink-0 sm:text-right tabular">
                        <span>{entry.period}</span>
                        <span aria-hidden="true" className="mx-1.5 text-[#a3a3a3]">·</span>
                        <span className="text-[#666666]">{tenure}</span>
                      </div>
                    </div>

                    {entry.intro && (
                      <p className="text-[13px] text-[#333333] leading-[1.58]">
                        {entry.intro}
                      </p>
                    )}

                    {entry.subRoles && entry.subRoles.length > 0 ? (
                      <div className="space-y-4 pt-1">
                        {entry.subRoles.map((sub) => (
                          <div key={sub.title} className="space-y-1.5">
                            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[13px]">
                              <h4 className="font-semibold text-[#111111]">{sub.title}</h4>
                              <span className="text-[#666666] text-[12px]">({sub.meta})</span>
                            </div>
                            <ul className="space-y-1.5 text-[13px] text-[#333333] leading-[1.58] list-disc pl-4 marker:text-[#111111]">
                              {sub.highlights.map((item) => (
                                <li key={item}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <ul className="space-y-1.5 text-[13px] text-[#333333] leading-[1.58] list-disc pl-4 marker:text-[#111111]">
                        {entry.highlights.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    )}

                    {entry.linkedProducts && entry.linkedProducts.length > 0 && (
                      <div className="no-print flex flex-wrap items-center gap-3 pt-1">
                        <span className="font-mono text-[10px] text-[#666666]">
                          SPECS:
                        </span>
                        {entry.linkedProducts.map((pid) => (
                          <button
                            key={pid}
                            type="button"
                            onClick={() => onOpenSpec(pid)}
                            className="font-mono text-[11px] text-[#111111] underline underline-offset-4 hover:text-[#525252] cursor-pointer"
                          >
                            {PRODUCT_SPECS[pid].code}
                          </button>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>

          {/* Section 03: Web Design & Revamp Portfolio (May - Dec 2026) */}
          <section className="p-5 md:p-6 space-y-4 print-avoid-break">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold tracking-tight text-[#111111]">
                  03. Web Design &amp; Revamp Portfolio (May - Dec 2026)
                </h2>
                <p className="font-mono text-[10.5px] text-[#666666]">
                  6 recent highlights with live links · {PORTFOLIO_TOTAL_SUMMARY.heading}
                </p>
              </div>
              <span className="font-mono text-[10.5px] font-semibold text-[#111111] border border-[#111111] px-2 py-0.5 bg-[#fafafa]">
                {PORTFOLIO_TOTAL_SUMMARY.totalLabel} COMPLETED
              </span>
            </div>

            <div className="overflow-x-auto border border-[#111111]">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#fafafa] border-b border-[#111111] font-mono text-[10px] text-[#525252]">
                    <th className="py-2.5 px-3 font-medium">PLATFORM / CLIENT</th>
                    <th className="py-2.5 px-3 font-medium hidden sm:table-cell">SCOPE &amp; DESCRIPTION</th>
                    <th className="py-2.5 px-3 font-medium">LIVE URL</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e5e5]">
                  {WEB_BUILDS.map((site) => (
                    <tr key={site.id} className="hover:bg-[#fafafa] transition-colors">
                      <td className="py-2.5 px-3 font-medium text-[#111111] whitespace-nowrap">
                        {site.title}
                      </td>
                      <td className="py-2.5 px-3 text-[#404040] hidden sm:table-cell leading-snug">
                        {site.description}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <a
                          href={site.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-[11px] text-[#111111] hover:underline"
                        >
                          {site.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                          <ArrowUpRight className="w-3 h-3 shrink-0 no-print" />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Regional Project Roster (30+ Completed, Older Projects Without Links) */}
            <div className="border border-[#111111] bg-[#fafafa]">
              <div className="px-4 py-2.5 border-b border-[#111111] flex flex-wrap items-baseline justify-between gap-2 bg-white">
                <h3 className="font-mono text-[11px] font-semibold text-[#111111]">
                  INDIA &amp; OVERSEAS PROJECT ROSTER ({PORTFOLIO_TOTAL_SUMMARY.totalLabel})
                </h3>
                <span className="font-mono text-[10px] text-[#666666]">
                  Older projects listed without external links
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#111111]">
                <div className="p-4 space-y-2.5">
                  <div className="font-mono text-[10.5px] font-semibold text-[#111111] border-b border-[#d4d4d4] pb-1">
                    INDIA PROJECTS
                  </div>
                  <ul className="space-y-1.5 text-[12px]">
                    {INDIA_PROJECT_ROSTER.map((proj) => (
                      <li key={proj.name} className="flex items-baseline justify-between gap-2">
                        <span className="font-medium text-[#111111]">{proj.name}</span>
                        <span className="text-[11px] text-[#666666] text-right">{proj.scope}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-[11px] text-[#525252] leading-snug pt-1 border-t border-[#e5e5e5]">
                    {PORTFOLIO_TOTAL_SUMMARY.indiaNote}
                  </p>
                </div>

                <div className="p-4 space-y-2.5">
                  <div className="font-mono text-[10.5px] font-semibold text-[#111111] border-b border-[#d4d4d4] pb-1">
                    OVERSEAS PROJECTS (US, UK, UAE)
                  </div>
                  <ul className="space-y-1.5 text-[12px]">
                    {OVERSEAS_PROJECT_ROSTER.map((proj) => (
                      <li key={proj.name} className="flex items-baseline justify-between gap-2">
                        <span className="font-medium text-[#111111]">{proj.name}</span>
                        <span className="text-[11px] text-[#666666] text-right">{proj.market}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-[11px] text-[#525252] leading-snug pt-1 border-t border-[#e5e5e5]">
                    {PORTFOLIO_TOTAL_SUMMARY.overseasNote}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT SPECIFICATION RAIL: Competencies, Education, Certs, Achievements, Clients */}
        <aside className="divide-y divide-[#111111] bg-[#fafafa] border-t lg:border-t-0 border-[#111111]">
          {/* Core Skills */}
          <section className="p-5 space-y-4 print-avoid-break">
            <h2 className="font-mono text-[11px] font-semibold text-[#111111] pb-2 border-b border-[#111111]">
              CORE SKILLS
            </h2>
            <div className="space-y-4">
              {COMPETENCY_GROUPS.map((group) => (
                <div key={group.code} className="space-y-1">
                  <h3 className="text-xs font-semibold text-[#111111]">
                    <span className="font-mono text-[10px] text-[#666666] mr-1.5">
                      {group.code}
                    </span>
                    {group.title}
                  </h3>
                  <p className="text-[12px] text-[#404040] leading-relaxed">
                    {group.items.join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Education */}
          <section className="p-5 space-y-3 print-avoid-break">
            <h2 className="font-mono text-[11px] font-semibold text-[#111111] pb-2 border-b border-[#111111]">
              EDUCATION
            </h2>
            <div className="space-y-3">
              {EDUCATION.map((edu) => (
                <div key={edu.title} className="space-y-0.5">
                  <h3 className="text-xs font-semibold text-[#111111]">{edu.title}</h3>
                  <p className="text-[12px] text-[#525252] leading-snug">{edu.issuer}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Certifications */}
          <section className="p-5 space-y-3 print-avoid-break">
            <h2 className="font-mono text-[11px] font-semibold text-[#111111] pb-2 border-b border-[#111111]">
              CERTIFICATIONS
            </h2>
            <ul className="space-y-2.5 text-[12px]">
              {CERTIFICATIONS.map((cert) => (
                <li key={cert.title} className="space-y-0.5">
                  <div className="font-medium text-[#111111] leading-snug">{cert.title}</div>
                  <div className="text-[#525252]">{cert.issuer}</div>
                </li>
              ))}
            </ul>
          </section>

          {/* Achievements */}
          <section className="p-5 space-y-3 print-avoid-break">
            <h2 className="font-mono text-[11px] font-semibold text-[#111111] pb-2 border-b border-[#111111]">
              ACHIEVEMENTS
            </h2>
            <ul className="space-y-2.5 text-[12px]">
              {ACHIEVEMENTS.map((ach) => (
                <li key={ach.title} className="space-y-0.5">
                  <div className="font-medium text-[#111111] leading-snug">{ach.title}</div>
                  <div className="text-[#525252]">{ach.issuer}</div>
                </li>
              ))}
            </ul>
          </section>

          {/* Key Clients */}
          <section className="p-5 space-y-3 print-avoid-break">
            <h2 className="font-mono text-[11px] font-semibold text-[#111111] pb-2 border-b border-[#111111]">
              KEY CLIENTS ({PORTFOLIO_TOTAL_SUMMARY.totalLabel})
            </h2>
            <div className="space-y-3 text-[12px]">
              <div className="space-y-1">
                <div className="font-mono text-[10px] text-[#666666]">OVERSEAS (US, UK, UAE)</div>
                <p className="text-[#404040] leading-relaxed">
                  {CLIENT_ROSTER.us.join(', ')}
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-mono text-[10px] text-[#666666]">INDIA</div>
                <p className="text-[#404040] leading-relaxed">
                  {CLIENT_ROSTER.india.join(', ')}, Matisha Dotcom
                </p>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
