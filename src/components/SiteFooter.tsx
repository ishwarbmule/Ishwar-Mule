import { Mail, MapPin, Phone } from 'lucide-react';
import { PROFILE } from '@/src/lib/resume-data';
import { BrandMark } from '@/src/components/BrandMark';
import { FooterAboutBanner } from '@/src/components/FooterAboutBanner';

interface SiteFooterProps {
  onNavigate: (path: string) => void;
  onOpenA4Copy: () => void;
}

export function SiteFooter({ onNavigate, onOpenA4Copy }: SiteFooterProps) {
  const linkClass =
    'text-xs text-[#404040] hover:text-[#111111] hover:underline underline-offset-4 transition-colors cursor-pointer text-left';

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    onNavigate(href);
  };

  return (
    <footer className="no-print border-t border-[#111111] bg-[#fafafa] mt-10">
      <div className="max-w-[1220px] mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr_1fr] gap-8">
          {/* Brand Column */}
          <div className="space-y-3">
            <a
              href="/"
              onClick={(e) => handleLink(e, '/')}
              className="inline-flex items-center gap-2.5 font-mono text-sm font-semibold text-[#111111]"
            >
              <BrandMark size={28} variant="ink" />
              <span>{PROFILE.fullName.toUpperCase()}</span>
            </a>
            <p className="text-xs text-[#525252] leading-relaxed max-w-sm">
              Full-stack digital marketing lead and AI-augmented software and web developer delivering SEO, GEO, custom ERPs, and multi-tenant SaaS products.
            </p>
            <div className="space-y-1 pt-1 font-mono text-[11px] text-[#404040]">
              <a href={`mailto:${PROFILE.email}`} className="flex items-center gap-2 hover:text-[#111111] hover:underline">
                <Mail className="w-3.5 h-3.5 shrink-0 text-[#666666]" />
                {PROFILE.email}
              </a>
              <a href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`} className="flex items-center gap-2 hover:text-[#111111] hover:underline tabular">
                <Phone className="w-3.5 h-3.5 shrink-0 text-[#666666]" />
                {PROFILE.phone}
              </a>
              <div className="flex items-center gap-2 text-[#525252]">
                <MapPin className="w-3.5 h-3.5 shrink-0 text-[#666666]" />
                {PROFILE.location}
              </div>
            </div>
          </div>

          {/* Primary Pages */}
          <div className="space-y-2.5">
            <h2 className="font-mono text-[10.5px] font-semibold text-[#111111] border-b border-[#d4d4d4] pb-1.5">
              PAGES
            </h2>
            <nav aria-label="Footer pages" className="flex flex-col gap-2">
              <a href="/" onClick={(e) => handleLink(e, '/')} className={linkClass}>
                Home
              </a>
              <button type="button" onClick={onOpenA4Copy} className={linkClass}>
                V1 Copy · A4 (2 Pages)
              </button>
              <a href="/portfolio" onClick={(e) => handleLink(e, '/portfolio')} className={linkClass}>
                Portfolio
              </a>
              <a href="/case-studies" onClick={(e) => handleLink(e, '/case-studies')} className={linkClass}>
                Case Studies
              </a>
            </nav>
          </div>

          {/* Publications & Contact */}
          <div className="space-y-2.5">
            <h2 className="font-mono text-[10.5px] font-semibold text-[#111111] border-b border-[#d4d4d4] pb-1.5">
              NEWSROOM
            </h2>
            <nav aria-label="Footer newsroom" className="flex flex-col gap-2">
              <a href="/blog" onClick={(e) => handleLink(e, '/blog')} className={linkClass}>
                Blog &amp; Newsroom
              </a>
              <a href="/contact" onClick={(e) => handleLink(e, '/contact')} className={linkClass}>
                Contact Us
              </a>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                LinkedIn
              </a>
            </nav>
          </div>

          {/* Legal */}
          <div className="space-y-2.5">
            <h2 className="font-mono text-[10.5px] font-semibold text-[#111111] border-b border-[#d4d4d4] pb-1.5">
              LEGAL
            </h2>
            <nav aria-label="Footer legal" className="flex flex-col gap-2">
              <a href="/privacy-policy" onClick={(e) => handleLink(e, '/privacy-policy')} className={linkClass}>
                Privacy Policy
              </a>
              <a href="/terms" onClick={(e) => handleLink(e, '/terms')} className={linkClass}>
                Terms &amp; Conditions
              </a>
            </nav>
          </div>
        </div>
      </div>

      {/* Full-width 4:1 (1584 x 396 px ratio) LinkedIn-style About Me banner */}
      <FooterAboutBanner onNavigate={onNavigate} />

      <div className="max-w-[1220px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono text-[10.5px] text-[#525252]">
        <span>
          © 2026 {PROFILE.fullName} · {PROFILE.docNumber} · All rights reserved
        </span>
        <span>
          Hover any media frame to view true color
        </span>
      </div>
    </footer>
  );
}
