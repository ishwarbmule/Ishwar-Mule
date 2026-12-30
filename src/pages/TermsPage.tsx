import { PROFILE } from '@/src/lib/resume-data';

const SECTIONS = [
  {
    number: '01',
    heading: 'Acceptance of Terms',
    paragraphs: [
      `By accessing or using this portfolio website operated by ${PROFILE.fullName}, you agree to these Terms and Conditions. If you do not agree with any section, stop using the website.`,
    ],
  },
  {
    number: '02',
    heading: 'Intellectual Property',
    paragraphs: [
      'Original written copy, layout systems, the IM monogram logo, custom SVG specifications, blog articles, and downloadable resume files on this site belong to Ishwar B. Mule unless otherwise stated.',
      'Client brand names, trademarks, and live URLs referenced inside the Portfolio and Case Studies remain the property of their respective owners and are shown strictly to describe verified professional work.',
    ],
  },
  {
    number: '03',
    heading: 'Permitted Use',
    paragraphs: [
      'You may browse, print, or download the resume PDF for recruitment, vendor evaluation, or personal reference. You may not republish this website, resell its custom design assets, scrape content aggressively, or misrepresent authorship of listed case studies.',
    ],
  },
  {
    number: '04',
    heading: 'Project Metrics and Accuracy',
    paragraphs: [
      'Case study figures, software module counts, and marketing metrics reflect project records and snapshots from their stated timeframes. Historical figures do not guarantee future performance for unrelated campaigns or software deployments.',
    ],
  },
  {
    number: '05',
    heading: 'External Links and Availability',
    paragraphs: [
      'Portfolio items link to third-party deployments and live client sites outside our operational control. This site is provided on an "as is" basis without warranties regarding uninterrupted uptime or third-party link availability.',
    ],
  },
  {
    number: '06',
    heading: 'Limitation of Liability',
    paragraphs: [
      `To the extent permitted by applicable law, ${PROFILE.fullName} is not liable for indirect, incidental, or consequential damages arising from reliance on informational content, blog articles, or external links on this site.`,
    ],
  },
  {
    number: '07',
    heading: 'Governing Law and Contact',
    paragraphs: [
      'These terms are governed by the laws of India, with jurisdiction in Maharashtra, India.',
      `Direct questions regarding these terms to ${PROFILE.email}.`,
    ],
  },
];

export function TermsPage() {
  return (
    <article className="space-y-6 dwg-reveal">
      <header className="dwg-frame bg-white p-6 md:p-8 space-y-2.5">
        <div className="font-mono text-[11px] text-[#525252]">
          DOC. LEG-TOS-2026 · EFFECTIVE DEC 30, 2026
        </div>
        <h1 className="text-[clamp(1.85rem,3.2vw,2.5rem)] font-semibold tracking-tight leading-[1.1] text-[#111111]">
          Terms &amp; Conditions
        </h1>
        <p className="text-sm text-[#404040] max-w-2xl leading-relaxed">
          Terms governing acceptable use, intellectual property, portfolio references, external links, and jurisdiction.
        </p>
      </header>

      <div className="border border-[#111111] bg-white divide-y divide-[#d4d4d4]">
        {SECTIONS.map((section) => (
          <section key={section.number} className="p-6 md:p-7 space-y-2.5 max-w-[74ch]">
            <h2 className="text-base font-semibold tracking-tight text-[#111111]">
              <span className="font-mono text-xs text-[#666666] mr-2">{section.number}.</span>
              {section.heading}
            </h2>
            {section.paragraphs.map((p) => (
              <p key={p} className="text-sm text-[#333333] leading-[1.7]">
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}
