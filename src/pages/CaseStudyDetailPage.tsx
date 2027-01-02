import { ArrowLeft, ArrowRight, ArrowUpRight, Download } from 'lucide-react';
import { useCms } from '@/src/lib/cms-context';
import { parseFaqText } from '@/src/lib/seo-engine';
import { MediaFrame } from '@/src/components/MediaFrame';
import { DeCpmCaseStudyDeepDive } from '@/src/components/DeCpmCaseStudyDeepDive';
import { DE_CPM_ASSETS } from '@/src/lib/de-cpm-case-data';
import { resolveMediaUrl } from '@/src/lib/media-resolver';

interface CaseStudyDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export function CaseStudyDetailPage({ slug, onNavigate }: CaseStudyDetailPageProps) {
  const { caseStudies } = useCms();
  const cs = caseStudies.find((item) => item.slug === slug);

  if (!cs) {
    return (
      <section className="dwg-frame bg-white p-10 text-center space-y-4">
        <div className="font-mono text-xs text-[#666666]">404 · CASE STUDY NOT FOUND</div>
        <h1 className="text-2xl font-semibold text-[#111111]">This case study does not exist.</h1>
        <p className="text-sm text-[#525252]">Return to the case studies index to browse documented projects.</p>
        <a
          href="/case-studies"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/case-studies');
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#111111] text-white"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Case Studies
        </a>
      </section>
    );
  }

  const currentIndex = caseStudies.findIndex((item) => item.slug === cs.slug);
  const prevStudy = currentIndex > 0 ? caseStudies[currentIndex - 1] : null;
  const nextStudy = currentIndex < caseStudies.length - 1 ? caseStudies[currentIndex + 1] : null;
  const faqs = parseFaqText(cs.faqText);

