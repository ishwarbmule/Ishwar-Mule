import { useState } from 'react';
import type { MediaAsset, SpecimenTheme } from '@/src/lib/site-content';
import { resolveMediaUrl } from '@/src/lib/media-resolver';
import { cn } from '@/src/lib/utils';

interface MediaFrameProps {
  media: MediaAsset;
  aspectClass?: string;
  showCaption?: boolean;
  showReticles?: boolean;
  className?: string;
}

const SPECIMEN_PALETTES: Record<
  SpecimenTheme,
  { bg: string; accent: string; secondary: string; ink: string; grid: string; barA: string; barB: string }
> = {
  commerce: {
    bg: '#14382E',
    accent: '#D97706',
    secondary: '#2A9D8F',
    ink: '#F8FAFC',
    grid: 'rgba(248,250,252,0.12)',
    barA: '#F59E0B',
    barB: '#38BDF8',
  },
  institutional: {
    bg: '#1E293B',
    accent: '#C2410C',
    secondary: '#0EA5E9',
    ink: '#F8FAFC',
    grid: 'rgba(248,250,252,0.12)',
    barA: '#FB923C',
    barB: '#38BDF8',
  },
  growth: {
    bg: '#1E1B4B',
    accent: '#F97316',
    secondary: '#8B5CF6',
    ink: '#F8FAFC',
    grid: 'rgba(248,250,252,0.12)',
    barA: '#F97316',
    barB: '#A78BFA',
  },
  search: {
    bg: '#0C4A6E',
    accent: '#10B981',
    secondary: '#FACC15',
    ink: '#F8FAFC',
    grid: 'rgba(248,250,252,0.12)',
    barA: '#34D399',
    barB: '#FDE047',
  },
  database: {
    bg: '#172554',
    accent: '#38BDF8',
    secondary: '#F59E0B',
    ink: '#F8FAFC',
    grid: 'rgba(248,250,252,0.12)',
    barA: '#38BDF8',
    barB: '#FBBF24',
  },
  workflow: {
    bg: '#3B0764',
    accent: '#F43F5E',
    secondary: '#2DD4BF',
    ink: '#F8FAFC',
    grid: 'rgba(248,250,252,0.12)',
    barA: '#FB7185',
    barB: '#2DD4BF',
  },
  automation: {
    bg: '#0F3D3E',
    accent: '#E2E8F0',
    secondary: '#F97316',
    ink: '#F8FAFC',
    grid: 'rgba(248,250,252,0.12)',
    barA: '#F97316',
    barB: '#22D3EE',
  },
  newsroom: {
    bg: '#27272A',
    accent: '#E11D48',
    secondary: '#3B82F6',
    ink: '#FAFAFA',
    grid: 'rgba(250,250,250,0.12)',
    barA: '#FB7185',
    barB: '#60A5FA',
  },
};

