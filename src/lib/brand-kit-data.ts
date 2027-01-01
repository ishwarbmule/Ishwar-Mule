export interface ColorToken {
  name: string;
  token: string;
  hex: string;
  bgClass: string;
  rgb: string;
  usage: string;
  contrastOnWhite?: string;
  contrastOnInk?: string;
  darkSwatch?: boolean;
  bordered?: boolean;
}

export interface TypeSpecimen {
  role: string;
  family: 'IBM Plex Sans' | 'IBM Plex Mono';
  weight: string;
  sizeSpec: string;
  lineHeight: string;
  tracking: string;
  sample: string;
  usage: string;
}

export interface LogoPlacementRule {
  format: string;
  dimensions: string;
  variant: string;
  placement: string;
  sizeRule: string;
  avoid: string;
}

export interface VideoSpecItem {
  label: string;
  value: string;
  detail: string;
}

export const BRAND_COLORS: ColorToken[] = [
  {
    name: 'Ink Black',
    token: '--foreground / --rule',
    hex: '#111111',
    bgClass: 'bg-[#111111]',
    rgb: '17, 17, 17',
    usage: 'Primary text, primary buttons, outer frames (1.2px), Ink monogram mark, active borders.',
    contrastOnWhite: '18.9:1 (AAA)',
    darkSwatch: true,
  },
  {
    name: 'Banner Canvas',
    token: 'bg-[#0e0e0e]',
    hex: '#0E0E0E',
    bgClass: 'bg-[#0e0e0e]',
    rgb: '14, 14, 14',
    usage: 'LinkedIn 4:1 banner background, dark video end-cards, high-contrast social covers.',
    contrastOnWhite: '19.3:1 (AAA)',
    darkSwatch: true,
  },
  {
    name: 'Charcoal Hover',
    token: 'hover:bg-[#262626]',
    hex: '#262626',
    bgClass: 'bg-[#262626]',
    rgb: '38, 38, 38',
    usage: 'Primary button hover fill, secondary dark frames inside dark social slides.',
    contrastOnWhite: '15.2:1 (AAA)',
    darkSwatch: true,
  },
  {
    name: 'Secondary Ink',
    token: '--foreground-secondary',
    hex: '#404040',
    bgClass: 'bg-[#404040]',
    rgb: '64, 64, 64',
    usage: 'Body copy, table values, footer links, descriptive captions.',
    contrastOnWhite: '10.4:1 (AAA)',
    darkSwatch: true,
  },
  {
    name: 'Muted Ink',
    token: '--foreground-muted',
    hex: '#666666',
    bgClass: 'bg-[#666666]',
    rgb: '102, 102, 102',
    usage: 'Metadata, mono labels, eyebrow specs, timestamps, helper text.',
    contrastOnWhite: '5.7:1 (AA)',
    darkSwatch: true,
  },
  {
    name: 'Hairline Rule',
    token: '--rule-hairline',
    hex: '#D4D4D4',
    bgClass: 'bg-[#d4d4d4]',
    rgb: '212, 212, 212',
    usage: 'Internal horizontal/vertical dividers, grid seams, inactive hairline buttons, dark-mode body copy.',
    contrastOnInk: '13.1:1 (AAA)',
    bordered: true,
  },
  {
    name: 'Soft Rule',
    token: '--rule-soft',
    hex: '#E5E5E5',
    bgClass: 'bg-[#e5e5e5]',
    rgb: '229, 229, 229',
    usage: 'Row separators inside tables, subtle mobile drawer dividers, dark button hover state.',
    contrastOnInk: '15.3:1 (AAA)',
    bordered: true,
  },
  {
    name: 'Subtle Surface',
    token: '--surface-subtle',
    hex: '#F4F4F5',
    bgClass: 'bg-[#f4f4f5]',
    rgb: '244, 244, 245',
    usage: 'Secondary hover fills, light code blocks, specimen backdrops, ghost button hover.',
    contrastOnInk: '17.3:1 (AAA)',
    bordered: true,
  },
  {
    name: 'Paper Surface',
    token: '--surface',
    hex: '#FAFAFA',
    bgClass: 'bg-[#fafafa]',
    rgb: '250, 250, 250',
    usage: 'Footer strip, sheet headers, spec table header rows, subtle card backdrops.',
    contrastOnInk: '18.1:1 (AAA)',
    bordered: true,
  },
  {
    name: 'Pure White',
    token: '--background',
    hex: '#FFFFFF',
    bgClass: 'bg-[#ffffff]',
    rgb: '255, 255, 255',
    usage: 'Primary canvas, card backgrounds, Paper monogram fill, dark-mode headlines and CTA buttons.',
    contrastOnInk: '18.9:1 (AAA)',
    bordered: true,
  },
];

