import { cn } from '@/src/lib/utils';

export type HomeVariant = 'v1' | 'v1-a4';

interface VariantSwitcherProps {
  value: HomeVariant;
  onChange: (next: HomeVariant) => void;
}

const OPTIONS: { value: HomeVariant; label: string }[] = [
  { value: 'v1', label: 'V1 · Spec' },
  { value: 'v1-a4', label: 'V1 · A4' },
];

export function VariantSwitcher({ value, onChange }: VariantSwitcherProps) {
  return (
    <div
      role="group"
      aria-label="Switch layout view"
      className="inline-flex flex-nowrap items-center border border-[#111111] bg-white p-0.5"
    >
      {OPTIONS.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              'px-2.5 py-1 font-mono text-[11px] whitespace-nowrap shrink-0 transition-colors cursor-pointer',
              active
                ? 'bg-[#111111] text-white font-semibold'
                : 'text-[#525252] hover:text-[#111111]',
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
