import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronRight,
  Clock,
  FileText,
  LayoutDashboard,
  Mic,
  Moon,
  Search,
  Sparkles,
  Sun,
  Target,
  User,
} from 'lucide-react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { StudioBackdrop } from './StudioBackdrop';
import { Modal } from '@/components/ui/Modal';
import { TextField } from '@/components/ui/TextField';
import { useTheme } from '@/state/ThemeContext';
import { useAppearance } from '@/state/AppearanceContext';
import { useAuth } from '@/state/AuthContext';
import { useDashboard } from '@/state/DashboardContext';

gsap.registerPlugin(useGSAP);

const DOCK_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', short: 'Command', icon: LayoutDashboard, prompt: 'Show my readiness & what needs attention.' },
  { to: '/practice', label: 'Practice', short: 'Practice', icon: Mic, prompt: 'Start an AI interview or tutor session.' },
  { to: '/history', label: 'History', short: 'History', icon: Clock, prompt: 'Review past sessions & feedback.' },
  { to: '/profile', label: 'Profile', short: 'Profile', icon: User, prompt: 'Customize voice, skills & glass frost.' },
] as const;

const QUICK_ACTIONS = [
  { to: '/practice', title: 'Start AI Practice', desc: 'Resume, HR, Website Tutor, or Self-Intro', icon: Mic },
  { to: '/job-match', title: 'Job Match Analysis', desc: 'Check resume fit against a job description', icon: Target },
  { to: '/resume/upload', title: 'Manage Resumes', desc: 'Upload, parse, or switch active resume', icon: FileText },
  { to: '/history', title: 'Session History', desc: 'Browse all completed interviews & scores', icon: Clock },
  { to: '/dashboard', title: 'Command Center', desc: 'View score trends and radar breakdown', icon: LayoutDashboard },
  { to: '/profile', title: 'Profile & Voice', desc: 'Update voice model, theme, and account', icon: User },
] as const;