export const TYPE_SPECIMENS: TypeSpecimen[] = [
  {
    role: 'Banner / Hero Display',
    family: 'IBM Plex Sans',
    weight: '600 SemiBold',
    sizeSpec: 'clamp(1.6rem, 2.85vw, 2.75rem)',
    lineHeight: '1.08',
    tracking: '-0.03em',
    sample: 'I turn growth strategy into working software.',
    usage: 'LinkedIn cover banner, video thumbnails, carousel covers, primary hero headline.',
  },
  {
    role: 'Section Heading (H2)',
    family: 'IBM Plex Sans',
    weight: '600 SemiBold',
    sizeSpec: '24px to 32px',
    lineHeight: '1.15',
    tracking: '-0.02em',
    sample: 'Logo System & Safe-Zone Geometry',
    usage: 'Page section titles, case study headers, social slide main headings.',
  },
  {
    role: 'Card / Module Title (H3)',
    family: 'IBM Plex Sans',
    weight: '600 SemiBold',
    sizeSpec: '16px to 18px',
    lineHeight: '1.3',
    tracking: '-0.01em',
    sample: 'Monogram Construction & Clear Space',
    usage: 'Grid card titles, subsection labels, lower-third speaker name.',
  },
  {
    role: 'Body Copy',
    family: 'IBM Plex Sans',
    weight: '400 Regular',
    sizeSpec: '14px to 15.5px',
    lineHeight: '1.55',
    tracking: '0',
    sample: 'Keep paragraphs short (max 3 sentences). Lead with concrete metrics, clear scope, and working systems.',
    usage: 'Descriptions, article copy, social post slide body text.',
  },
  {
    role: 'Metric Figure',
    family: 'IBM Plex Mono',
    weight: '600 SemiBold',
    sizeSpec: '19px to 28px (tabular-nums)',
    lineHeight: '1.1',
    tracking: '-0.01em',
    sample: '43% · 2,700+ · 10M+ · 1584 × 396',
    usage: 'Proof strips, KPI callouts, video overlay metrics, spec values.',
  },
  {
    role: 'Spec Label / Eyebrow',
    family: 'IBM Plex Mono',
    weight: '500 to 600',
    sizeSpec: '10.5px to 12px',
    lineHeight: '1.4',
    tracking: '0.02em to 0.06em',
    sample: 'REV 01 · DOC IM-BK-2026 · SAFE ZONE 4:1',
    usage: 'Uppercase section tags, footer column headers, slide numbers (01/04), video watermarks.',
  },
];

export const SPACING_TOKENS = [
  { name: '4px', tailwind: 'gap-1 / p-1', use: 'Icon-to-label nudge, inner portrait border ring.' },
  { name: '8px', tailwind: 'gap-2 / p-2', use: 'Button padding gaps, compact chip/tag spacing.' },
  { name: '12px', tailwind: 'gap-3 / p-3', use: 'Dense metadata rows, mobile tick offsets.' },
  { name: '16px', tailwind: 'gap-4 / p-4', use: 'Standard mobile horizontal gutter (px-4), card inner padding.' },
  { name: '24px', tailwind: 'gap-6 / p-6', use: 'Desktop gutter (sm:px-6), major grid spacing, section breaks.' },
  { name: '32px', tailwind: 'gap-8 / p-8', use: 'Footer columns, generous desktop card padding, video margins.' },
  { name: '48px', tailwind: 'py-12', use: 'Editorial section separation on long-form pages and decks.' },
];

