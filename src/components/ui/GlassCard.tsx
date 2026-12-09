import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface Props extends HTMLAttributes<HTMLDivElement> {
  pad?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
  children: ReactNode;
}

export function GlassCard({
  pad = 'md',
  interactive = false,
  className,
  children,
  ...rest
}: Props) {
  const padClass = {
    none: 'p-0',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
  }[pad];

  return (
    <div
      className={cn(
        'gd-glass-card rounded-[20px] min-w-0',
        padClass,
        interactive && 'cursor-pointer transition-transform duration-150 hover:-translate-y-0.5',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
