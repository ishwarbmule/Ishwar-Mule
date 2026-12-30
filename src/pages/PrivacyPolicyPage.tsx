import { PROFILE } from '@/src/lib/resume-data';

const SECTIONS = [
  {
    number: '01',
    heading: 'Overview',
    paragraphs: [
      `This Privacy Policy explains how information is handled when you visit the personal portfolio and resume website of ${PROFILE.fullName}. This site is designed as a lightweight, static web application with no account registration, no advertising trackers, and no server-side contact database.`,
    ],
  },
  {
    number: '02',
    heading: 'Information You Choose to Share',
    paragraphs: [
      'When you use the Contact page form, your name, email address, topic, and project message remain inside your browser session so you can open a prefilled email draft in your own email client or copy the text manually.',
      `Emails you send directly to ${PROFILE.email} or ${PROFILE.agencyEmail} are received and handled strictly to respond to your inquiry, project request, or hiring discussion.`,
    ],
  },
  {
    number: '03',
    heading: 'Local Browser Storage',
    paragraphs: [
      'This website stores a single preference key in your browser localStorage (resume-home-variant) to remember whether you selected the interactive V1 Spec layout or the V1 A4 sheet layout. No tracking cookies, cross-site identifiers, or advertising pixels are set by this site.',
    ],
  },
  {
    number: '04',
    heading: 'Hosting and Third-Party Resources',
    paragraphs: [
      'Fonts are loaded from Google Fonts (IBM Plex Sans and IBM Plex Mono). Standard server request logs such as IP address, browser type, and requested URL may be processed automatically by the hosting provider for security and uptime.',
      'Links to external client websites, LinkedIn, and live project deployments are governed by the privacy policies of those respective third-party domains.',
    ],
  },
  {
    number: '05',
    heading: 'Data Retention and Security',
    paragraphs: [
      'Direct email correspondence is retained only as long as necessary for project communication, legal compliance, or professional recordkeeping. You may request deletion of prior email correspondence at any time by writing to the email address listed below.',
    ],
  },
  {
    number: '06',
    heading: 'Your Rights and Updates',
    paragraphs: [
      'You may clear your saved layout preference at any time by clearing browser storage for this site. This policy may be updated when new site features or backend integrations are added, with the updated revision date displayed at the top of this page.',
    ],
  },
  {
    number: '07',
    heading: 'Contact for Privacy Questions',
    paragraphs: [
      `For questions regarding this Privacy Policy, email ${PROFILE.email} with the subject line "Privacy Policy Inquiry".`,
    ],
  },
];

export function PrivacyPolicyPage() {
  return (
    <article className="space-y-6 dwg-reveal">
      <header className="dwg-frame bg-white p-6 md:p-8 space-y-2.5">
        <div className="font-mono text-[11px] text-[#525252]">
          DOC. LEG-PRIV-2026 · EFFECTIVE DEC 30, 2026
        </div>
        <h1 className="text-[clamp(1.85rem,3.2vw,2.5rem)] font-semibold tracking-tight leading-[1.1] text-[#111111]">
          Privacy Policy
        </h1>
        <p className="text-sm text-[#404040] max-w-2xl leading-relaxed">
          Plain-language summary of what this site stores locally, how contact inquiries work, and which third-party services load assets.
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