export const ASPECT_RATIO_RULES = [
  { format: 'LinkedIn Personal Cover', ratio: '4:1', pixels: '1584 × 396 px', notes: 'Left 26% reserved for profile circle only. Zero text there.' },
  { format: 'Instagram / LinkedIn Portrait Post', ratio: '4:5', pixels: '1080 × 1350 px', notes: 'Highest feed footprint. Keep critical copy within center 920 × 1160 px.' },
  { format: 'Square Feed Post / Carousel', ratio: '1:1', pixels: '1080 × 1080 px', notes: '80px safe margin on all four edges.' },
  { format: 'Reels / Shorts / Vertical Video', ratio: '9:16', pixels: '1080 × 1920 px', notes: 'Keep top 220px, right 160px, bottom 380px free of text/logos.' },
  { format: 'YouTube / X / Video Thumbnail', ratio: '16:9', pixels: '1280 × 720 px', notes: 'Bottom-right 200 × 90 px reserved for duration badge.' },
  { format: 'OpenGraph / Link Share Card', ratio: '1.91:1', pixels: '1200 × 630 px', notes: 'No tiny mono footnotes under 18px; preview renders down to 300px wide.' },
];

export const LOGO_PLACEMENT_MATRIX: LogoPlacementRule[] = [
  {
    format: 'Website Header & Footer',
    dimensions: '26 to 28 px height',
    variant: 'Ink Mark + Wordmark',
    placement: 'Top-left header zone; top-left footer brand column',
    sizeRule: 'Min 24px mark; gap 10px to wordmark',
    avoid: 'Do not place on dark image headers without inverting to Paper variant.',
  },
  {
    format: 'LinkedIn Cover Banner',
    dimensions: '1584 × 396 px (4:1)',
    variant: 'Portrait Circle Only (Fallback: Paper Mark)',
    placement: 'Left safe zone (0% to 26%) houses avatar circle only',
    sizeRule: 'No duplicate IM logo beside portrait when profile photo is live',
    avoid: 'Never place text, phone numbers, or badges behind the avatar overlap.',
  },
  {
    format: 'Instagram / LinkedIn Post (4:5 & 1:1)',
    dimensions: '1080 × 1350 / 1080 × 1080',
    variant: 'Ink on light, Paper on dark (no ticks below 36px)',
    placement: 'Top-left corner inside 72px margin (with @handle bottom-left)',
    sizeRule: '56px to 72px square mark on 1080px canvas',
    avoid: 'Do not center-watermark over product screenshots or faces.',
  },
  {
    format: 'Carousel Slides (Cover & Interior)',
    dimensions: '1080 × 1350 px (4:5)',
    variant: 'Compact IM Mark (no wordmark on interior slides)',
    placement: 'Cover: top-left lockup. Interior: top-left mark + top-right slide count (02/06)',
    sizeRule: 'Cover 64px; Interior 44px; Outro CTA 88px centered/left',
    avoid: 'Do not shift logo position between consecutive carousel slides.',
  },
  {
    format: 'Reels / Shorts / Vertical Video (9:16)',
    dimensions: '1080 × 1920 px',
    variant: 'Paper Mark (white on dark backing) or 80% opacity bug',
    placement: 'Top-left safe zone: x=64px, y=240px (below platform header bar)',
    sizeRule: '56px to 68px square mark; subtle 80% opacity during playback',
    avoid: 'Never place in bottom 380px (captions/CTA) or right 160px (like/comment rail).',
  },
  {
    format: 'YouTube Thumbnail / 16:9 Video',
    dimensions: '1280 × 720 px (or 1920 × 1080)',
    variant: 'Paper Mark on dark; Ink Mark on light',
    placement: 'Top-left bug (x=48px, y=40px); optional end-card centered 120px',
    sizeRule: '48px to 60px bug on 1280px thumbnail; keep off bottom-right duration pill',
    avoid: 'Never compete with the 3 to 4 word thumbnail headline.',
  },
  {
    format: 'PDF Resume / Proposal / Deck',
    dimensions: 'A4 (210 × 297 mm) / 16:9 deck',
    variant: 'Ink Mark with ticks + ISHWAR B. MULE wordmark',
    placement: 'Top-left masthead, hairline rule underneath',
    sizeRule: '8mm to 10mm print height; crisp vector SVG only',
    avoid: 'Never use low-res raster PNG or drop shadows in print PDFs.',
  },
  {
    format: 'Favicon / Profile Icon (Fallback)',
    dimensions: '32 × 32 / 180 × 180 / 512 × 512',
    variant: 'Ink Mark (ticks OFF for 16px to 32px; ticks ON for 180px+)',
    placement: 'Centered, zero external padding on square exports',
    sizeRule: 'Ticks disabled under 32px to avoid subpixel blur',
    avoid: 'Do not clip corner registration marks with aggressive rounded crops.',
  },
];

