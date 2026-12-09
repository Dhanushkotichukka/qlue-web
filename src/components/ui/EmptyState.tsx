import type { ReactNode } from 'react';
import { Icon, type IconName } from '@/components/Icon';

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: IconName;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center text-center py-8 px-4 gap-3">
      <div className="w-14 h-14 rounded-2xl grid place-items-center bg-[var(--gd-inner)] border border-[var(--gd-rim)] text-[var(--gd-teal)]">
        <Icon name={icon} size={26} />
      </div>
      <h3 className="text-[17px] font-extrabold tracking-tight">{title}</h3>
      <p className="text-[13px] text-[var(--gd-muted)] max-w-[340px] leading-relaxed">{body}</p>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
