import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Printer,
  Square,
  CheckSquare,
} from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { FooterAboutBanner } from '@/src/components/FooterAboutBanner';
import { SocialMediaGuides } from '@/src/components/brandkit/SocialMediaGuides';
import { Button } from '@/src/components/ui/button';
import { PROFILE } from '@/src/lib/resume-data';
import { resolveMediaUrl } from '@/src/lib/media-resolver';
import {
  ASPECT_RATIO_RULES,
  BANNED_WORDS,
  BRAND_COLORS,
  buildBrandMarkSvg,
  COPY_DO_DONT,
  PUBLISH_CHECKLIST,
  SPACING_TOKENS,
  TYPE_SPECIMENS,
} from '@/src/lib/brand-kit-data';

interface BrandKitPageProps {
  onNavigate: (path: string) => void;
}

const SECTION_LINKS = [
  { id: 'overview', code: '01', label: 'Overview' },
  { id: 'logo', code: '02', label: 'Logo System' },
  { id: 'colors', code: '03', label: 'Color Tokens' },
  { id: 'typography', code: '04', label: 'Typography' },
  { id: 'grid', code: '05', label: 'Grid & Ratios' },
  { id: 'components', code: '06', label: 'UI Components' },
  { id: 'linkedin-banner', code: '07', label: 'Banner Example' },
  { id: 'social-video', code: '08', label: 'Social & Video' },
  { id: 'voice', code: '09', label: 'Voice & Copy' },
  { id: 'checklist', code: '10', label: 'QA Checklist' },
] as const;

