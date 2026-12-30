import { cn } from '@/src/lib/utils';

interface BrandMarkProps {
  /** Size in pixels for the square monogram mark */
  size?: number;
  /** 'ink' = black stamp with white IM; 'paper' = white stamp with black border and IM */
  variant?: 'ink' | 'paper';
  /** Optional show subtle outer corner registration ticks */
  showTicks?: boolean;
  className?: string;
}

/**
 * Architectural drafting IM monogram matching the monochrome spec-sheet language.
 */
export function BrandMark({
  size = 28,
  variant = 'ink',
  showTicks = true,
  className,
}: BrandMarkProps) {
  const isInk = variant === 'ink';
  const bg = isInk ? '#111111' : '#FFFFFF';
  const fg = isInk ? '#FFFFFF' : '#111111';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden="true"
      className={cn('shrink-0 select-none', className)}
    >
      <rect x="0" y="0" width="64" height="64" fill={bg} stroke={isInk ? 'none' : '#111111'} strokeWidth={isInk ? 0 : 2.5} />
      {showTicks && (
        <>
          <rect x="6" y="6" width="52" height="52" fill="none" stroke={fg} strokeWidth="1.4" strokeOpacity={isInk ? 0.28 : 0.2} />
          <path
            d="M6 15V6H15 M49 6H58V15 M58 49V58H49 M15 58H6V49"
            fill="none"
            stroke={fg}
            strokeWidth="2.2"
          />
        </>
      )}
      <rect x="50" y="10" width="4" height="4" fill={fg} />
      <path
        d="M13 19H23.5V23.2H20.3V40.8H23.5V45H13V40.8H16.2V23.2H13V19Z"
        fill={fg}
      />
      <path
        d="M27.5 45V19H33L39.2 31.8L45.4 19H50.9V45H46.2V27.6L40.6 39.2H37.8L32.2 27.6V45H27.5Z"
        fill={fg}
      />
    </svg>
  );
}