function SpecimenGraphic({
  theme,
  code,
  label,
}: {
  theme: SpecimenTheme;
  code?: string;
  label?: string;
}) {
  const p = SPECIMEN_PALETTES[theme];

  return (
    <svg
      viewBox="0 0 800 450"
      role="img"
      aria-label={label || code || theme}
      className="w-full h-full block object-cover"
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="800" height="450" fill={p.bg} />
      {/* Subtle blueprint grid */}
      <g stroke={p.grid} strokeWidth="1">
        {Array.from({ length: 16 }).map((_, i) => (
          <line key={`v-${i}`} x1={i * 50} y1={0} x2={i * 50} y2={450} />
        ))}
        {Array.from({ length: 9 }).map((_, i) => (
          <line key={`h-${i}`} x1={0} y1={i * 50} x2={800} y2={i * 50} />
        ))}
      </g>

      {/* Outer drafting frame */}
      <rect x="36" y="36" width="728" height="378" fill="none" stroke={p.ink} strokeOpacity="0.35" strokeWidth="1.5" />
      <path
        d="M36 60V36H60 M740 36H764V60 M764 390V414H740 M60 414H36V390"
        fill="none"
        stroke={p.accent}
        strokeWidth="3"
      />

      {/* Distinct architectural data motif per theme */}
      {(theme === 'commerce' || theme === 'institutional') && (
        <g>
          <rect x="80" y="130" width="180" height="210" fill={p.secondary} fillOpacity="0.22" stroke={p.secondary} strokeWidth="2" />
          <rect x="290" y="95" width="180" height="245" fill={p.accent} fillOpacity="0.24" stroke={p.accent} strokeWidth="2" />
          <rect x="500" y="160" width="220" height="180" fill={p.ink} fillOpacity="0.08" stroke={p.ink} strokeOpacity="0.55" strokeWidth="1.5" />
          <rect x="98" y="156" width="110" height="12" fill={p.barB} />
          <rect x="98" y="182" width="144" height="8" fill={p.ink} fillOpacity="0.55" />
          <rect x="98" y="200" width="96" height="8" fill={p.ink} fillOpacity="0.35" />
          <rect x="308" y="122" width="130" height="12" fill={p.barA} />
          <rect x="308" y="148" width="142" height="8" fill={p.ink} fillOpacity="0.55" />
          <circle cx="380" cy="248" r="46" fill="none" stroke={p.barA} strokeWidth="10" strokeDasharray="185 120" />
          <rect x="524" y="190" width="170" height="16" fill={p.barB} fillOpacity="0.85" />
          <rect x="524" y="220" width="125" height="16" fill={p.barA} fillOpacity="0.85" />
          <rect x="524" y="250" width="150" height="16" fill={p.ink} fillOpacity="0.4" />
          <rect x="524" y="280" width="95" height="16" fill={p.ink} fillOpacity="0.25" />
        </g>
      )}

      {(theme === 'growth' || theme === 'search') && (
        <g>
          <polyline
            points="90,320 200,275 305,290 420,205 535,220 650,120 715,96"
            fill="none"
            stroke={p.barA}
            strokeWidth="5"
          />
          <polyline
            points="90,340 200,322 305,280 420,255 535,190 650,170 715,148"
            fill="none"
            stroke={p.barB}
            strokeWidth="3"
            strokeDasharray="10 8"
          />
          {[
            [90, 320],
            [200, 275],
            [305, 290],
            [420, 205],
            [535, 220],
            [650, 120],
            [715, 96],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="8" fill={p.bg} stroke={p.barA} strokeWidth="3.5" />
          ))}
          <rect x="85" y="95" width="210" height="10" fill={p.barB} fillOpacity="0.9" />
          <rect x="85" y="116" width="145" height="8" fill={p.ink} fillOpacity="0.4" />
        </g>
      )}

      {(theme === 'database' || theme === 'workflow' || theme === 'automation' || theme === 'newsroom') && (
        <g>
          <line x1="170" y1="225" x2="630" y2="225" stroke={p.barB} strokeWidth="3" />
          <line x1="400" y1="115" x2="400" y2="335" stroke={p.barA} strokeWidth="2.5" strokeDasharray="8 6" />
          {[140, 270, 400, 530, 660].map((x, idx) => (
            <g key={x}>
              <rect
                x={x - 42}
                y={idx % 2 === 0 ? 155 : 225}
                width="84"
                height="68"
                fill={idx % 2 === 0 ? p.accent : p.secondary}
                fillOpacity={idx % 2 === 0 ? '0.28' : '0.24'}
                stroke={idx % 2 === 0 ? p.barA : p.barB}
                strokeWidth="2.5"
              />
              <rect
                x={x - 28}
                y={idx % 2 === 0 ? 174 : 244}
                width="56"
                height="7"
                fill={p.ink}
                fillOpacity="0.8"
              />
              <rect
                x={x - 28}
                y={idx % 2 === 0 ? 190 : 260}
                width="36"
                height="6"
                fill={p.ink}
                fillOpacity="0.45"
              />
            </g>
          ))}
        </g>
      )}

      {/* Corner reference label */}
      <g fontFamily="IBM Plex Mono, ui-monospace, monospace">
        {code && (
          <text x="64" y="76" fill={p.ink} fontSize="15" fontWeight="600" letterSpacing="1.5">
            {code}
          </text>
        )}
        {label && (
          <text x="64" y="388" fill={p.ink} fontSize="16" fontWeight="500" opacity="0.92">
            {label}
          </text>
        )}
        <text x="736" y="76" textAnchor="end" fill={p.barA} fontSize="12" fontWeight="600" letterSpacing="1">
          SPEC PLATE
        </text>
      </g>
    </svg>
  );
}

/**
 * Unified media container enforcing grayscale-by-default and true-color reveal on hover/focus.
 */
export function MediaFrame({
  media,
  aspectClass = 'aspect-[16/9]',
  showCaption = false,
  showReticles = true,
  className,
}: MediaFrameProps) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = media.src ? resolveMediaUrl(media.src, { width: 1200 }) : '';
  const isContain = media.fit === 'contain';

  return (
    <figure className={cn('space-y-1.5', className)}>
      <div
        className={cn(
          'relative overflow-hidden border border-[#111111] bg-[#f4f4f5]',
          aspectClass,
        )}
        style={media.bgColor ? { backgroundColor: media.bgColor } : undefined}
      >
        {showReticles && (
          <>
            <span aria-hidden="true" className="pointer-events-none absolute top-1.5 left-1.5 z-10 w-2 h-2 border-t border-l border-white/75 mix-blend-difference" />
            <span aria-hidden="true" className="pointer-events-none absolute top-1.5 right-1.5 z-10 w-2 h-2 border-t border-r border-white/75 mix-blend-difference" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 left-1.5 z-10 w-2 h-2 border-b border-l border-white/75 mix-blend-difference" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 right-1.5 z-10 w-2 h-2 border-b border-r border-white/75 mix-blend-difference" />
          </>
        )}

        {resolvedSrc && !failed ? (
          <img
            src={resolvedSrc}
            alt={media.alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className={cn(
              'w-full h-full block media-gray-hover',
              isContain ? 'object-contain' : 'object-cover group-hover:scale-[1.02]',
            )}
          />
        ) : (
          <div className="w-full h-full media-gray-hover group-hover:scale-[1.02]">
            <SpecimenGraphic
              theme={media.specimenTheme || 'commerce'}
              code={media.specimenCode}
              label={media.specimenLabel || media.alt}
            />
          </div>
        )}
      </div>

      {showCaption && media.caption && (
        <figcaption className="font-mono text-[10.5px] text-[#666666] leading-snug">
          {media.caption}
        </figcaption>
      )}
    </figure>
  );
}
