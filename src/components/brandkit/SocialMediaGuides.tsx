import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { LOGO_PLACEMENT_MATRIX, VIDEO_SPECS } from '@/src/lib/brand-kit-data';
import { PROFILE } from '@/src/lib/resume-data';

/**
 * Interactive visual blueprints for social media posts, carousels,
 * vertical video safe zones, and 16:9 thumbnails.
 */
export function SocialMediaGuides() {
  const [showGuides, setShowGuides] = useState(true);

  return (
    <div className="space-y-8">
      {/* Section Header + Guide Toggle */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#111111] pb-4">
        <div className="space-y-1">
          <p className="font-mono text-[10.5px] font-semibold tracking-[0.06em] text-[#666666]">
            SECTION 08 · SOCIAL &amp; VIDEO SYSTEMS
          </p>
          <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
            Social Media Posts &amp; Video Blueprints
          </h2>
          <p className="text-sm text-[#525252] max-w-2xl">
            Exact safe zones, logo placement corners, lower-third styles, and caption rules for creating consistent posts, carousels, Reels, Shorts, and YouTube thumbnails.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowGuides((prev) => !prev)}
          className="inline-flex items-center gap-2 h-9 px-3.5 border border-[#111111] bg-white text-xs font-mono font-medium text-[#111111] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
        >
          {showGuides ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          {showGuides ? 'Hide Safe-Zone Guides' : 'Show Safe-Zone Guides'}
        </button>
      </div>

      {/* Live Canvas Mockups Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 4:5 Feed Post (Light Editorial) */}
        <div className="lg:col-span-4 space-y-2.5">
          <div className="flex items-center justify-between font-mono text-[10.5px] text-[#525252]">
            <span className="font-semibold text-[#111111]">01. FEED POST · 4:5</span>
            <span>1080 × 1350 PX</span>
          </div>
          <div className="relative aspect-[4/5] w-full bg-white border border-[#111111] overflow-hidden p-7 flex flex-col justify-between dwg-grid-paper">
            {showGuides && (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-4 border border-dashed border-[#111111]/40"
                />
                <span className="pointer-events-none absolute top-0.5 right-2 font-mono text-[8px] text-[#666666]">
                  72px safe margin
                </span>
              </>
            )}

            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BrandMark size={22} variant="ink" showTicks={false} />
                <span className="font-mono text-[9px] font-semibold tracking-[0.04em] text-[#111111]">
                  {PROFILE.fullName.toUpperCase()}
                </span>
              </div>
              <span className="font-mono text-[9px] text-[#666666]">SEO · GEO</span>
            </div>

            <div className="relative space-y-3 my-auto py-4">
              <p className="font-mono text-[9px] font-semibold tracking-[0.06em] text-[#666666]">
                CASE NOTE · 04
              </p>
              <h3 className="text-[22px] leading-[1.12] font-semibold tracking-[-0.025em] text-[#111111]">
                43% organic lift from clean entity schema.
              </h3>
              <p className="text-[11px] leading-[1.45] text-[#404040]">
                Replace bloated blog fluff with direct answers, verified tables, and structured FAQ markup.
              </p>
              <div className="pt-2.5 border-t border-[#111111] flex items-baseline gap-4">
                <div>
                  <div className="font-mono text-base font-semibold text-[#111111] tabular">43%</div>
                  <div className="font-mono text-[8px] text-[#666666]">ORGANIC LIFT</div>
                </div>
                <div className="border-l border-[#d4d4d4] pl-4">
                  <div className="font-mono text-base font-semibold text-[#111111] tabular">90 d</div>
                  <div className="font-mono text-[8px] text-[#666666]">ROLLOUT</div>
                </div>
              </div>
            </div>

            <div className="relative pt-2.5 border-t border-[#d4d4d4] flex items-center justify-between font-mono text-[9px] text-[#525252]">
              <span>@ishwarmule</span>
              <span>SWIPE →</span>
            </div>
          </div>
          <p className="text-[11.5px] text-[#525252]">
            Light mode template for LinkedIn &amp; Instagram educational posts. Logo sits top-left with ticks disabled below 36px.
          </p>
        </div>

        {/* 1:1 Square Dark Metric Card */}
        <div className="lg:col-span-4 space-y-2.5">
          <div className="flex items-center justify-between font-mono text-[10.5px] text-[#525252]">
            <span className="font-semibold text-[#111111]">02. SQUARE POST · 1:1</span>
            <span>1080 × 1080 PX</span>
          </div>
          <div className="relative aspect-square w-full bg-[#0e0e0e] text-white border border-[#111111] overflow-hidden p-7 flex flex-col justify-between bg-[linear-gradient(to_right,rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[length:28px_28px]">
            {showGuides && (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-4 border border-dashed border-white/35"
                />
                <span className="pointer-events-none absolute top-0.5 right-2 font-mono text-[8px] text-white/60">
                  80px safe margin
                </span>
              </>
            )}

            <div className="relative flex items-center justify-between">
              <span className="font-mono text-[9px] font-semibold tracking-[0.06em] text-[#a3a3a3]">
                PROOF · METRIC CARD
              </span>
              <BrandMark size={22} variant="paper" showTicks={false} />
            </div>

            <div className="relative space-y-2">
              <div className="font-mono text-[42px] leading-none font-semibold tracking-[-0.03em] tabular">
                2,700+
              </div>
              <p className="text-[13px] font-medium text-[#e5e5e5]">
                Qualified B2B leads generated through structured search and automated follow-up pipelines.
              </p>
            </div>

            <div className="relative pt-2.5 border-t border-white/20 flex items-center justify-between font-mono text-[9px] text-[#a3a3a3]">
              <span>{PROFILE.linkedinLabel}</span>
              <span>RES-IM-2026</span>
            </div>
          </div>
          <p className="text-[11.5px] text-[#525252]">
            Dark variant for milestone stats and quote cards. Use Paper IM mark in top-right or top-left corner, never both.
          </p>
        </div>

        {/* 9:16 Vertical Video / Reels / Shorts Safe Zone */}
        <div className="lg:col-span-4 space-y-2.5">
          <div className="flex items-center justify-between font-mono text-[10.5px] text-[#525252]">
            <span className="font-semibold text-[#111111]">03. REELS / SHORTS · 9:16</span>
            <span>1080 × 1920 PX</span>
          </div>
          <div className="relative aspect-[9/16] w-[236px] max-w-full mx-auto bg-[#171717] text-white border border-[#111111] overflow-hidden flex flex-col justify-between">
            {/* Subtle drafting backdrop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[length:24px_24px]"
            />

            {/* Danger Zone Overlays */}
            {showGuides && (
              <>
                <div className="pointer-events-none absolute top-0 left-0 right-0 h-[11.5%] bg-white/10 border-b border-dashed border-white/40 flex items-center justify-center">
                  <span className="font-mono text-[7.5px] text-white/75">TOP UI · 220px</span>
                </div>
                <div className="pointer-events-none absolute top-[35%] bottom-[20%] right-0 w-[15%] bg-white/10 border-l border-dashed border-white/40 flex items-center justify-center">
                  <span className="font-mono text-[7px] text-white/75 [writing-mode:vertical-rl]">
                    ICONS · 160px
                  </span>
                </div>
                <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-[19.8%] bg-white/10 border-t border-dashed border-white/40 flex items-end justify-center pb-1.5">
                  <span className="font-mono text-[7.5px] text-white/75">CAPTION / CTA · 380px</span>
                </div>
              </>
            )}

            {/* Safe Watermark Bug */}
            <div className="relative pt-[14%] pl-[6%] flex items-center gap-1.5 opacity-85">
              <BrandMark size={18} variant="paper" showTicks={false} />
              <span className="font-mono text-[7.5px] tracking-[0.04em] text-white/90">
                ISHWAR.MULE
              </span>
            </div>

            {/* Subject / Screen Area + Lower Third */}
            <div className="relative px-[6%] pr-[18%] my-auto space-y-2">
              <div className="border border-white/25 bg-black/35 p-2 text-center">
                <span className="font-mono text-[8px] text-white/60">
                  SPEAKER / UI FRAME
                </span>
              </div>

              {/* Official Lower-Third Example */}
              <div className="border-l-[3px] border-white bg-[#111111]/95 px-2.5 py-1.5">
                <div className="text-[9.5px] font-semibold leading-tight text-white">
                  Ishwar B. Mule
                </div>
                <div className="font-mono text-[7px] text-[#d4d4d4] tracking-[0.03em]">
                  GROWTH &amp; SOFTWARE
                </div>
              </div>
            </div>

            {/* Official Subtitle Example (above bottom danger zone) */}
            <div className="relative px-[7%] pr-[17%] pb-[23%] flex justify-center">
              <div className="bg-[#111111]/90 px-2.5 py-1 text-center text-[9px] font-semibold leading-[1.25] text-white border border-white/15">
                Stop adding fluff to your site.
                <br />
                Lead with one direct answer.
              </div>
            </div>
          </div>
          <p className="text-[11.5px] text-[#525252]">
            Watermark sits at x=64px, y=240px (80% opacity). Subtitles stay inside a sharp #111111 box above the bottom 380px danger zone.
          </p>
        </div>
      </div>

      {/* 16:9 Thumbnail + Carousel Slide Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 16:9 YouTube / X Thumbnail */}
        <div className="lg:col-span-5 space-y-2.5">
          <div className="flex items-center justify-between font-mono text-[10.5px] text-[#525252]">
            <span className="font-semibold text-[#111111]">04. VIDEO THUMBNAIL · 16:9</span>
            <span>1280 × 720 PX</span>
          </div>
          <div className="relative aspect-video w-full bg-[#0e0e0e] text-white border border-[#111111] overflow-hidden p-5 flex flex-col justify-between bg-[linear-gradient(to_right,rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[length:28px_28px]">
            <div className="flex items-center justify-between">
              <BrandMark size={20} variant="paper" showTicks={false} />
              <span className="font-mono text-[8.5px] text-[#a3a3a3]">BUILD LOG · 07</span>
            </div>

            <div className="grid grid-cols-[1.25fr_0.75fr] gap-4 items-center my-auto">
              <div className="space-y-1">
                <h3 className="text-[22px] sm:text-[26px] leading-[1.04] font-semibold tracking-[-0.03em] text-white">
                  PostgreSQL to MySQL.
                </h3>
                <p className="font-mono text-[9.5px] text-[#d4d4d4]">
                  26,142 ROWS · ZERO LOSS
                </p>
              </div>
              <div className="aspect-[4/3] border border-white/30 bg-[#1a1a1a] flex items-center justify-center font-mono text-[8px] text-[#a3a3a3] text-center p-2">
                CLEAN UI OR
                <br />
                PORTRAIT CROP
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="font-mono text-[8.5px] text-[#a3a3a3]">NO CLICKBAIT ARROWS</span>
              {showGuides && (
                <span className="font-mono text-[8px] text-white/75 border border-dashed border-white/45 bg-black/60 px-2 py-0.5">
                  DURATION · 12:40
                </span>
              )}
            </div>
          </div>
          <p className="text-[11.5px] text-[#525252]">
            Max 4 headline words on the left, one clean screenshot or cutout portrait on the right. Keep bottom-right clear for the platform timestamp.
          </p>
        </div>

        {/* 4-Slide Carousel Blueprint */}
        <div className="lg:col-span-7 space-y-2.5">
          <div className="flex items-center justify-between font-mono text-[10.5px] text-[#525252]">
            <span className="font-semibold text-[#111111]">05. CAROUSEL FLOW · 4 SLIDE SYSTEM</span>
            <span>CONSISTENT GRID</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {/* Slide 1: Cover */}
            <div className="aspect-[4/5] bg-[#0e0e0e] text-white border border-[#111111] p-3 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <BrandMark size={14} variant="paper" showTicks={false} />
                <span className="font-mono text-[7.5px] text-[#a3a3a3]">01/04</span>
              </div>
              <div className="space-y-1">
                <div className="font-mono text-[7px] text-[#a3a3a3]">COVER</div>
                <div className="text-[11.5px] font-semibold leading-tight">
                  GEO vs SEO in 5 minutes
                </div>
              </div>
              <div className="font-mono text-[7px] text-[#d4d4d4] border-t border-white/20 pt-1.5">
                SWIPE →
              </div>
            </div>

            {/* Slide 2: Point */}
            <div className="aspect-[4/5] bg-white text-[#111111] border border-[#111111] p-3 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <BrandMark size={14} variant="ink" showTicks={false} />
                <span className="font-mono text-[7.5px] text-[#666666]">02/04</span>
              </div>
              <div className="space-y-1">
                <div className="font-mono text-[7px] text-[#666666]">RULE 01</div>
                <div className="text-[10.5px] font-semibold leading-tight">
                  Answer first. Context second.
                </div>
                <div className="h-[1px] w-8 bg-[#111111]" />
                <p className="text-[8px] text-[#525252] leading-snug">
                  One clear paragraph beats 600 words of intro filler.
                </p>
              </div>
              <div className="font-mono text-[7px] text-[#666666] border-t border-[#d4d4d4] pt-1.5">
                @ishwarmule
              </div>
            </div>

            {/* Slide 3: Metric */}
            <div className="aspect-[4/5] bg-[#fafafa] text-[#111111] border border-[#111111] p-3 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <BrandMark size={14} variant="ink" showTicks={false} />
                <span className="font-mono text-[7.5px] text-[#666666]">03/04</span>
              </div>
              <div className="space-y-1">
                <div className="font-mono text-[7px] text-[#666666]">PROOF</div>
                <div className="font-mono text-lg font-semibold leading-none tabular">42</div>
                <p className="text-[8px] text-[#525252] leading-snug">
                  Modules shipped inside one construction platform.
                </p>
              </div>
              <div className="font-mono text-[7px] text-[#666666] border-t border-[#d4d4d4] pt-1.5">
                @ishwarmule
              </div>
            </div>

            {/* Slide 4: Outro CTA */}
            <div className="aspect-[4/5] bg-[#111111] text-white border border-[#111111] p-3 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[7px] text-[#a3a3a3]">OUTRO</span>
                <span className="font-mono text-[7.5px] text-[#a3a3a3]">04/04</span>
              </div>
              <div className="space-y-2">
                <BrandMark size={20} variant="paper" showTicks={false} />
                <div className="text-[10.5px] font-semibold leading-tight">
                  Save for your next sprint.
                </div>
                <div className="inline-block bg-white text-[#111111] font-mono text-[7px] font-semibold px-1.5 py-0.5">
                  CONTACT ↗
                </div>
              </div>
              <div className="font-mono text-[6.5px] text-[#a3a3a3] border-t border-white/20 pt-1.5 truncate">
                {PROFILE.email}
              </div>
            </div>
          </div>
          <p className="text-[11.5px] text-[#525252]">
            Keep the top row locked across all slides: IM mark pinned top-left and page counter (<span className="font-mono">01/04</span>) pinned top-right. Alternate dark cover/outro with crisp white or <span className="font-mono">#FAFAFA</span> interior slides for pacing.
          </p>
        </div>
      </div>

      {/* Logo Placement Matrix Table */}
      <div className="space-y-3">
        <h3 className="text-base font-semibold text-[#111111]">
          Logo Placement Matrix (Which Logo Goes Where)
        </h3>
        <div className="border border-[#111111] overflow-x-auto bg-white">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-[#111111] bg-[#fafafa] font-mono text-[10px] font-semibold text-[#111111]">
                <th className="py-2.5 px-3 border-r border-[#d4d4d4]">CHANNEL / FORMAT</th>
                <th className="py-2.5 px-3 border-r border-[#d4d4d4]">DIMENSIONS</th>
                <th className="py-2.5 px-3 border-r border-[#d4d4d4]">LOGO VARIANT</th>
                <th className="py-2.5 px-3 border-r border-[#d4d4d4]">EXACT PLACEMENT</th>
                <th className="py-2.5 px-3 border-r border-[#d4d4d4]">SIZE RULE</th>
                <th className="py-2.5 px-3">AVOID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e5e5] text-xs">
              {LOGO_PLACEMENT_MATRIX.map((row) => (
                <tr key={row.format} className="align-top hover:bg-[#fafafa]">
                  <td className="py-2.5 px-3 border-r border-[#e5e5e5] font-medium text-[#111111]">
                    {row.format}
                  </td>
                  <td className="py-2.5 px-3 border-r border-[#e5e5e5] font-mono text-[11px] text-[#404040] tabular">
                    {row.dimensions}
                  </td>
                  <td className="py-2.5 px-3 border-r border-[#e5e5e5] text-[#404040]">
                    {row.variant}
                  </td>
                  <td className="py-2.5 px-3 border-r border-[#e5e5e5] text-[#404040]">
                    {row.placement}
                  </td>
                  <td className="py-2.5 px-3 border-r border-[#e5e5e5] text-[#404040]">
                    {row.sizeRule}
                  </td>
                  <td className="py-2.5 px-3 text-[#666666]">{row.avoid}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Video Production Specification Grid */}
      <div className="space-y-3">
        <h3 className="text-base font-semibold text-[#111111]">
          Video Making Specifications (Reels, Shorts, YouTube, Demos)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-[#111111] bg-white">
          {VIDEO_SPECS.map((spec) => (
            <div
              key={spec.label}
              className="p-4 border-r border-b border-[#111111] space-y-1.5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-mono text-[10.5px] font-semibold text-[#666666]">
                  {spec.label.toUpperCase()}
                </span>
                <span className="font-mono text-xs font-semibold text-[#111111] tabular">
                  {spec.value}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#404040]">{spec.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