  return (
    <article className="space-y-8 dwg-reveal">
      {/* Breadcrumb bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] text-[#525252]">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2">
          <a
            href="/case-studies"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/case-studies');
            }}
            className="inline-flex items-center gap-1 text-[#111111] hover:underline underline-offset-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Case Studies
          </a>
          <span aria-hidden="true">/</span>
          <span>{cs.code}</span>
        </nav>

        <div className="flex flex-wrap items-center gap-4">
          {cs.slug === 'de-cpm' && (
            <a
              href={DE_CPM_ASSETS.deckPdfUrl}
              download={DE_CPM_ASSETS.deckPdfFilename}
              className="inline-flex items-center gap-1.5 text-[#111111] font-medium underline underline-offset-4 hover:text-[#525252]"
            >
              <Download className="w-3.5 h-3.5" />
              Download Pitch Deck (PDF)
            </a>
          )}
          {cs.liveUrl && (
            <a
              href={cs.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#111111] font-medium underline underline-offset-4 hover:text-[#525252]"
            >
              Open Live Site
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* Specification Title Block */}
      <header className="dwg-frame bg-white">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] border-b border-[#111111]">
          <div className="p-6 md:p-8 space-y-3 border-b lg:border-b-0 lg:border-r border-[#111111]">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-[#525252]">
              <span className="font-semibold text-[#111111]">{cs.code}</span>
              <span aria-hidden="true">·</span>
              <span>{cs.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{cs.status}</span>
            </div>
            <h1 className="text-[clamp(1.75rem,3.1vw,2.5rem)] font-semibold tracking-tight leading-[1.1] text-[#111111] text-balance">
              {cs.title}
            </h1>
            <p className="text-sm md:text-[15px] text-[#404040] leading-relaxed max-w-[68ch]">
              {cs.summary}
            </p>
          </div>

          <div className="divide-y divide-[#111111] text-xs bg-[#fafafa]">
            <div className="p-4 space-y-0.5">
              <div className="font-mono text-[10px] text-[#666666]">CLIENT</div>
              <div className="font-medium text-[#111111]">{cs.client}</div>
            </div>
            <div className="p-4 space-y-0.5">
              <div className="font-mono text-[10px] text-[#666666]">ROLE</div>
              <div className="font-medium text-[#111111]">{cs.role}</div>
            </div>
            <div className="p-4 space-y-0.5">
              <div className="font-mono text-[10px] text-[#666666]">TIMELINE</div>
              <div className="font-mono text-[11px] font-medium text-[#111111] tabular">{cs.period}</div>
            </div>
          </div>
        </div>

        {/* Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-[#111111] bg-[#fafafa]">
          {cs.metrics.map((m) => (
            <div key={m.label} className="p-4 space-y-0.5">
              <div className="font-mono text-[10px] text-[#666666]">{m.label.toUpperCase()}</div>
              <div className="font-mono text-xl font-semibold text-[#111111] tabular">{m.value}</div>
              {m.note && <div className="text-[11px] text-[#525252]">{m.note}</div>}
            </div>
          ))}
        </div>
      </header>

      {/* Hero Visual (Live dashboard displays in crisp full color on DE-CPM; real project screenshots render uncropped) */}
      <div className="group">
        {cs.slug === 'de-cpm' ? (
          <figure className="dwg-frame bg-[#0a0a0a] overflow-hidden">
            <div className="px-4 py-2 border-b border-white/15 flex items-center justify-between gap-2 font-mono text-[10.5px] text-neutral-300">
              <span>LIVE MAIN DASHBOARD · REALTIME PROJECT OPERATIONS</span>
              <a
                href={cs.liveUrl || DE_CPM_ASSETS.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white hover:underline underline-offset-4 inline-flex items-center gap-1"
              >
                Live Demo
                <ArrowUpRight className="w-3 h-3" />
              </a>
            </div>
            <img
              src={resolveMediaUrl(cs.media.src, { width: 1600 })}
              alt={cs.media.alt}
              className="w-full h-auto block"
              decoding="async"
            />
            {cs.media.caption && (
              <figcaption className="px-4 py-2.5 bg-white border-t border-[#111111] font-mono text-[10.5px] text-[#525252]">
                {cs.media.caption}
              </figcaption>
            )}
          </figure>
        ) : cs.media.fit === 'contain' && cs.media.src ? (
          <figure
            className="dwg-frame overflow-hidden bg-white"
            style={cs.media.bgColor ? { backgroundColor: cs.media.bgColor } : undefined}
          >
            <img
              src={resolveMediaUrl(cs.media.src, { width: 1600 })}
              alt={cs.media.alt}
              referrerPolicy="no-referrer"
              className="w-full h-auto block media-gray-hover"
              decoding="async"
            />
            {cs.media.caption && (
              <figcaption className="px-4 py-2.5 bg-white border-t border-[#111111] font-mono text-[10.5px] text-[#525252]">
                {cs.media.caption}
              </figcaption>
            )}
          </figure>
        ) : (
          <MediaFrame media={cs.media} aspectClass="aspect-[16/9]" showCaption />
        )}
      </div>

      {cs.slug === 'de-cpm' ? (
        <DeCpmCaseStudyDeepDive directAnswer={cs.directAnswer} faqText={cs.faqText} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] border border-[#111111] bg-white">
          <div className="lg:border-r border-[#111111] divide-y divide-[#111111]">
            <section className="p-6 md:p-7 space-y-3">
              <h2 className="font-mono text-xs font-semibold text-[#111111]">01. THE CHALLENGE</h2>
              <p className="text-sm text-[#333333] leading-[1.68] max-w-[68ch]">{cs.challenge}</p>
            </section>

            <section className="p-6 md:p-7 space-y-3">
              <h2 className="font-mono text-xs font-semibold text-[#111111]">02. APPROACH &amp; EXECUTION</h2>
              <ul className="space-y-2.5 text-sm text-[#333333] leading-[1.62] list-disc pl-5 marker:text-[#111111] max-w-[68ch]">
                {cs.approach.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="p-6 md:p-7 space-y-3">
              <h2 className="font-mono text-xs font-semibold text-[#111111]">03. VERIFIED OUTCOMES</h2>
              <ul className="space-y-2.5 text-sm text-[#333333] leading-[1.62] list-disc pl-5 marker:text-[#111111] max-w-[68ch]">
                {cs.outcomes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            {cs.directAnswer && (
              <section className="p-6 md:p-7 bg-[#fafafa] space-y-2">
                <h2 className="font-mono text-[11px] font-semibold text-[#111111]">QUICK ANSWER</h2>
                <p className="text-sm text-[#262626] leading-relaxed max-w-[68ch]">{cs.directAnswer}</p>
              </section>
            )}

            {faqs.length > 0 && (
              <section className="p-6 md:p-7 space-y-3">
                <h2 className="font-mono text-xs font-semibold text-[#111111]">FREQUENTLY ASKED QUESTIONS</h2>
                <div className="divide-y divide-[#d4d4d4] border border-[#d4d4d4]">
                  {faqs.map((faq) => (
                    <details key={faq.question} className="p-4 bg-white">
                      <summary className="text-sm font-medium text-[#111111] cursor-pointer">
                        {faq.question}
                      </summary>
                      <p className="text-sm text-[#404040] leading-relaxed mt-2">{faq.answer}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Technical Side Rail */}
          <aside className="bg-[#fafafa] divide-y divide-[#111111] border-t lg:border-t-0 border-[#111111]">
            <section className="p-5 space-y-3">
              <h2 className="font-mono text-[11px] font-semibold text-[#111111] border-b border-[#111111] pb-1.5">
                DELIVERABLES
              </h2>
              <ul className="space-y-2 text-xs text-[#404040] leading-relaxed list-disc pl-4 marker:text-[#111111]">
                {cs.deliverables.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </section>

            <section className="p-5 space-y-3">
              <h2 className="font-mono text-[11px] font-semibold text-[#111111] border-b border-[#111111] pb-1.5">
                STACK &amp; CHANNELS
              </h2>
              <p className="text-xs text-[#404040] leading-relaxed">{cs.stack.join(' · ')}</p>
            </section>

            <section className="p-5 space-y-3">
              <h2 className="font-mono text-[11px] font-semibold text-[#111111] border-b border-[#111111] pb-1.5">
                NEXT STEP
              </h2>
              <p className="text-xs text-[#525252] leading-relaxed">
                Need a comparable build, migration, or acquisition system for your team?
              </p>
              <a
                href="/contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/contact');
                }}
                className="inline-flex items-center justify-center gap-1.5 w-full px-4 py-2 text-xs font-medium bg-[#111111] text-white hover:bg-[#262626] transition-colors"
              >
                Discuss a Project
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </section>
          </aside>
        </div>
      )}

      {/* Previous / Next Navigation */}
      <nav aria-label="Case study pagination" className="grid grid-cols-1 sm:grid-cols-2 border border-[#111111] bg-white divide-y sm:divide-y-0 sm:divide-x divide-[#111111]">
        {prevStudy ? (
          <a
            href={`/case-studies/${prevStudy.slug}`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(`/case-studies/${prevStudy.slug}`);
            }}
            className="p-5 hover:bg-[#fafafa] transition-colors space-y-1"
          >
            <div className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[#666666]">
              <ArrowLeft className="w-3.5 h-3.5" />
              PREVIOUS · {prevStudy.code}
            </div>
            <div className="text-sm font-semibold text-[#111111]">{prevStudy.shortTitle}</div>
          </a>
        ) : (
          <div className="p-5 text-xs text-[#737373] font-mono">START OF INDEX</div>
        )}

        {nextStudy ? (
          <a
            href={`/case-studies/${nextStudy.slug}`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(`/case-studies/${nextStudy.slug}`);
            }}
            className="p-5 hover:bg-[#fafafa] transition-colors space-y-1 sm:text-right"
          >
            <div className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[#666666] sm:justify-end">
              NEXT · {nextStudy.code}
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
            <div className="text-sm font-semibold text-[#111111]">{nextStudy.shortTitle}</div>
          </a>
        ) : (
          <div className="p-5 text-xs text-[#737373] font-mono sm:text-right">END OF INDEX</div>
        )}
      </nav>
    </article>
  );
}