export function BrandKitPage({ onNavigate }: BrandKitPageProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showBannerGuides, setShowBannerGuides] = useState(true);
  const [activeDemoTab, setActiveDemoTab] = useState<'overview' | 'specs' | 'metrics'>('overview');
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});

  const copyText = (text: string, key: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current));
    }, 1600);
  };

  const downloadSvg = (variant: 'ink' | 'paper', showTicks: boolean) => {
    const svg = buildBrandMarkSvg(variant, showTicks, 512);
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `im-monogram-${variant}${showTicks ? '-ticks' : '-compact'}.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const checkedCount = PUBLISH_CHECKLIST.filter((item) => checkedIds[item.id]).length;

  return (
    <div className="min-h-screen bg-white text-[#111111] flex flex-col">
      {/* Standalone Brand Manual Header (Unlinked from public site navigation) */}
      <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#111111]">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <BrandMark size={26} variant="ink" />
            <div className="min-w-0">
              <div className="font-mono text-xs sm:text-sm font-semibold tracking-tight text-[#111111] truncate">
                <span className="hidden sm:inline">{PROFILE.fullName.toUpperCase()} · </span>BRAND KIT
              </div>
              <div className="hidden sm:block font-mono text-[9.5px] text-[#666666]">
                DOC IM-BK-2026 · REV 01 · PUBLIC REFERENCE
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => copyText(`${window.location.origin}/brandkit`, 'url')}
              className="hidden sm:inline-flex items-center gap-1.5 h-8 px-3 border border-[#d4d4d4] bg-white font-mono text-[11px] text-[#111111] hover:border-[#111111] transition-colors cursor-pointer"
            >
              {copiedKey === 'url' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'url' ? 'Copied URL' : 'Copy URL'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 h-8 px-3 border border-[#111111] bg-[#111111] text-white font-mono text-[11px] hover:bg-[#262626] transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print Spec</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-1.5 h-8 px-3 border border-[#111111] bg-white text-[#111111] font-mono text-[11px] hover:bg-[#f4f4f5] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Portfolio</span>
            </button>
          </div>
        </div>

        {/* Sticky Section Jump Bar */}
        <nav
          aria-label="Brand kit sections"
          className="border-t border-[#e5e5e5] bg-[#fafafa] overflow-x-auto"
        >
          <div className="max-w-[1220px] mx-auto px-4 sm:px-6 flex items-center gap-5 h-9">
            {SECTION_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                className="font-mono text-[10.5px] text-[#525252] hover:text-[#111111] whitespace-nowrap shrink-0 transition-colors"
              >
                <span className="text-[#a3a3a3] mr-1">{link.code}</span>
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      </header>

      <main className="flex-1 w-full">
        {/* 01 · Overview Hero */}
        <section id="overview" className="scroll-mt-28 border-b border-[#111111] bg-white dwg-grid-paper">
          <div className="max-w-[1220px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-6">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10.5px] font-semibold tracking-[0.06em] text-[#525252]">
              <span>SECTION 01 · DESIGN &amp; BRAND SYSTEM</span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span>INDEXABLE · /BRANDKIT</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-8 items-end">
              <div className="space-y-3">
                <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.03em] leading-[1.06] text-[#111111] text-balance">
                  Brand Kit &amp; UI Architecture Guidelines
                </h1>
                <p className="text-sm sm:text-base text-[#404040] leading-relaxed max-w-2xl">
                  Single source of truth for {PROFILE.fullName} visual identity, web interface components, logo placement rules, social media post layouts, video production specs, and writing standards.
                </p>
              </div>

              <div className="border border-[#111111] bg-white divide-y divide-[#e5e5e5] font-mono text-xs">
                <div className="px-3.5 py-2 flex justify-between gap-4">
                  <span className="text-[#666666]">PRIMARY SYSTEM</span>
                  <span className="font-semibold text-[#111111]">Monochrome Spec Sheet</span>
                </div>
                <div className="px-3.5 py-2 flex justify-between gap-4">
                  <span className="text-[#666666]">TYPEFACES</span>
                  <span className="font-semibold text-[#111111]">IBM Plex Sans + Mono</span>
                </div>
                <div className="px-3.5 py-2 flex justify-between gap-4">
                  <span className="text-[#666666]">CORNER RADIUS</span>
                  <span className="font-semibold text-[#111111]">0px Sharp (Avatar Only Circle)</span>
                </div>
                <div className="px-3.5 py-2 flex justify-between gap-4">
                  <span className="text-[#666666]">MEDIA DEFAULT</span>
                  <span className="font-semibold text-[#111111]">Grayscale · Color on Hover</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-16">
          {/* 02 · Logo System */}
          <section id="logo" className="scroll-mt-28 space-y-6">
            <div className="border-b border-[#111111] pb-4 space-y-1">
              <p className="font-mono text-[10.5px] font-semibold tracking-[0.06em] text-[#666666]">
                SECTION 02 · MARK &amp; LOCKUP
              </p>
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
                Logo System &amp; Clear-Space Rules
              </h2>
              <p className="text-sm text-[#525252] max-w-2xl">
                Architectural IM monogram framed with optional corner registration ticks. Use the Ink mark on light surfaces and Paper mark on dark surfaces. Disable ticks when exporting below 36px to keep edges razor sharp.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Ink Full */}
              <div className="border border-[#111111] bg-white flex flex-col">
                <div className="aspect-square flex items-center justify-center bg-[#fafafa] border-b border-[#d4d4d4] p-8">
                  <BrandMark size={108} variant="ink" showTicks />
                </div>
                <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="font-mono text-xs font-semibold text-[#111111]">Ink Primary (Ticks ON)</div>
                    <p className="text-[11.5px] text-[#525252] mt-0.5">Web header, print mastheads, 48px+ social headers.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadSvg('ink', true)}
                    className="inline-flex items-center justify-center gap-1.5 h-8 px-3 border border-[#111111] font-mono text-[11px] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Download SVG
                  </button>
                </div>
              </div>

              {/* Ink Compact */}
              <div className="border border-[#111111] bg-white flex flex-col">
                <div className="aspect-square flex items-center justify-center bg-[#fafafa] border-b border-[#d4d4d4] p-8">
                  <BrandMark size={108} variant="ink" showTicks={false} />
                </div>
                <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="font-mono text-xs font-semibold text-[#111111]">Ink Compact (Ticks OFF)</div>
                    <p className="text-[11.5px] text-[#525252] mt-0.5">Favicons (16px to 32px), small carousel headers, UI icons.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadSvg('ink', false)}
                    className="inline-flex items-center justify-center gap-1.5 h-8 px-3 border border-[#111111] font-mono text-[11px] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Download SVG
                  </button>
                </div>
              </div>

              {/* Paper Full */}
              <div className="border border-[#111111] bg-white flex flex-col">
                <div className="aspect-square flex items-center justify-center bg-[#0e0e0e] border-b border-[#111111] p-8">
                  <BrandMark size={108} variant="paper" showTicks />
                </div>
                <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="font-mono text-xs font-semibold text-[#111111]">Paper Inverse (Ticks ON)</div>
                    <p className="text-[11.5px] text-[#525252] mt-0.5">Dark video end-cards, dark slide covers, presentation intros.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadSvg('paper', true)}
                    className="inline-flex items-center justify-center gap-1.5 h-8 px-3 border border-[#111111] font-mono text-[11px] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Download SVG
                  </button>
                </div>
              </div>

              {/* Paper Compact */}
              <div className="border border-[#111111] bg-white flex flex-col">
                <div className="aspect-square flex items-center justify-center bg-[#0e0e0e] border-b border-[#111111] p-8">
                  <BrandMark size={108} variant="paper" showTicks={false} />
                </div>
                <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="font-mono text-xs font-semibold text-[#111111]">Paper Compact (Ticks OFF)</div>
                    <p className="text-[11.5px] text-[#525252] mt-0.5">Reels/Shorts video watermark bug, dark YouTube thumbnails.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadSvg('paper', false)}
                    className="inline-flex items-center justify-center gap-1.5 h-8 px-3 border border-[#111111] font-mono text-[11px] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Download SVG
                  </button>
                </div>
              </div>
            </div>

            {/* Lockup & Clear Space + Misuse Rules */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="border border-[#111111] bg-white p-6 space-y-4">
                <div className="font-mono text-[10.5px] font-semibold text-[#666666]">
                  HORIZONTAL LOCKUP &amp; CLEAR SPACE (X = MARK WIDTH)
                </div>
                <div className="py-6 px-4 bg-[#fafafa] border border-dashed border-[#111111]/40 flex items-center justify-center">
                  <div className="relative p-4 border border-dashed border-[#666666] bg-white inline-flex items-center gap-3">
                    <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-[#fafafa] px-1 font-mono text-[9px] text-[#666666]">
                      0.25x min
                    </span>
                    <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 bg-[#fafafa] px-1 font-mono text-[9px] text-[#666666]">
                      0.25x min
                    </span>
                    <BrandMark size={40} variant="ink" />
                    <span className="font-mono text-lg font-semibold tracking-tight text-[#111111]">
                      {PROFILE.fullName.toUpperCase()}
                    </span>
                  </div>
                </div>
                <ul className="text-xs text-[#404040] space-y-1.5 list-disc pl-4">
                  <li>Wordmark font: <span className="font-mono font-medium text-[#111111]">IBM Plex Mono SemiBold</span>, uppercase, tight tracking (<span className="font-mono">-0.01em</span>).</li>
                  <li>Gap between IM mark and wordmark equals 0.35x of the square mark width (<span className="font-mono">10px</span> at 28px).</li>
                  <li>Minimum digital size: <span className="font-mono font-medium text-[#111111]">24px</span> (16px favicon uses compact mark without ticks).</li>
                </ul>
              </div>

              <div className="border border-[#111111] bg-white p-6 space-y-4">
                <div className="font-mono text-[10.5px] font-semibold text-[#666666]">
                  LOGO MISUSE (NEVER DO THIS)
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="border border-[#d4d4d4] p-3 bg-[#fafafa] space-y-1.5">
                    <div className="font-mono text-[10px] font-semibold text-[#111111]">01 · NO GRADIENTS</div>
                    <p className="text-[#525252]">Never recolor IM mark with purple, orange, rainbow, or neon glows.</p>
                  </div>
                  <div className="border border-[#d4d4d4] p-3 bg-[#fafafa] space-y-1.5">
                    <div className="font-mono text-[10px] font-semibold text-[#111111]">02 · NO ROUNDED PILL</div>
                    <p className="text-[#525252]">Never mask the square registration box into a rounded app squircle or circle.</p>
                  </div>
                  <div className="border border-[#d4d4d4] p-3 bg-[#fafafa] space-y-1.5">
                    <div className="font-mono text-[10px] font-semibold text-[#111111]">03 · NO DISTORTION</div>
                    <p className="text-[#525252]">Keep 1:1 aspect ratio. Never stretch, skew, rotate, or add drop shadows.</p>
                  </div>
                  <div className="border border-[#d4d4d4] p-3 bg-[#fafafa] space-y-1.5">
                    <div className="font-mono text-[10px] font-semibold text-[#111111]">04 · NO BUSY OVERLAY</div>
                    <p className="text-[#525252]">Never drop raw mark over high-noise photos without a solid Ink or Paper frame.</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 03 · Color Tokens */}
          <section id="colors" className="scroll-mt-28 space-y-6">
            <div className="border-b border-[#111111] pb-4 space-y-1">
              <p className="font-mono text-[10.5px] font-semibold tracking-[0.06em] text-[#666666]">
                SECTION 03 · COLOR &amp; SURFACE TOKENS
              </p>
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
                Monochrome Drafting Palette
              </h2>
              <p className="text-sm text-[#525252] max-w-2xl">
                Strict grayscale UI hierarchy keeps product screenshots, client work, and data metrics as the focal point. Click any swatch to copy its HEX code.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border-t border-l border-[#111111]">
              {BRAND_COLORS.map((c) => {
                const isCopied = copiedKey === c.hex;
                return (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => copyText(c.hex, c.hex)}
                    className="group text-left border-r border-b border-[#111111] bg-white hover:bg-[#fafafa] transition-colors cursor-pointer flex flex-col"
                  >
                    <div
                      className={`h-24 w-full p-3 flex items-start justify-between ${c.bgClass} ${
                        c.bordered ? 'border-b border-[#d4d4d4]' : ''
                      }`}
                    >
                      <span
                        className={`font-mono text-[10px] font-semibold ${
                          c.darkSwatch ? 'text-white' : 'text-[#111111]'
                        }`}
                      >
                        {c.hex}
                      </span>
                      <span
                        className={`font-mono text-[9.5px] ${
                          c.darkSwatch ? 'text-white/80' : 'text-[#525252]'
                        }`}
                      >
                        {isCopied ? 'COPIED' : 'COPY'}
                      </span>
                    </div>
                    <div className="p-3 space-y-1 flex-1">
                      <div className="text-xs font-semibold text-[#111111]">{c.name}</div>
                      <div className="font-mono text-[10px] text-[#666666]">{c.token}</div>
                      <div className="font-mono text-[10px] text-[#525252]">RGB {c.rgb}</div>
                      <div className="font-mono text-[10px] font-medium text-[#111111]">
                        {c.contrastOnWhite || c.contrastOnInk}
                      </div>
                      <p className="text-[11px] leading-snug text-[#525252] pt-1">{c.usage}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="border border-[#111111] bg-[#fafafa] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-0.5">
                <div className="font-mono text-[11px] font-semibold text-[#111111]">
                  MEDIA COLOR RULE (media-gray-hover)
                </div>
                <p className="text-xs text-[#404040]">
                  All portraits, screenshots, and portfolio frames render grayscale at rest (<span className="font-mono">grayscale(100%) contrast(1.04)</span>) and reveal true color on hover or focus. Print exports stay permanently grayscale.
                </p>
              </div>
              <div className="font-mono text-[10.5px] text-[#525252] shrink-0">
                280ms cubic-bezier(0.16, 1, 0.3, 1)
              </div>
            </div>
          </section>

          {/* 04 · Typography */}
          <section id="typography" className="scroll-mt-28 space-y-6">
            <div className="border-b border-[#111111] pb-4 space-y-1">
              <p className="font-mono text-[10.5px] font-semibold tracking-[0.06em] text-[#666666]">
                SECTION 04 · TYPE HIERARCHY
              </p>
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
                Typography System
              </h2>
              <p className="text-sm text-[#525252] max-w-2xl">
                Pair <span className="font-semibold text-[#111111]">IBM Plex Sans</span> for editorial readability with <span className="font-mono font-semibold text-[#111111]">IBM Plex Mono</span> for numbers, labels, dimensions, and metadata. Always enable <span className="font-mono">tabular-nums</span> on metrics.
              </p>
            </div>

            <div className="border border-[#111111] divide-y divide-[#d4d4d4] bg-white">
              {TYPE_SPECIMENS.map((t) => (
                <div
                  key={t.role}
                  className="p-5 grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-4 items-center"
                >
                  <div className="space-y-1 border-b lg:border-b-0 lg:border-r border-[#e5e5e5] pb-3 lg:pb-0 lg:pr-4">
                    <div className="text-xs font-semibold text-[#111111]">{t.role}</div>
                    <div className="font-mono text-[10.5px] text-[#525252]">{t.family} · {t.weight}</div>
                    <div className="font-mono text-[10px] text-[#666666]">
                      {t.sizeSpec} · LH {t.lineHeight} · LS {t.tracking}
                    </div>
                  </div>

                  <div className="space-y-1.5 min-w-0">
                    <div
                      className={
                        t.family === 'IBM Plex Mono'
                          ? 'font-mono text-[#111111] font-semibold text-base sm:text-lg tabular break-words'
                          : t.role.includes('Banner')
                            ? 'font-sans font-semibold tracking-[-0.03em] leading-[1.08] text-2xl sm:text-3xl text-[#111111]'
                            : t.role.includes('Section')
                              ? 'font-sans font-semibold tracking-[-0.02em] text-xl sm:text-2xl text-[#111111]'
                              : t.role.includes('Card')
                                ? 'font-sans font-semibold text-base text-[#111111]'
                                : 'font-sans text-sm text-[#404040] leading-relaxed'
                      }
                    >
                      {t.sample}
                    </div>
                    <p className="text-[11px] text-[#666666]">{t.usage}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 05 · Grid, Spacing & Aspect Ratios */}
          <section id="grid" className="scroll-mt-28 space-y-6">
            <div className="border-b border-[#111111] pb-4 space-y-1">
              <p className="font-mono text-[10.5px] font-semibold tracking-[0.06em] text-[#666666]">
                SECTION 05 · LAYOUT &amp; GEOMETRY
              </p>
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
                Grid, Spacing Scale &amp; Standard Ratios
              </h2>
              <p className="text-sm text-[#525252] max-w-2xl">
                Centered <span className="font-mono">max-w-[1220px]</span> page column with <span className="font-mono">16px</span> mobile gutters and <span className="font-mono">24px</span> desktop gutters. Outer sheet frames use <span className="font-mono">1.2px solid #111111</span>; internal seams use <span className="font-mono">1px solid #d4d4d4</span>.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              <div className="border border-[#111111] bg-white divide-y divide-[#e5e5e5]">
                <div className="px-4 py-2.5 bg-[#fafafa] border-b border-[#111111] font-mono text-[10.5px] font-semibold text-[#111111]">
                  4PX / 8PX SPACING SCALE
                </div>
                {SPACING_TOKENS.map((s) => (
                  <div key={s.name} className="px-4 py-2.5 grid grid-cols-[54px_110px_1fr] gap-3 items-center text-xs">
                    <span className="font-mono font-semibold text-[#111111] tabular">{s.name}</span>
                    <span className="font-mono text-[10.5px] text-[#666666]">{s.tailwind}</span>
                    <span className="text-[#404040]">{s.use}</span>
                  </div>
                ))}
              </div>

              <div className="border border-[#111111] bg-white divide-y divide-[#e5e5e5]">
                <div className="px-4 py-2.5 bg-[#fafafa] border-b border-[#111111] font-mono text-[10.5px] font-semibold text-[#111111]">
                  CANVAS &amp; EXPORT RATIOS
                </div>
                {ASPECT_RATIO_RULES.map((r) => (
                  <div key={r.format} className="px-4 py-3 space-y-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#111111]">{r.format}</span>
                      <span className="font-mono text-[11px] font-semibold text-[#111111] tabular">
                        {r.ratio} · {r.pixels}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#525252]">{r.notes}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 06 · UI Component Library */}
          <section id="components" className="scroll-mt-28 space-y-6">
            <div className="border-b border-[#111111] pb-4 space-y-1">
              <p className="font-mono text-[10.5px] font-semibold tracking-[0.06em] text-[#666666]">
                SECTION 06 · INTERFACE PRIMITIVES
              </p>
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
                UI Components &amp; Interaction States
              </h2>
              <p className="text-sm text-[#525252] max-w-2xl">
                Interactive live samples taken directly from the production site components. Zero pills, zero shadows, crisp border contrast.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Buttons & Inputs */}
              <div className="border border-[#111111] bg-white p-5 space-y-5">
                <div className="space-y-2.5">
                  <div className="font-mono text-[10.5px] font-semibold text-[#666666]">BUTTON VARIANTS</div>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button variant="default">Primary Action</Button>
                    <Button variant="outline">Outline</Button>
                    <Button variant="hairline">Hairline</Button>
                    <Button variant="ghost">Ghost</Button>
                    <Button variant="link">Text Link</Button>
                  </div>
                </div>

                <div className="space-y-2.5 pt-4 border-t border-[#e5e5e5]">
                  <div className="font-mono text-[10.5px] font-semibold text-[#666666]">FORM FIELD SPEC</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="space-y-1 block">
                      <span className="font-mono text-[10px] font-semibold text-[#404040]">FULL NAME</span>
                      <input
                        type="text"
                        readOnly
                        value="Ishwar B. Mule"
                        className="w-full h-9 px-3 border border-[#d4d4d4] focus:border-[#111111] focus:outline-none text-xs bg-white text-[#111111]"
                      />
                    </label>
                    <label className="space-y-1 block">
                      <span className="font-mono text-[10px] font-semibold text-[#404040]">PROJECT SCOPE</span>
                      <input
                        type="text"
                        readOnly
                        value="ERP · SEO/GEO"
                        className="w-full h-9 px-3 border border-[#111111] focus:outline-none text-xs bg-[#fafafa] text-[#111111]"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Tabs, Metadata Labels, & Hover Media Frame */}
              <div className="border border-[#111111] bg-white p-5 space-y-5">
                <div className="space-y-2.5">
                  <div className="font-mono text-[10.5px] font-semibold text-[#666666]">TAB SWITCHER (LIVE)</div>
                  <div className="inline-flex border border-[#111111] bg-white">
                    {(['overview', 'specs', 'metrics'] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setActiveDemoTab(tab)}
                        className={`h-8 px-3.5 font-mono text-[11px] uppercase transition-colors cursor-pointer ${
                          activeDemoTab === tab
                            ? 'bg-[#111111] text-white'
                            : 'text-[#525252] hover:bg-[#f4f4f5] hover:text-[#111111]'
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-[#404040]">
                    {activeDemoTab === 'overview' && 'Active tab uses solid #111111 fill and crisp white text inside a 1px outer frame.'}
                    {activeDemoTab === 'specs' && 'Keep tab labels single-word or concise two-word labels with zero icon clutter.'}
                    {activeDemoTab === 'metrics' && 'Use tabular IBM Plex Mono figures directly below hairline borders.'}
                  </p>
                </div>

                <div className="space-y-2 pt-4 border-t border-[#e5e5e5]">
                  <div className="font-mono text-[10.5px] font-semibold text-[#666666]">PORTRAIT MEDIA HOVER DEMO</div>
                  <div className="group flex items-center gap-4 border border-[#d4d4d4] p-3 bg-[#fafafa]">
                    <div className="w-16 h-16 border border-[#111111] bg-white overflow-hidden shrink-0">
                      <img
                        src={resolveMediaUrl(PROFILE.photoPath, { width: 320 })}
                        alt={PROFILE.fullName}
                        className="media-gray-hover w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="space-y-1 text-xs">
                      <div className="font-semibold text-[#111111]">Hover frame to inspect true color</div>
                      <p className="text-[#525252]">Default state keeps monochrome consistency across grids and cards.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* 07 · Full-Width Live LinkedIn Banner Example */}
        <section id="linkedin-banner" className="scroll-mt-28 border-y border-[#111111] bg-[#fafafa] py-10 space-y-6">
          <div className="max-w-[1220px] mx-auto px-4 sm:px-6 flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <p className="font-mono text-[10.5px] font-semibold tracking-[0.06em] text-[#666666]">
                SECTION 07 · LIVE REFERENCE EXAMPLE (1584 × 396 PX · 4:1)
              </p>
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
                Official LinkedIn Personal Banner Example
              </h2>
              <p className="text-sm text-[#525252] max-w-2xl">
                Moved out of the main portfolio footer and preserved here as the live reference template. Left area stays strictly clear for the circular LinkedIn profile picture; all copy, metrics, and links align inside the right zone.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowBannerGuides((prev) => !prev)}
              className="inline-flex items-center gap-2 h-9 px-3.5 border border-[#111111] bg-white text-xs font-mono font-medium text-[#111111] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
            >
              {showBannerGuides ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showBannerGuides ? 'Hide Avatar Safe Zone' : 'Show Avatar Safe Zone'}
            </button>
          </div>

          {/* Embedded exact 4:1 banner with optional translucent guide overlay */}
          <div className="relative w-full">
            <FooterAboutBanner onNavigate={onNavigate} />

            {showBannerGuides && (
              <div
                aria-hidden="true"
                className="pointer-events-none hidden lg:block absolute inset-0 max-w-[1220px] mx-auto px-6"
              >
                <div className="relative h-full w-full flex">
                  <div className="w-[27%] xl:w-[26%] h-full border-r-2 border-dashed border-white/55 bg-white/[0.04] flex items-start justify-start pt-3">
                    <span className="font-mono text-[10px] font-semibold bg-[#111111]/90 text-white border border-white/40 px-2 py-0.5">
                      AVATAR SAFE ZONE · NO TEXT
                    </span>
                  </div>
                  <div className="flex-1 h-full flex items-start justify-end pt-3 pr-2">
                    <span className="font-mono text-[10px] font-semibold bg-[#111111]/90 text-white border border-white/40 px-2 py-0.5">
                      CONTENT ZONE · 1584 × 396 (4:1)
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="max-w-[1220px] mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="border border-[#111111] bg-white p-3.5 space-y-1">
              <div className="font-mono text-[10px] font-semibold text-[#111111]">01 · EXPORT WITHOUT CIRCLE</div>
              <p className="text-[#525252]">When uploading the PNG directly to LinkedIn, hide the portrait circle overlay so LinkedIn&apos;s own avatar sits cleanly inside the empty left zone.</p>
            </div>
            <div className="border border-[#111111] bg-white p-3.5 space-y-1">
              <div className="font-mono text-[10px] font-semibold text-[#111111]">02 · PERSONAL POSITIONING ONLY</div>
              <p className="text-[#525252]">Lead with the personal value statement and proof metrics (6+ yrs, 43%, 2,700+, 10M+). Skip agency titles on personal banners.</p>
            </div>
            <div className="border border-[#111111] bg-white p-3.5 space-y-1">
              <div className="font-mono text-[10px] font-semibold text-[#111111]">03 · CANVAS &amp; EXPORT</div>
              <p className="text-[#525252]">Export exact <span className="font-mono">1584 × 396 px</span> PNG (sRGB, under 8 MB). Use <span className="font-mono">#0E0E0E</span> background with subtle 36px white 4.5% grid lines.</p>
            </div>
          </div>
        </section>

        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 py-12 space-y-16">
          {/* 08 · Social Media & Video Blueprints */}
          <section id="social-video" className="scroll-mt-28">
            <SocialMediaGuides />
          </section>

          {/* 09 · Voice, Copy & Anti-Slop */}
          <section id="voice" className="scroll-mt-28 space-y-6">
            <div className="border-b border-[#111111] pb-4 space-y-1">
              <p className="font-mono text-[10.5px] font-semibold tracking-[0.06em] text-[#666666]">
                SECTION 09 · COPYWRITING &amp; TONE
              </p>
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
                Voice Rules &amp; Copy Standards
              </h2>
              <p className="text-sm text-[#525252] max-w-2xl">
                Write like a senior engineer explaining work to a peer or CTO. Short sentences, concrete numbers, active voice, zero fluff.
              </p>
            </div>

            <div className="border border-[#111111] overflow-x-auto bg-white">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="border-b border-[#111111] bg-[#fafafa] font-mono text-[10px] font-semibold text-[#111111]">
                    <th className="py-2.5 px-4 border-r border-[#d4d4d4] w-[35%]">DON&apos;T WRITE</th>
                    <th className="py-2.5 px-4 border-r border-[#d4d4d4] w-[38%]">WRITE THIS INSTEAD</th>
                    <th className="py-2.5 px-4">WHY</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e5e5] text-xs">
                  {COPY_DO_DONT.map((row) => (
                    <tr key={row.dont} className="align-top">
                      <td className="py-3 px-4 border-r border-[#e5e5e5] text-[#666666] line-through decoration-[#a3a3a3]">
                        {row.dont}
                      </td>
                      <td className="py-3 px-4 border-r border-[#e5e5e5] font-medium text-[#111111]">
                        {row.do}
                      </td>
                      <td className="py-3 px-4 text-[#404040]">{row.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border border-[#111111] bg-[#fafafa] p-4 space-y-2.5">
              <div className="font-mono text-[10.5px] font-semibold text-[#111111]">
                BANNED PUNCTUATION &amp; FILLER WORDS
              </div>
              <p className="text-xs text-[#404040]">
                Do not use em dashes or en dashes to connect sentences. Use periods, colons, semicolons, or bullet points. Avoid these words in headlines, carousels, captions, and scripts:
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {BANNED_WORDS.map((word) => (
                  <span
                    key={word}
                    className="font-mono text-[10.5px] px-2 py-0.5 border border-[#d4d4d4] bg-white text-[#404040]"
                  >
                    {word}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* 10 · Interactive Pre-Publish QA Checklist */}
          <section id="checklist" className="scroll-mt-28 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#111111] pb-4">
              <div className="space-y-1">
                <p className="font-mono text-[10.5px] font-semibold tracking-[0.06em] text-[#666666]">
                  SECTION 10 · FINAL QA
                </p>
                <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
                  Pre-Publish Brand Checklist
                </h2>
                <p className="text-sm text-[#525252]">
                  Run through this list before exporting any social graphic, slide deck, video edit, or web page.
                </p>
              </div>
              <div className="font-mono text-xs font-semibold text-[#111111] border border-[#111111] px-3 py-1.5 bg-[#fafafa] tabular">
                {checkedCount} / {PUBLISH_CHECKLIST.length} VERIFIED
              </div>
            </div>

            <div className="border border-[#111111] divide-y divide-[#e5e5e5] bg-white">
              {PUBLISH_CHECKLIST.map((item) => {
                const isChecked = Boolean(checkedIds[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleCheck(item.id)}
                    className="w-full px-4 py-3 flex items-start gap-3 text-left hover:bg-[#fafafa] transition-colors cursor-pointer"
                  >
                    {isChecked ? (
                      <CheckSquare className="w-4 h-4 text-[#111111] shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-[#666666] shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                      <span className="font-mono text-[10px] font-semibold text-[#666666] w-16 shrink-0">
                        {item.group.toUpperCase()}
                      </span>
                      <span
                        className={`text-xs ${
                          isChecked ? 'line-through text-[#737373]' : 'text-[#111111]'
                        }`}
                      >
                        {item.text}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      {/* Minimal standalone brand kit footer */}
      <footer className="no-print border-t border-[#111111] bg-[#fafafa]">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono text-[10.5px] text-[#525252]">
          <span>
            {PROFILE.fullName} · Brand Kit Reference (DOC IM-BK-2026)
          </span>
          <span>
            Direct path: /brandkit · Included in sitemap &amp; indexing
          </span>
        </div>
      </footer>
    </div>
  );
}
