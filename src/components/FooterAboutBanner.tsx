import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PROFILE } from '@/src/lib/resume-data';
import { BrandMark } from '@/src/components/BrandMark';

interface FooterAboutBannerProps {
  onNavigate: (path: string) => void;
}

const BANNER_HIGHLIGHTS = [
  { value: '6+ yrs', label: 'Experience' },
  { value: '43%', label: 'Organic lift' },
  { value: '2,700+', label: 'B2B leads' },
  { value: '10M+', label: 'Audience reach' },
] as const;

/**
 * Full-width 4:1 (1584 x 396 px ratio) LinkedIn-spec personal cover banner.
 * Keeps the left profile area completely clear of text and houses only the
 * circular LinkedIn profile portrait; all typography sits in the right safe zone.
 */
export function FooterAboutBanner({ onNavigate }: FooterAboutBannerProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const handleInternalLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <section
      aria-label="Personal summary banner for Ishwar B. Mule"
      className="group relative w-full bg-[#0e0e0e] text-white border-y border-[#111111] overflow-hidden lg:aspect-[4/1]"
    >
      {/* Subtle monochrome drafting grid echoing the site blueprint canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[length:36px_36px]"
      />

      {/* Registration corner ticks */}
      <div aria-hidden="true" className="pointer-events-none hidden sm:block absolute top-3 left-3 w-3 h-3 border-t border-l border-white/25" />
      <div aria-hidden="true" className="pointer-events-none hidden sm:block absolute top-3 right-3 w-3 h-3 border-t border-r border-white/25" />
      <div aria-hidden="true" className="pointer-events-none hidden sm:block absolute bottom-3 left-3 w-3 h-3 border-b border-l border-white/25" />
      <div aria-hidden="true" className="pointer-events-none hidden sm:block absolute bottom-3 right-3 w-3 h-3 border-b border-r border-white/25" />

      <div className="relative h-full max-w-[1220px] mx-auto px-4 sm:px-6 py-8 lg:py-0 flex flex-col lg:flex-row items-start lg:items-stretch gap-6 lg:gap-0">
        {/* Left Safe Zone: Strictly reserved for the LinkedIn circular profile portrait (zero text/content) */}
        <div className="w-full lg:w-[27%] xl:w-[26%] shrink-0 lg:h-full flex items-end justify-start lg:pr-8 lg:pb-6 xl:pb-8 lg:border-r lg:border-white/[0.08]">
          <div className="relative w-28 h-28 sm:w-32 sm:h-32 lg:w-[136px] lg:h-[136px] xl:w-[186px] xl:h-[186px] rounded-full p-1 bg-white ring-4 ring-[#0e0e0e] shrink-0 overflow-hidden">
            {!imgFailed ? (
              <img
                src={PROFILE.photoPath}
                alt={`Profile portrait of ${PROFILE.fullName}`}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="media-gray-hover w-full h-full rounded-full object-cover object-top block"
              />
            ) : (
              <div className="w-full h-full rounded-full bg-[#1c1c1c] flex items-center justify-center">
                <BrandMark size={40} variant="paper" />
              </div>
            )}
          </div>
        </div>

        {/* Right Content Zone: Clear of the LinkedIn avatar overlap area */}
        <div className="flex-1 min-w-0 lg:pl-10 xl:pl-14 flex flex-col justify-center space-y-3 lg:space-y-2 xl:space-y-4">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs xl:text-[13px] text-[#a3a3a3]">
            <span className="font-semibold text-white">{PROFILE.fullName}</span>
            <span aria-hidden="true">·</span>
            <span>Latur, India</span>
            <span aria-hidden="true">·</span>
            <span>Open to Lead Roles &amp; Consulting</span>
          </div>

          <div className="space-y-1.5 xl:space-y-2.5">
            <h2 className="font-semibold tracking-[-0.03em] text-white leading-[1.08] text-balance text-[clamp(1.6rem,2.85vw,2.75rem)] max-w-2xl">
              I turn growth strategy into working software.
            </h2>
            <p className="text-[13px] sm:text-[14px] lg:text-[12.5px] xl:text-[15.5px] text-[#d4d4d4] leading-[1.45] max-w-2xl">
              Full-stack digital marketer and AI-augmented developer delivering SEO, GEO/AIO, paid acquisition, custom ERPs, and production web apps.
            </p>
          </div>

          {/* Unboxed horizontal proof strip */}
          <div className="pt-2.5 xl:pt-3.5 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-x-5 gap-y-3 max-w-2xl">
            {BANNER_HIGHLIGHTS.map((item, idx) => (
              <div
                key={item.label}
                className={idx < BANNER_HIGHLIGHTS.length - 1 ? 'sm:pr-4 sm:border-r sm:border-white/12' : ''}
              >
                <div className="font-mono text-[15px] lg:text-[13.5px] xl:text-[19px] font-semibold text-white tabular leading-tight">
                  {item.value}
                </div>
                <div className="text-[11.5px] lg:text-[10.5px] xl:text-[12px] text-[#a3a3a3] mt-0.5 whitespace-nowrap">
                  {item.label}
                </div>
              </div>
            ))}
          </div>

          {/* Direct contact and profile links */}
          <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] xl:text-[13px]">
            <a
              href="/contact"
              onClick={(e) => handleInternalLink(e, '/contact')}
              className="inline-flex items-center gap-1.5 h-9 lg:h-8 xl:h-9 px-4 bg-white text-[#111111] font-medium hover:bg-[#e5e5e5] transition-colors whitespace-nowrap shrink-0"
            >
              Get in Touch
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#e5e5e5] hover:text-white underline underline-offset-4 decoration-white/35 hover:decoration-white transition-colors whitespace-nowrap shrink-0"
            >
              {PROFILE.linkedinLabel}
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <a
              href={`mailto:${PROFILE.email}`}
              className="hidden sm:inline font-mono text-[11.5px] xl:text-[12px] text-[#b5b5b5] hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {PROFILE.email}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
