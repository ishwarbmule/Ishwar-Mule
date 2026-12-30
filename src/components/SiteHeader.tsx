import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PROFILE } from '@/src/lib/resume-data';
import { getActiveNavSection, type RouteMatch } from '@/src/lib/router';
import { BrandMark } from '@/src/components/BrandMark';
import { DownloadPdfButton } from '@/src/components/DownloadPdfButton';

interface SiteHeaderProps {
  route: RouteMatch;
  onNavigate: (path: string) => void;
  pdfVariant?: 'v1' | 'v1-a4';
  pdfLabel?: string;
}

const NAV_ITEMS: { key: 'home' | 'portfolio' | 'case-studies' | 'blog' | 'contact'; label: string; href: string }[] = [
  { key: 'home', label: 'Home', href: '/' },
  { key: 'portfolio', label: 'Portfolio', href: '/portfolio' },
  { key: 'case-studies', label: 'Case Studies', href: '/case-studies' },
  { key: 'blog', label: 'Blog', href: '/blog' },
  { key: 'contact', label: 'Contact', href: '/contact' },
];

export function SiteHeader({
  route,
  onNavigate,
  pdfVariant = 'v1',
  pdfLabel = 'Download PDF',
}: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const activeKey = getActiveNavSection(route);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(href);
  };

  return (
    <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#111111]">
      {/* Strictly 3 zones: Brand (IM + wordmark), 5 concise single-line links, 1 primary CTA */}
      <div className="max-w-[1220px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
        <a
          href="/"
          onClick={(e) => handleNavClick(e, '/')}
          className="inline-flex items-center gap-2.5 font-mono text-sm font-semibold tracking-tight text-[#111111] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
        >
          <BrandMark size={26} variant="ink" />
          <span>{PROFILE.fullName.toUpperCase()}</span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-xs font-medium text-[#525252]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeKey === item.key;
            return (
              <a
                key={item.key}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => handleNavClick(e, item.href)}
                className={`whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111111] ${
                  isActive
                    ? 'text-[#111111] font-semibold underline underline-offset-4'
                    : 'hover:text-[#111111]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:block">
            <DownloadPdfButton variant={pdfVariant} label={pdfLabel} size="sm" />
          </div>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Responsive mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#111111] bg-white px-4 py-3 space-y-2">
          <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-[#e5e5e5]">
            {NAV_ITEMS.map((item) => {
              const isActive = activeKey === item.key;
              return (
                <a
                  key={item.key}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={`py-2.5 text-sm font-medium transition-colors ${
                    isActive ? 'text-[#111111] font-semibold' : 'text-[#525252] hover:text-[#111111]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
          <div className="pt-2 border-t border-[#111111] sm:hidden">
            <DownloadPdfButton variant={pdfVariant} label={pdfLabel} size="sm" className="w-full" />
          </div>
        </div>
      )}
    </header>
  );
}