export const VIDEO_SPECS: VideoSpecItem[] = [
  {
    label: 'Intro Hook',
    value: '0:00 to 0:03',
    detail: 'Open directly on the problem, metric, or live UI screen. Skip animated logo stingers longer than 1.5s.',
  },
  {
    label: 'Logo Bug (Watermark)',
    value: '56px · 80% opacity',
    detail: 'Top-left inside safe margin. Keep stationary for the full video. Use Paper mark on dark video footage and Ink mark inside white screen frames.',
  },
  {
    label: 'Lower-Third Card',
    value: 'Sharp 0px radius · #111111 bar',
    detail: 'Left 3px white vertical rule + #111111 solid rectangle (92% opacity). Line 1: IBM Plex Sans SemiBold (white). Line 2: IBM Plex Mono Uppercase (#d4d4d4). Show for 4s.',
  },
  {
    label: 'Captions & Subtitles',
    value: 'IBM Plex Sans SemiBold · Max 2 lines',
    detail: 'White text on #111111 85% backing box (zero rounded pill, zero neon stroke). Position above bottom 380px safe line on 9:16 video.',
  },
  {
    label: 'Color & Media Treatment',
    value: 'Neutral contrast · Selective color',
    detail: 'Talking-head clips keep natural skin tone with slightly crisp contrast (S-curve mild). Supporting B-roll or UI frames can desaturate when highlighting one active element.',
  },
  {
    label: 'Outro End-Card',
    value: '2.5s to 4.0s',
    detail: 'Solid #0e0e0e drafting-grid background, Paper IM mark (96px), one clear CTA line, handle/email in IBM Plex Mono.',
  },
  {
    label: 'Audio Targets',
    value: '-14 LUFS · Clean voice first',
    detail: 'Voice peaks -6 dB to -3 dB. Background music (if used) strictly minimal/ambient at -26 dB to -22 dB under speech.',
  },
  {
    label: 'Export Settings',
    value: 'H.264 MP4 · 1080p or 4K · 30/60fps',
    detail: 'Bitrate 16 to 24 Mbps (1080p) or 35 to 45 Mbps (4K). Rec.709 color profile, AAC 48kHz 192kbps stereo.',
  },
];

