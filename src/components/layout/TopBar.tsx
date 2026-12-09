import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

export function TopBar({
  title,
  showBack = true,
  actions,
}: {
  title: string;
  showBack?: boolean;
  titleAlign?: 'left' | 'center';
  actions?: ReactNode;
}) {
  const navigate = useNavigate();
  return (
    <header className="gd-glass-rail rounded-full px-3 py-2 flex items-center justify-between gap-3 mb-4">
      <div className="flex items-center gap-2.5 min-w-0">
        {showBack && (
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Back"
            className="w-9 h-9 rounded-full grid place-items-center border border-[var(--gd-line)] bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)] shrink-0"
          >
            <ChevronLeft size={18} />
          </button>
        )}
        <h1 className="text-[16px] font-extrabold tracking-tight truncate">{title}</h1>
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </header>
  );
}
