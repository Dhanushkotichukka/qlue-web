import { AlertTriangle } from 'lucide-react';
import { StudioBackdrop } from '@/components/layout/StudioBackdrop';
import { GlassCard } from '@/components/ui/GlassCard';

export function ConfigErrorScreen() {
  return (
    <div className="relative min-h-[100svh] grid place-items-center p-6 text-[var(--gd-ink)]">
      <StudioBackdrop />
      <GlassCard pad="lg" className="max-w-[460px] w-full space-y-4">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl grid place-items-center bg-[var(--gd-inner)] text-[var(--gd-ochre)]">
            <AlertTriangle size={20} />
          </span>
          <h1 className="text-[18px] font-extrabold">Environment not configured</h1>
        </div>
        <p className="text-[13px] text-[var(--gd-muted)] leading-relaxed">
          Copy <code>.env.example</code> to <code>.env</code> and provide your{' '}
          <code>VITE_API_BASE_URL</code>, <code>VITE_WEBSOCKET_URL</code>, and{' '}
          <code>VITE_FIREBASE_*</code> keys, then restart the dev server.
        </p>
      </GlassCard>
    </div>
  );
}
