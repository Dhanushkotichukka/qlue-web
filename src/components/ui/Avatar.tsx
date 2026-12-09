import { useEffect, useState } from 'react';
import { cn } from '@/lib/cn';

export function Avatar({
  src,
  name,
  size = 44,
  className,
}: {
  src?: string | null;
  name?: string;
  size?: number;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const initials = (name || 'U')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div
      style={{ width: size, height: size }}
      className={cn(
        'rounded-full overflow-hidden shrink-0 grid place-items-center bg-[var(--gd-inner)] border border-[var(--gd-rim)] font-extrabold text-[var(--gd-ink)] select-none',
        className,
      )}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={name || 'Avatar'}
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span style={{ fontSize: Math.max(13, Math.round(size * 0.36)) }}>{initials}</span>
      )}
    </div>
  );
}
