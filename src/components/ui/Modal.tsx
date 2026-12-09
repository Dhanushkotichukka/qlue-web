import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/cn';

export function Modal({
  open,
  onClose,
  sheet,
  children,
}: {
  open: boolean;
  onClose: () => void;
  sheet?: boolean;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex justify-center p-4 bg-black/45 backdrop-blur-sm',
        sheet ? 'items-end sm:items-center' : 'items-center',
      )}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={cn(
          'relative w-full max-w-[480px] rounded-[24px] border border-[var(--gd-rim)] bg-[var(--gd-surface)] text-[var(--gd-ink)] p-5 shadow-2xl max-h-[88vh] overflow-y-auto',
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full grid place-items-center border border-[var(--gd-line)] bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)]"
        >
          <X size={16} />
        </button>
        {children}
      </div>
    </div>
  );
}
