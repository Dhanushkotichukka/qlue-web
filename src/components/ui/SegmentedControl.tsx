import { cn } from '@/lib/cn';

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'inline-flex items-center p-1 rounded-full border border-[var(--gd-rim)] bg-[var(--gd-inner)] w-full',
        className,
      )}
      role="tablist"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              'flex-1 min-h-[38px] px-4 rounded-full text-[13.5px] font-bold transition-all',
              active
                ? 'bg-[var(--gd-primary)] text-[var(--gd-primary-ink)] shadow-sm'
                : 'text-[var(--gd-muted)] hover:text-[var(--gd-ink)]',
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
