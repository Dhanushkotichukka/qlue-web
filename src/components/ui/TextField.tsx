import { useId, useState, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  reveal?: boolean;
}

export function TextField({
  label,
  error,
  leading,
  trailing,
  reveal,
  type = 'text',
  className,
  ...rest
}: TextFieldProps) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const effectiveType = reveal ? (shown ? 'text' : 'password') : type;

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label htmlFor={id} className="text-[13px] font-bold text-[var(--gd-muted)] tracking-tight">
          {label}
        </label>
      )}
      <div
        className={cn(
          'flex items-center gap-2.5 min-h-[46px] px-3.5 rounded-[12px] border bg-[var(--gd-inner)] transition-colors focus-within:bg-[var(--gd-raised)] focus-within:outline-2 focus-within:outline-[var(--gd-focus)]',
          error ? 'border-[var(--gd-coral)]' : 'border-[var(--gd-line)]',
          className,
        )}
      >
        {leading && <span className="text-[var(--gd-muted)] shrink-0">{leading}</span>}
        <input
          id={id}
          type={effectiveType}
          className="w-full min-w-0 bg-transparent border-0 outline-none text-[14.5px] font-semibold placeholder:text-[var(--gd-muted)] placeholder:opacity-75"
          {...rest}
        />
        {reveal && (
          <button
            type="button"
            onClick={() => setShown((s) => !s)}
            className="text-[var(--gd-muted)] hover:text-[var(--gd-ink)] p-1"
            aria-label={shown ? 'Hide password' : 'Show password'}
          >
            {shown ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
        {trailing}
      </div>
      {error && <span className="text-[11px] font-semibold text-[var(--gd-coral)]">{error}</span>}
    </div>
  );
}

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function TextArea({ label, error, className, ...rest }: TextAreaProps) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label htmlFor={id} className="text-[11px] font-bold text-[var(--gd-muted)] tracking-tight">
          {label}
        </label>
      )}
      <textarea
        id={id}
        className={cn(
          'w-full min-h-[110px] p-3 rounded-[14px] border bg-[var(--gd-inner)] text-[13px] font-semibold outline-none resize-y transition-colors focus:bg-[var(--gd-raised)] focus:outline-2 focus:outline-[var(--gd-focus)] placeholder:text-[var(--gd-muted)] placeholder:opacity-75',
          error ? 'border-[var(--gd-coral)]' : 'border-[var(--gd-line)]',
          className,
        )}
        {...rest}
      />
      {error && <span className="text-[11px] font-semibold text-[var(--gd-coral)]">{error}</span>}
    </div>
  );
}
