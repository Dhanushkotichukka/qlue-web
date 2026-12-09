import { StudioBackdrop } from '@/components/layout/StudioBackdrop';
import { Spinner } from '@/components/ui/Spinner';

export function SplashScreen() {
  return (
    <div className="relative min-h-[100svh] grid place-items-center p-6 text-[var(--gd-ink)]">
      <StudioBackdrop />
      <div className="gd-glass-stage rounded-[28px] px-10 py-9 flex flex-col items-center gap-4 text-center">
        <span className="gd-orb-pill w-12 h-12 rounded-full" aria-hidden="true" />
        <div>
          <h1 className="text-[22px] font-black tracking-[0.2em]">QLUE</h1>
          <p className="text-[11px] text-[var(--gd-muted)] mt-1">AI Career Intelligence</p>
        </div>
        <Spinner size={22} />
      </div>
    </div>
  );
}
