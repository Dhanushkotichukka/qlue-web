import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Spinner } from './Spinner';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  block?: boolean;
  loading?: boolean;
  leading?: ReactNode;
  trailing?: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  block,
  loading,
  leading,
  trailing,
  disabled,
  className,
  children,
  ...rest
}: ButtonProps) {
  const variantClasses = {
    primary:
      'bg-[var(--gd-primary)] text-[var(--gd-primary-ink)] border border-transparent hover:brightness-110 shadow-sm',
    secondary:
      'bg-[var(--gd-raised)] text-[var(--gd-ink)] border border-[var(--gd-rim)] hover:bg-[var(--gd-surface)]',
    ghost:
      'bg-transparent text-[var(--gd-ink)] border border-transparent hover:bg-[var(--gd-inner)]',
    danger:
      'bg-[var(--gd-coral)] text-white border border-transparent hover:brightness-110',
  }[variant];

  const sizeClasses = {
    sm: 'min-h-[38px] px-3.5 py-2 text-[13px]',
    md: 'min-h-[44px] px-5 py-2.5 text-[14px]',
    lg: 'min-h-[50px] px-6 py-3 text-[15px]',
  }[size];

  return (
    <button
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full font-bold leading-none transition-all duration-150 disabled:opacity-55 disabled:pointer-events-none select-none',
        variantClasses,
        sizeClasses,
        block && 'w-full',
        className,
      )}
      {...rest}
    >
      {loading ? <Spinner size={16} /> : leading}
      {children}
      {trailing}
    </button>
  );
}
