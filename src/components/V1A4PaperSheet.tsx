import { resolveMediaUrl } from '@/src/lib/media-resolver';
import {
  ACHIEVEMENTS,
  CERTIFICATIONS,
  COMPETENCY_GROUPS,
  EDUCATION,
  EXPERIENCE_ENTRIES,
  INDIA_PROJECT_ROSTER,
  KEY_VARIABLES,
  OVERSEAS_PROJECT_ROSTER,
  PORTFOLIO_TOTAL_SUMMARY,
  PRODUCT_SPECS,
  PROFILE,
  WEB_BUILDS,
} from '@/src/lib/resume-data';

interface V1A4PaperSheetProps {
  mode?: 'screen' | 'print';
}

const PRODUCT_CARD_SUMMARIES: Record<string, string> = {
  'dmk-erp': '62 tables · 194 APIs · 46 UI modules',
  'de-cpm': '47 sections · 9 PWAs · 50+ models',
  techguild: 'Active dev · AI-Verified B2B',
};

/**
 * Natural top-to-bottom 2-page A4 (210mm x 297mm) monochrome resume edition.
 * No vertical stretching, no forced bottom gaps, and no drafting doc chrome.
 */
export function V1A4PaperSheet({ mode = 'screen' }: V1A4PaperSheetProps) {
  const page1Roles = EXPERIENCE_ENTRIES.slice(0, 3);
  const page2Roles = EXPERIENCE_ENTRIES.slice(3);
  const flagshipSpecs = [PRODUCT_SPECS['dmk-erp'], PRODUCT_SPECS['de-cpm'], PRODUCT_SPECS.techguild];

  const isScreen = mode === 'screen';
  const sheetClass = isScreen
    ? 'w-full max-w-[210mm] mx-auto bg-white border border-[#111111] shadow-[0_14px_40px_-20px_rgba(0,0,0,0.22)] p-[7mm] box-border'
    : 'w-full bg-white box-border';

  return (
    <div className={isScreen ? 'space-y-8' : 'print-only bg-white text-[#111111] font-sans'}>
      {/* ==================== PAGE 1 ==================== */}
      <article id={isScreen ? 'a4-page-1' : undefined} className={sheetClass}>
        <div className="border-[1.2px] border-[#111111]">
          {/* Clean Header Block */}
          <header className="grid grid-cols-[1fr_104px_188px] border-b border-[#111111]">
            <div className="px-4 py-3.5 border-r border-[#111111] flex flex-col gap-2">
              <div className="space-y-1">
                <h1 className="text-[28px] font-semibold tracking-[-0.02em] leading-[1.06] text-[#111111]">
                  {PROFILE.fullName}
                </h1>
                <p className="text-[10.3px] font-semibold text-[#111111] leading-[1.32]">
                  {PROFILE.headline}
                </p>
              </div>
              <p className="text-[9.2px] text-[#262626] leading-[1.46] pt-2 border-t border-[#d4d4d4]">
                {PROFILE.summary}
              </p>
            </div>

            <div className="p-2 flex items-center justify-center bg-[#fafafa] border-r border-[#111111]">
              <div className="w-[88px] h-[114px] border border-[#111111] bg-white p-0.5">
                <img
                  src={resolveMediaUrl('/assets/ishwar-portrait-print.jpg', { width: 480 })}
                  alt="Ishwar B. Mule"
                  loading="eager"
                  decoding="sync"
                  className="w-full h-full object-cover object-top grayscale block"
                />
              </div>
            </div>

            <div className="divide-y divide-[#111111] flex flex-col">
              <div className="px-3 py-2 flex-1 flex flex-col justify-center gap-0.5">
                <div className="font-mono text-[7.2px] text-[#666666] tracking-wider">CONTACT</div>
                <div className="font-mono text-[9.2px] font-semibold text-[#111111] tabular">
                  {PROFILE.phone}
                </div>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="font-mono text-[8.1px] underline decoration-[0.6px] underline-offset-2 break-all text-[#111111]"
                >
                  {PROFILE.email}
                </a>
              </div>
              <div className="px-3 py-2 flex-1 flex flex-col justify-center gap-0.5">
                <div className="font-mono text-[7.2px] text-[#666666] tracking-wider">LOCATION</div>
                <div className="text-[9.1px] font-medium text-[#111111]">{PROFILE.location}</div>
              </div>
              <div className="px-3 py-2 flex-1 flex flex-col justify-center gap-0.5">
                <div className="font-mono text-[7.2px] text-[#666666] tracking-wider">LINKEDIN</div>
                <a
                  href={PROFILE.linkedinUrl}
                  target={isScreen ? '_blank' : undefined}
                  rel={isScreen ? 'noopener noreferrer' : undefined}
                  className="font-mono text-[8px] underline decoration-[0.6px] underline-offset-2 text-[#111111]"
                >
                  {PROFILE.linkedinLabel}
                </a>
              </div>
            </div>
          </header>

          {/* Key Variables Bar */}
          <div className="grid grid-cols-6 divide-x divide-[#111111] border-b border-[#111111] bg-[#fafafa]">
            {KEY_VARIABLES.map((m) => (
              <div key={m.code} className="px-2.5 py-2.5">
                <div className="flex justify-between font-mono text-[7.1px] text-[#666666]">
                  <span>{m.code}</span>
                  <span className="truncate ml-1">{m.label}</span>
                </div>
                <div className="font-mono text-[15.2px] font-semibold text-[#111111] tabular leading-tight mt-0.5">
                  {m.value}
                </div>
                <div className="font-mono text-[7.1px] text-[#555555] truncate mt-0.5">
                  {m.formulaNote}
                </div>
              </div>
            ))}
          </div>

          {/* Page 1 Main 2-Column Body (natural top-to-bottom flow, unified type scale) */}
          <div className="grid grid-cols-[1fr_214px]">
            {/* Left: Top 4 Roles */}
            <div className="border-r border-[#111111] px-4 py-3.5">
              <div className="border-b border-[#111111] pb-1.5 flex items-baseline justify-between">
                <h2 className="font-mono text-[9.8px] font-semibold text-[#111111] tracking-wide">
                  01. PROFESSIONAL EXPERIENCE
                </h2>
                <span className="font-mono text-[7.5px] text-[#555555]">
                  MAY 2025 TO PRESENT
                </span>
              </div>

              <div className="divide-y divide-[#d4d4d4]">
                {page1Roles.map((entry) => (
                  <section
                    key={entry.id}
                    className="py-4 first:pt-3.5 last:pb-2 space-y-2.5 print-avoid-break"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-[11.2px] font-semibold text-[#111111] leading-snug">
                          {entry.role}
                        </h3>
                        <div className="text-[8.85px] text-[#404040] mt-0.5">
                          <span className="font-medium text-[#111111]">{entry.company}</span>
                          {entry.locationAndType && (
                            <>
                              <span className="mx-1 text-[#999999]">·</span>
                              <span>{entry.locationAndType}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="font-mono text-[8.1px] font-medium text-[#111111] whitespace-nowrap shrink-0 tabular">
                        {entry.period}
                      </div>
                    </div>

                    {entry.intro && (
                      <p className="text-[9.1px] text-[#262626] leading-[1.46]">
                        {entry.intro}
                      </p>
                    )}

                    {entry.subRoles && entry.subRoles.length > 0 ? (
                      <div className="space-y-3 pt-0.5">
                        {entry.subRoles.map((sub) => (
                          <div key={sub.title} className="space-y-1.5">
                            <div className="text-[9.45px] leading-snug">
                              <span className="font-semibold text-[#111111]">{sub.title}</span>
                              <span className="text-[#525252] ml-1.5 text-[8.45px]">({sub.meta})</span>
                            </div>
                            <ul className="list-disc pl-4 space-y-1.5 text-[9.05px] text-[#262626] leading-[1.46] marker:text-[#111111]">
                              {sub.highlights.map((item) => (
                                <li key={item}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <ul className="list-disc pl-4 space-y-1.5 text-[9.05px] text-[#262626] leading-[1.46] marker:text-[#111111]">
                        {entry.highlights.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
              </div>
            </div>

            {/* Right Rail: Core Skills + Education + Certifications (natural flow) */}
            <aside className="bg-[#fafafa] px-3.5 py-3.5 space-y-4">
              <div className="space-y-3">
                <h2 className="font-mono text-[9.8px] font-semibold text-[#111111] border-b border-[#111111] pb-1.5">
                  CORE SKILLS
                </h2>
                <div className="space-y-3.5">
                  {COMPETENCY_GROUPS.map((g) => (
                    <div key={g.code} className="space-y-1">
                      <div className="text-[9.4px] font-semibold text-[#111111] leading-snug">
                        <span className="font-mono text-[7.8px] text-[#666666] mr-1">{g.code}</span>
                        {g.title}
                      </div>
                      <p className="text-[8.75px] text-[#3a3a3a] leading-[1.48]">
                        {g.items.join(', ')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 pt-3.5 border-t border-[#111111]">
                <h2 className="font-mono text-[9.8px] font-semibold text-[#111111] border-b border-[#111111] pb-1.5">
                  EDUCATION
                </h2>
                <div className="space-y-3">
                  {EDUCATION.map((edu) => (
                    <div key={edu.title} className="space-y-0.5">
                      <div className="text-[9.4px] font-semibold text-[#111111] leading-snug">
                        {edu.title}
                      </div>
                      <div className="text-[8.6px] text-[#525252] leading-[1.44]">
                        {edu.issuer}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 pt-3.5 border-t border-[#111111]">
                <h2 className="font-mono text-[9.8px] font-semibold text-[#111111] border-b border-[#111111] pb-1.5">
                  CERTIFICATIONS
                </h2>
                <ul className="space-y-2.5 text-[8.75px]">
                  {CERTIFICATIONS.map((c) => (
                    <li key={c.title} className="space-y-0.5">
                      <div className="font-semibold text-[#111111] leading-snug">{c.title}</div>
                      <div className="text-[#525252] text-[8.05px]">{c.issuer}</div>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </article>

      {/* ==================== PAGE 2 ==================== */}
      <article
        id={isScreen ? 'a4-page-2' : undefined}
        className={`${sheetClass} ${isScreen ? '' : 'print-page-break'}`}
      >
        <div className="border-[1.2px] border-[#111111]">
          {/* Clean Running Header (no page count chrome) */}
          <header className="flex items-center justify-between gap-4 px-4 py-3 border-b border-[#111111] bg-[#fafafa]">
            <div className="min-w-0">
              <span className="text-[11.2px] font-semibold text-[#111111] tracking-tight">
                {PROFILE.fullName}
              </span>
              <span className="mx-2 text-[#a3a3a3]">·</span>
              <span className="text-[8.6px] font-medium text-[#404040]">
                Full-Stack Digital Marketing Lead | AI-Augmented Software &amp; Web Developer
              </span>
            </div>
            <div className="font-mono text-[8px] text-[#404040] whitespace-nowrap shrink-0 tabular">
              {PROFILE.phone} · {PROFILE.email}
            </div>
          </header>

          <div className="grid grid-cols-[1fr_214px]">
            {/* Left: Remaining Roles + Flagship Software Products + Web Design Portfolio */}
            <div className="border-r border-[#111111] divide-y divide-[#111111]">
              {/* Prior Roles */}
              <section className="px-4 py-3 space-y-1.5">
                <h2 className="font-mono text-[9.8px] font-semibold text-[#111111] border-b border-[#111111] pb-1">
                  01. PROFESSIONAL EXPERIENCE (CONTINUED)
                </h2>
                <div className="divide-y divide-[#d4d4d4]">
                  {page2Roles.map((entry) => (
                    <div
                      key={entry.id}
                      className="py-2.5 first:pt-2 last:pb-1 space-y-1.5 print-avoid-break"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-[11.2px] font-semibold text-[#111111] leading-snug">
                            {entry.role}
                          </h3>
                          <div className="text-[8.85px] text-[#404040] mt-0.5">
                            <span className="font-medium text-[#111111]">{entry.company}</span>
                            <span className="mx-1 text-[#999999]">·</span>
                            <span>{entry.locationAndType}</span>
                          </div>
                        </div>
                        <div className="font-mono text-[8.1px] font-medium text-[#111111] whitespace-nowrap shrink-0 tabular">
                          {entry.period}
                        </div>
                      </div>
                      <ul className="list-disc pl-4 space-y-1.5 text-[9.05px] text-[#262626] leading-[1.46] marker:text-[#111111]">
                        {entry.highlights.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>

              {/* Flagship Products Spec Summary */}
              <section className="px-4 py-3 space-y-2.5 print-avoid-break">
                <h2 className="font-mono text-[9.8px] font-semibold text-[#111111] border-b border-[#111111] pb-1">
                  02. FLAGSHIP SOFTWARE PRODUCTS (MAY TO DEC 2026)
                </h2>
                <div className="grid grid-cols-3 border-t border-l border-[#111111]">
                  {flagshipSpecs.map((spec) => (
                    <div
                      key={spec.id}
                      className="border-r border-b border-[#111111] p-2.5 bg-[#fafafa] flex flex-col justify-between gap-2"
                    >
                      <div className="space-y-1">
                        <div className="font-mono text-[7.3px] font-semibold text-[#555555]">
                          {spec.code} · {spec.status}
                        </div>
                        <div className="text-[9.6px] font-semibold text-[#111111] leading-snug">
                          {spec.name}
                        </div>
                        <p className="text-[8.6px] text-[#404040] leading-[1.4]">
                          {spec.tagline}
                        </p>
                      </div>
                      <div className="font-mono text-[7.3px] text-[#111111] border-t border-[#d4d4d4] pt-1.5 leading-snug">
                        {PRODUCT_CARD_SUMMARIES[spec.id]}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Web Design & Revamp Portfolio Table (normal row heights, unified font size) */}
              <section className="px-4 py-3 space-y-2.5 print-avoid-break">
                <h2 className="font-mono text-[9.8px] font-semibold text-[#111111] border-b border-[#111111] pb-1 flex items-baseline justify-between gap-2">
                  <span>03. WEB DESIGN &amp; REVAMP PORTFOLIO (MAY - DEC 2026)</span>
                  <span className="text-[7.2px] font-normal text-[#555555] whitespace-nowrap">
                    6 RECENT · {PORTFOLIO_TOTAL_SUMMARY.totalLabel} TOTAL COMPLETED
                  </span>
                </h2>
                <table className="w-full table-fixed border-collapse border border-[#111111] text-[8.7px]">
                  <colgroup>
                    <col className="w-[48px]" />
                    <col className="w-[104px]" />
                    <col />
                    <col className="w-[158px]" />
                  </colgroup>
                  <thead>
                    <tr className="bg-[#fafafa] border-b border-[#111111] font-mono text-[7.2px] text-[#555555] text-left">
                      <th className="py-2 px-2 font-medium whitespace-nowrap">REF</th>
                      <th className="py-2 px-2 font-medium">PLATFORM / CLIENT</th>
                      <th className="py-2 px-2 font-medium">SCOPE &amp; DESCRIPTION</th>
                      <th className="py-2 px-2 font-medium whitespace-nowrap">LIVE URL</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#d4d4d4]">
                    {WEB_BUILDS.map((site) => (
                      <tr key={site.id}>
                        <td className="py-2.5 px-2 font-mono font-semibold text-[7.6px] whitespace-nowrap">
                          {site.code}
                        </td>
                        <td className="py-2.5 px-2 font-semibold text-[#111111] leading-snug">
                          {site.title}
                        </td>
                        <td className="py-2.5 px-2 text-[#404040] leading-[1.38]">
                          {site.description}
                        </td>
                        <td className="py-2.5 px-2 overflow-hidden">
                          <a
                            href={site.url}
                            target={isScreen ? '_blank' : undefined}
                            rel={isScreen ? 'noopener noreferrer' : undefined}
                            className="font-mono text-[6.5px] underline decoration-[0.6px] underline-offset-2 text-[#111111] break-words leading-snug block"
                          >
                            {site.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </div>

            {/* Right Rail Page 2: Achievements + Key Clients & Projects (natural flow, unified font size) */}
            <aside className="bg-[#fafafa] px-3.5 py-3.5 space-y-4">
              <div className="space-y-2.5">
                <h2 className="font-mono text-[9.8px] font-semibold text-[#111111] border-b border-[#111111] pb-1.5">
                  ACHIEVEMENTS
                </h2>
                <ul className="space-y-2.5 text-[8.75px]">
                  {ACHIEVEMENTS.map((a) => (
                    <li key={a.title} className="space-y-0.5">
                      <div className="font-semibold text-[#111111] leading-snug">{a.title}</div>
                      <div className="text-[#525252] text-[8px]">{a.issuer}</div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3 pt-3.5 border-t border-[#111111]">
                <h2 className="font-mono text-[9.6px] font-semibold text-[#111111] border-b border-[#111111] pb-1.5">
                  KEY CLIENTS &amp; PROJECTS ({PORTFOLIO_TOTAL_SUMMARY.totalLabel})
                </h2>

                <div className="space-y-2">
                  <div className="font-mono text-[7.8px] font-semibold text-[#111111] tracking-wide">
                    OVERSEAS (US, UK, UAE)
                  </div>
                  <ul className="space-y-2 text-[8.7px] border-l border-[#d4d4d4] pl-2.5">
                    {OVERSEAS_PROJECT_ROSTER.map((item) => (
                      <li key={item.name} className="leading-snug">
                        <span className="font-semibold text-[#111111]">{item.name}</span>
                        <span className="block text-[7.6px] text-[#666666]">{item.market}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2 pt-3 border-t border-[#d4d4d4]">
                  <div className="font-mono text-[7.8px] font-semibold text-[#111111] tracking-wide">
                    INDIA
                  </div>
                  <ul className="space-y-2 text-[8.7px] border-l border-[#d4d4d4] pl-2.5">
                    {INDIA_PROJECT_ROSTER.map((item) => (
                      <li key={item.name} className="leading-snug">
                        <span className="font-semibold text-[#111111]">{item.name}</span>
                        <span className="block text-[7.6px] text-[#666666]">{item.scope}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </article>
    </div>
  );
}