export const COPY_DO_DONT = [
  {
    dont: 'Unleashing next-gen AI synergy to elevate your digital landscape.',
    do: 'Automated n8n pipelines cut manual lead follow-up by 40%.',
    reason: 'Lead with measurable engineering outcome, never vague hype.',
  },
  {
    dont: 'Domain Expansion Founder building revolutionary web solutions.',
    do: 'Full-stack digital marketer and AI-augmented developer shipping SEO, GEO/AIO, and custom ERPs.',
    reason: 'Keep personal portfolio banners and social bios focused on personal craft and output.',
  },
  {
    dont: 'Chaining long sentences together with em dashes or en dashes.',
    do: 'Use short periods. Use colons. Use semicolons or bullet lists.',
    reason: 'Keeps technical writing punchy, readable, and clear of AI clichés.',
  },
  {
    dont: 'Putting 6 font colors, gradients, and drop shadows on one Instagram slide.',
    do: 'Monochrome canvas (#FFFFFF or #0E0E0E), one bold headline, one proof metric, crisp hairline rules.',
    reason: 'Restraint makes real product screenshots and numbers stand out immediately.',
  },
];

export const BANNED_WORDS = [
  'delve',
  'tapestry',
  'landscape',
  'unlock',
  'unleash',
  'elevate',
  'revolutionize',
  'testament',
  'realm',
  'beacon',
  'crucial',
  'vital',
  'furthermore',
  'moreover',
  'in conclusion',
];

export const PUBLISH_CHECKLIST = [
  { id: 'logo-variant', group: 'Logo', text: 'Correct IM mark variant chosen (Ink on light, Paper on dark; ticks off under 36px).' },
  { id: 'logo-clearspace', group: 'Logo', text: 'Clear space around logo equals at least 0.25x of mark width on all four sides.' },
  { id: 'safe-zone', group: 'Layout', text: 'Critical text and logo clear platform UI overlays (LinkedIn circle, 9:16 rails, 16:9 duration badge).' },
  { id: 'palette', group: 'Color', text: 'Canvas uses brand monochrome palette (#FFFFFF, #FAFAFA, #0E0E0E, #111111) with zero random neon gradients.' },
  { id: 'geometry', group: 'UI', text: 'Zero rounded pills or heavy drop shadows; sharp 0px corners and 1px hairline dividers.' },
  { id: 'type', group: 'Type', text: 'IBM Plex Sans for headlines/body, IBM Plex Mono (tabular-nums) for metrics, specs, and dates.' },
  { id: 'copy', group: 'Voice', text: 'No em dashes, no en dashes, no banned fluff words; headline states outcome or concrete metric.' },
  { id: 'video-audio', group: 'Video', text: 'Voice sits near -14 LUFS, captions max 2 lines above safe margin, outro includes single CTA.' },
];

/**
 * Generates clean downloadable SVG string matching src/components/BrandMark.tsx
 */
export function buildBrandMarkSvg(variant: 'ink' | 'paper', showTicks = true, size = 512): string {
  const isInk = variant === 'ink';
  const bg = isInk ? '#111111' : '#FFFFFF';
  const fg = isInk ? '#FFFFFF' : '#111111';
  const strokeAttr = isInk ? '' : ' stroke="#111111" stroke-width="2.5"';
  const ticksBlock = showTicks
    ? `\n  <rect x="6" y="6" width="52" height="52" fill="none" stroke="${fg}" stroke-width="1.4" stroke-opacity="${isInk ? '0.28' : '0.2'}" />\n  <path d="M6 15V6H15 M49 6H58V15 M58 49V58H49 M15 58H6V49" fill="none" stroke="${fg}" stroke-width="2.2" />`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}">
  <rect x="0" y="0" width="64" height="64" fill="${bg}"${strokeAttr} />${ticksBlock}
  <rect x="50" y="10" width="4" height="4" fill="${fg}" />
  <path d="M13 19H23.5V23.2H20.3V40.8H23.5V45H13V40.8H16.2V23.2H13V19Z" fill="${fg}" />
  <path d="M27.5 45V19H33L39.2 31.8L45.4 19H50.9V45H46.2V27.6L40.6 39.2H37.8L32.2 27.6V45H27.5Z" fill="${fg}" />
</svg>`;
}