function Dock({ side = false }: { side?: boolean }) {
  const location = useLocation();
  const navRef = useRef<HTMLElement | null>(null);
  const markerRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const container = navRef.current;
    const indicator = markerRef.current;
    if (!container || !indicator) return;
    const adjust = () => {
      const current = container.querySelector<HTMLElement>('[aria-current="page"]');
      if (!current) {
        indicator.style.visibility = 'hidden';
        return;
      }
      indicator.style.visibility = 'visible';
      indicator.style.width = `${current.offsetWidth}px`;
      indicator.style.height = `${current.offsetHeight}px`;
      indicator.style.transform = `translate(${current.offsetLeft}px, ${current.offsetTop}px)`;
      indicator.dataset.ready = 'true';
    };
    const observer = new ResizeObserver(adjust);
    observer.observe(container);
    container.querySelectorAll('a').forEach((el) => observer.observe(el));
    adjust();
    return () => observer.disconnect();
  }, [location.pathname]);

  return (
    <nav
      ref={navRef}
      aria-label={side ? 'Workspace shortcuts' : 'Workspace views'}
      className={
        side
          ? 'gd-glass-rail hidden md:flex flex-col items-center gap-1 p-1 rounded-full absolute z-10 -left-6 top-[clamp(64px,16vh,148px)]'
          : 'gd-glass-rail flex md:hidden items-center justify-between gap-1 p-1 rounded-full fixed z-20 left-3 right-3 bottom-[calc(10px+env(safe-area-inset-bottom))]'
      }
    >
      <span
        ref={markerRef}
        aria-hidden="true"
        className="absolute top-0 left-0 pointer-events-none rounded-full bg-[var(--gd-pick)] shadow-[inset_0_1px_0_white,0_2px_7px_rgb(var(--gd-dark-shadow)/16%)] transition-all duration-300 ease-[cubic-bezier(0.24,0.89,0.26,1)]"
      />
      {DOCK_ITEMS.map(({ to, label, short, icon: NavIcon }) => (
        <NavLink
          key={to}
          to={to}
          aria-label={label}
          className={({ isActive }) =>
            `group relative z-10 flex items-center justify-center rounded-full font-extrabold whitespace-nowrap transition-colors ${
              side
                ? 'w-11 h-11'
                : 'flex-1 flex-col gap-0.5 min-h-[46px] px-2 py-1 text-[10px]'
            } ${
              isActive
                ? 'text-[var(--gd-pick-ink)]'
                : 'text-[var(--gd-ink)] hover:bg-[var(--gd-inner)]'
            }`
          }
        >
          <NavIcon size={16} strokeWidth={1.9} />
          {!side && <span>{short}</span>}
          {side && (
            <span className="hidden group-hover:inline group-focus-visible:inline absolute left-[calc(100%+8px)] px-2.5 py-1.5 rounded-lg bg-[var(--gd-surface)] text-[var(--gd-ink)] border border-[var(--gd-rim)] text-[11px] shadow-md pointer-events-none">
              {label}
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

export function TabsLayout() {
  const { isDark, toggle } = useTheme();
  const { glassIntensity, reduceMotion } = useAppearance();
  const { displayName } = useAuth();
  const { summary } = useDashboard();
  const location = useLocation();
  const navigate = useNavigate();

  const [searchOpen, setSearchOpen] = useState(false);
  const [tipsOpen, setTipsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const stageContentRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const activeDock = DOCK_ITEMS.find((d) => location.pathname.startsWith(d.to)) ?? DOCK_ITEMS[0];
  const frostPx = Math.round(12 * glassIntensity);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [location.pathname]);

  useGSAP(
    () => {
      if (reduceMotion || !stageContentRef.current) return;
      gsap.fromTo(
        stageContentRef.current,
        { opacity: 0.65 },
        { opacity: 1, duration: 0.22, ease: 'power2.out', clearProps: 'opacity' },
      );
    },
    { scope: stageContentRef, dependencies: [location.pathname, reduceMotion] },
  );

  const filteredActions = QUICK_ACTIONS.filter((a) =>
    `${a.title} ${a.desc}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const go = (e: MouseEvent, to: string) => {
    e.preventDefault();
    setSearchOpen(false);
    setQuery('');
    navigate(to);
  };

  return (
    <div
      className="relative isolate min-h-[100svh] w-full text-[var(--gd-ink)]"
      style={{ '--gd-panel-frost': `${Math.max(4, Math.min(14, frostPx))}px` } as CSSProperties}
    >
      <StudioBackdrop />

      <div className="w-[min(calc(100%-24px),1420px)] md:w-[min(calc(100%-88px),1420px)] mx-auto pt-3 md:pt-5 pb-24 md:pb-8">
        {/* Top Pill Bar */}
        <header className="gd-glass-rail grid grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1fr)_minmax(260px,460px)_minmax(0,1fr)] items-center gap-2 md:gap-3 min-h-[64px] rounded-[22px] md:rounded-full p-2.5 md:px-4 md:py-2">
          <div className="flex items-center gap-3 min-w-0 pl-1">
            <span className="w-10 h-10 rounded-full grid place-items-center bg-[var(--gd-pick)] text-[var(--gd-pick-ink)] font-black text-[16px] shadow-sm shrink-0">
              Q
            </span>
            <div className="min-w-0">
              <strong className="block text-[13.5px] tracking-[0.17em] leading-none font-extrabold">
                QLUE
              </strong>
              <small className="block mt-1 text-[12px] text-[var(--gd-muted)] truncate">
                {displayName || 'Workspace'}
              </small>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Quick search Qlue workspace"
            className="col-span-2 md:col-span-1 order-3 md:order-2 flex items-center gap-3 min-h-[44px] px-3.5 rounded-full border border-[var(--gd-line)] bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)] text-left transition-colors"
          >
            <span className="gd-orb-pill w-6 h-6 rounded-full shrink-0" aria-hidden="true" />
            <span className="text-[13.5px] font-bold truncate">{activeDock.prompt}</span>
            <Search size={16} className="ml-auto text-[var(--gd-muted)] shrink-0" />
          </button>

          <div className="flex justify-end gap-1.5 order-2 md:order-3">
            <button
              type="button"
              onClick={toggle}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="w-11 h-11 rounded-full grid place-items-center border border-[var(--gd-line)] bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)] transition-colors"
            >
              {isDark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button
              type="button"
              onClick={() => setTipsOpen(true)}
              aria-label="Coach insights"
              title="Coach insights"
              className="relative w-11 h-11 rounded-full grid place-items-center border border-[var(--gd-line)] bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)] transition-colors"
            >
              <Bell size={17} />
              {summary.tip && (
                <i
                  aria-hidden="true"
                  className="absolute top-2.5 right-2.5 w-1.5 h-1.5 rounded-full bg-[var(--gd-coral)] ring-2 ring-[var(--gd-surface)]"
                />
              )}
            </button>
          </div>
        </header>

        {/* Spatial Glass Stage */}
        <div className="relative mt-4">
          <Dock side />
          <main className="gd-glass-stage rounded-[24px] md:rounded-[34px] text-[var(--gd-ink)]">
            <div
              ref={scrollRef}
              className="min-h-[calc(100svh-148px)] rounded-[inherit] p-5 sm:p-7 md:px-12 md:py-9"
            >
              <div ref={stageContentRef}>
                <Outlet />
              </div>
            </div>
          </main>
          <Dock />
        </div>
      </div>

      <Modal open={searchOpen} onClose={() => setSearchOpen(false)}>
        <h3 className="text-[20px] font-extrabold tracking-tight mb-3">Search Qlue</h3>
        <TextField
          placeholder="Find a view, practice module, or resume…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />
        <div className="grid gap-1.5 mt-3">
          {filteredActions.map(({ to, title, desc, icon: ActionIcon }) => (
            <button
              key={to}
              type="button"
              onClick={(e) => go(e, to)}
              className="flex items-center gap-3 w-full p-2.5 text-left rounded-xl border border-[var(--gd-line)] bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)] transition-colors"
            >
              <ActionIcon size={17} className="text-[var(--gd-teal)] shrink-0" />
              <div className="flex-1 min-w-0">
                <strong className="block text-[13px] font-bold">{title}</strong>
                <small className="block text-[11px] text-[var(--gd-muted)]">{desc}</small>
              </div>
              <ChevronRight size={15} className="text-[var(--gd-muted)] shrink-0" />
            </button>
          ))}
        </div>
      </Modal>

      <Modal open={tipsOpen} onClose={() => setTipsOpen(false)}>
        <div className="flex items-center gap-2.5 mb-3">
          <Sparkles size={19} style={{ color: 'var(--gd-teal)' }} />
          <h3 className="text-[19px] font-extrabold tracking-tight">Coach insight</h3>
        </div>
        <p className="text-[13px] text-[var(--gd-muted)] leading-relaxed">
          {summary.tip ||
            'Complete a practice interview to unlock personalized coaching tips and skill radar insights.'}
        </p>
      </Modal>
    </div>
  );
}
