import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  FileText,
  Filter,
  Flame,
  Layers,
  Search,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { useAuth } from '@/state/AuthContext';
import { useDashboard } from '@/state/DashboardContext';
import { useResumes } from '@/state/ResumeContext';
import { useInterview } from '@/state/InterviewContext';
import { useAppearance } from '@/state/AppearanceContext';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { RadarChart } from '@/components/charts/RadarChart';
import { Icon, type IconName } from '@/components/Icon';
import { dimensionsForModule, type DashboardSummary } from '@/types/dashboard';
import { sessionScore, sessionTopic, sessionDateText } from '@/types/session';

gsap.registerPlugin(useGSAP);

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

const MODULE_META = [
  { key: 'RESUME', label: 'Resume', color: 'var(--gd-teal)' },
  { key: 'HR', label: 'HR', color: 'var(--gd-coral)' },
  { key: 'WEBSITE', label: 'Website', color: 'var(--gd-graph-ink)' },
  { key: 'INTRO', label: 'Intro', color: 'var(--gd-ochre)' },
] as const;

function bestScoreLabel(summary: DashboardSummary): string {
  if (summary.bestScore <= 0) return 'Best score';
  const names: Record<string, string> = {
    RESUME: 'Resume',
    HR: 'HR',
    WEBSITE: 'Website',
    INTRO: 'Intro',
    JD: 'Job Match',
  };
  let bestModule: string | null = null;
  let best = 0;
  for (const [k, v] of Object.entries(summary.bestScoreByModule)) {
    if (v > best) {
      best = v;
      bestModule = names[k] ?? k;
    }
  }
  return bestModule ? `Best · ${bestModule}` : 'Best score';
}

export function DashboardScreen() {
  const navigate = useNavigate();
  const { displayName } = useAuth();
  const { summary, radarData, history, hasLoadedOnce, isLoading, fetchDashboardData } =
    useDashboard();
  const { resumes, fetchResumes } = useResumes();
  const { state: interview, controller } = useInterview();
  const { reduceMotion } = useAppearance();

  const [radar, setRadar] = useState('overall');
  const [activeBar, setActiveBar] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState('ALL');
  const [detail, setDetail] = useState<null | {
    title: string;
    items: string[];
    color: string;
    icon: IconName;
  }>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetchDashboardData();
    fetchResumes();
    if (interview.sessionId && !interview.isSessionEnded) controller.endSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useGSAP(
    () => {
      if (reduceMotion || !gridRef.current) return;
      gsap.from('[data-gd-enter]', {
        y: 16,
        opacity: 0,
        stagger: 0.04,
        duration: 0.45,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    },
    { scope: gridRef, dependencies: [hasLoadedOnce, reduceMotion] },
  );

  const radarDims = useMemo(() => dimensionsForModule(radarData, radar), [radarData, radar]);
  const total = summary.totalSessions;
  const parsedResumes = resumes.filter((r) => r.status === 'parsed').length;
  const weeklyGoal = 10;
  const goalPct = Math.min(100, Math.round((summary.completedSessions / weeklyGoal) * 100));
  const maxModuleCount = Math.max(1, ...MODULE_META.map((m) => summary.moduleBreakdown[m.key] ?? 0));

  const filteredHistory = useMemo(() => {
    const q = query.trim().toLowerCase();
    return history.filter((s) => {
      const mod = s.moduleType.toUpperCase();
      if (moduleFilter !== 'ALL' && mod !== moduleFilter) return false;
      if (!q) return true;
      return `${sessionTopic(s)} ${mod} ${sessionDateText(s)}`.toLowerCase().includes(q);
    });
  }, [history, query, moduleFilter]);

  const strengths = summary.strengths.length
    ? summary.strengths.slice(0, 3)
    : ['Complete an interview to unlock strengths'];
  const improvements = summary.improvements.length
    ? summary.improvements.slice(0, 3)
    : ['Complete an interview to unlock improvements'];

  return (
    <div>
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div>
          <div className="text-[12.5px] font-bold uppercase tracking-[0.12em] text-[var(--gd-muted)]">
            {greeting()}
          </div>
          <h1 className="text-[clamp(30px,3.4vw,46px)] font-extrabold leading-[1.04] tracking-[-0.05em] mt-1">
            {displayName}
          </h1>
          <p className="text-[15px] text-[var(--gd-muted)] mt-1.5">
            Interview readiness, module performance, and recent feedback.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={() => navigate('/resume/upload')} leading={<FileText size={14} />}>
            Resumes ({parsedResumes})
          </Button>
          <Button onClick={() => navigate('/practice')} trailing={<ArrowUpRight size={14} />}>
            Start practice
          </Button>
        </div>
      </header>

      {!hasLoadedOnce || (isLoading && total === 0) ? (
        <div className="min-h-[320px] grid place-items-center">
          <Spinner size={32} />
        </div>
      ) : total === 0 ? (
        <div className="gd-glass-card rounded-[20px] p-8">
          <EmptyState
            icon="trending-up"
            title="No sessions yet"
            body="Start an AI interview or tutor session to see your Command Center analytics."
            action={
              <Button onClick={() => navigate('/practice')} leading={<Icon name="play" size={16} />}>
                Start an interview
              </Button>
            }
          />
        </div>
      ) : (
        <div ref={gridRef} className="space-y-3">
          {/* 3-Column Command Center Bento */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)_minmax(0,1.05fr)] gap-3 items-stretch">
            {/* Hero Average Score */}
            <section className="gd-glass-card rounded-[20px] p-4 flex flex-col justify-between" data-gd-enter>
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h2 className="text-[16px] font-extrabold tracking-tight">Average score</h2>
                  <span className="px-2 py-1 rounded-md bg-[var(--gd-raised)] text-[10px] font-extrabold">
                    SCORE
                  </span>
                </div>
                <div className="text-[clamp(32px,3.8vw,54px)] font-extrabold tracking-[-0.07em] leading-none mt-1">
                  {summary.averageScore}%
                </div>
                <div className="flex flex-wrap items-center gap-1.5 mt-2 text-[11px] font-bold text-[var(--gd-muted)]">
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md font-extrabold text-[var(--gd-teal)] bg-[color-mix(in_srgb,var(--gd-teal)_12%,transparent)]">
                    <ArrowUpRight size={12} /> {summary.bestScore > 0 ? `${summary.bestScore}%` : '—'}
                  </span>
                  <span>{bestScoreLabel(summary)}</span>
                </div>
              </div>

              <div>
                <div className="grid grid-cols-2 gap-2 my-3">
                  <Button onClick={() => navigate('/practice')} trailing={<ArrowUpRight size={14} />}>
                    New session
                  </Button>
                  <Button variant="secondary" onClick={() => navigate('/history')} trailing={<ArrowRight size={14} />}>
                    History
                  </Button>
                </div>
                <div className="flex rounded-xl bg-[var(--gd-inner)] py-2 px-1">
                  <div className="flex-1 px-2">
                    <span className="block text-[9.5px] text-[var(--gd-muted)]">Completed</span>
                    <strong className="block text-[12px] font-extrabold mt-0.5">{summary.completedSessions}</strong>
                  </div>
                  <div className="flex-1 px-2 border-l border-[var(--gd-line)]">
                    <span className="block text-[9.5px] text-[var(--gd-muted)]">Best</span>
                    <strong className="block text-[12px] font-extrabold mt-0.5">
                      {summary.bestScore > 0 ? `${summary.bestScore}%` : '—'}
                    </strong>
                  </div>
                  <div className="flex-1 px-2 border-l border-[var(--gd-line)]">
                    <span className="block text-[9.5px] text-[var(--gd-muted)]">Resumes</span>
                    <strong className="block text-[12px] font-extrabold mt-0.5">{parsedResumes}</strong>
                  </div>
                </div>
              </div>
            </section>

            {/* 2x2 Summary Bento */}
            <div className="rounded-[20px] border border-[var(--gd-rim)] bg-[var(--gd-inner)] p-1.5 grid grid-cols-2 gap-2" data-gd-enter>
              <article className="gd-metric-teal rounded-[15px] p-3 flex flex-col justify-between min-h-[112px]">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span>Total sessions</span>
                  <span className="w-7 h-7 rounded-lg grid place-items-center bg-white/15">
                    <Flame size={14} />
                  </span>
                </div>
                <strong className="text-[clamp(22px,2.2vw,32px)] font-extrabold tracking-tight leading-none">
                  {summary.totalSessions}
                </strong>
                <span className="text-[10px] opacity-85">{summary.completedSessions} completed</span>
              </article>

              <article className="gd-glass-card rounded-[15px] p-3 flex flex-col justify-between min-h-[112px]">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span>Best score</span>
                  <span className="w-7 h-7 rounded-lg grid place-items-center bg-[var(--gd-inner)]">
                    <Award size={14} />
                  </span>
                </div>
                <strong className="text-[clamp(22px,2.2vw,32px)] font-extrabold tracking-tight leading-none">
                  {summary.bestScore > 0 ? `${summary.bestScore}%` : '—'}
                </strong>
                <span className="text-[10px] text-[var(--gd-muted)]">{bestScoreLabel(summary)}</span>
              </article>

              <article className="gd-glass-card rounded-[15px] p-3 flex flex-col justify-between min-h-[112px]">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span>Resumes ready</span>
                  <span className="w-7 h-7 rounded-lg grid place-items-center bg-[var(--gd-inner)]">
                    <FileText size={14} />
                  </span>
                </div>
                <strong className="text-[clamp(22px,2.2vw,32px)] font-extrabold tracking-tight leading-none">
                  {parsedResumes}
                </strong>
                <span className="text-[10px] text-[var(--gd-muted)]">{resumes.length} uploaded</span>
              </article>

              <article className="gd-glass-card rounded-[15px] p-3 flex flex-col justify-between min-h-[112px]">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span>Modules tried</span>
                  <span className="w-7 h-7 rounded-lg grid place-items-center bg-[var(--gd-inner)]">
                    <Layers size={14} />
                  </span>
                </div>
                <strong className="text-[clamp(22px,2.2vw,32px)] font-extrabold tracking-tight leading-none">
                  {Object.values(summary.moduleBreakdown).filter((v) => v > 0).length}
                </strong>
                <span className="text-[10px] text-[var(--gd-muted)]">of 4 core tracks</span>
              </article>
            </div>

            {/* Module Activity Stack Chart */}
            <section className="gd-glass-card rounded-[20px] p-4 flex flex-col justify-between md:col-span-2 lg:col-span-1" data-gd-enter>
              <div className="mb-2">
                <h2 className="text-[14px] font-extrabold tracking-tight">Module activity</h2>
                <p className="text-[11px] text-[var(--gd-muted)] mt-0.5">
                  {activeBar
                    ? `${activeBar}: ${summary.moduleBreakdown[activeBar.toUpperCase()] ?? 0} sessions · Best ${summary.bestScoreByModule[activeBar.toUpperCase()] ?? 0}%`
                    : 'Sessions completed per module'}
                </p>
              </div>
              <div className="grid grid-cols-4 gap-2 h-[148px] mt-2" onMouseLeave={() => setActiveBar(null)}>
                {MODULE_META.map((m) => {
                  const count = summary.moduleBreakdown[m.key] ?? 0;
                  const heightPct = Math.max(8, Math.round((count / maxModuleCount) * 100));
                  return (
                    <button
                      key={m.key}
                      type="button"
                      onMouseEnter={() => setActiveBar(m.label)}
                      onClick={() => navigate('/practice')}
                      className={`flex flex-col items-center rounded-lg pt-1 transition-colors ${
                        activeBar === m.label ? 'bg-[var(--gd-inner)]' : 'hover:bg-[var(--gd-inner)]'
                      }`}
                    >
                      <span className="flex-1 w-full flex items-end justify-center border-b border-[var(--gd-line)]">
                        <span
                          className="w-[56%] max-w-[38px] min-h-[6px] rounded-t-md rounded-b-[3px] transition-all duration-300"
                          style={{ height: `${heightPct}%`, background: m.color }}
                        />
                      </span>
                      <span className="text-[10px] font-bold text-[var(--gd-muted)] mt-2">{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Left Side Stack: Goal + Coach Tip */}
            <div className="flex flex-col gap-3 h-full">
              <section className="gd-glass-card rounded-[20px] p-4" data-gd-enter>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-[14px] font-extrabold tracking-tight">Practice milestone</h2>
                  <Target size={16} style={{ color: 'var(--gd-teal)' }} />
                </div>
                <div className="h-2 rounded-full overflow-hidden bg-[var(--gd-track)]">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${goalPct}%`, background: 'var(--gd-teal)' }}
                  />
                </div>
                <div className="flex justify-between text-[10.5px] text-[var(--gd-muted)] mt-2">
                  <span>
                    <strong className="text-[var(--gd-ink)]">{summary.completedSessions}</strong> completed
                  </span>
                  <span>{weeklyGoal} session goal</span>
                </div>
              </section>

              <section className="gd-glass-card rounded-[20px] p-4 flex-1 flex flex-col justify-between" data-gd-enter>
                <div className="mb-3">
                  <h2 className="text-[15px] font-extrabold tracking-tight">Coach tip</h2>
                  <p className="text-[12px] text-[var(--gd-muted)] mt-0.5">Based on your latest feedback</p>
                </div>
                <div className="flex items-start gap-3 flex-1">
                  <span className="w-10 h-10 rounded-xl grid place-items-center shrink-0 text-[var(--gd-teal)] bg-[color-mix(in_srgb,var(--gd-teal)_12%,var(--gd-inner))]">
                    <Sparkles size={18} />
                  </span>
                  <p className="text-[13px] font-semibold leading-relaxed">
                    {summary.tip || 'Keep practicing consistently to sharpen clarity and structure.'}
                  </p>
                </div>
              </section>
            </div>

            {/* Recent Sessions Table */}
            <section className="gd-glass-card rounded-[20px] p-4 md:col-span-2" data-gd-enter>
              <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                <div>
                  <h2 className="text-[16px] font-extrabold tracking-tight">Recent sessions</h2>
                  <p className="text-[13px] text-[var(--gd-muted)] mt-0.5">
                    Click any row to open its feedback report
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 min-h-[34px] px-2.5 rounded-[10px] border border-[var(--gd-line)] bg-[var(--gd-inner)]">
                    <Search size={13} className="text-[var(--gd-muted)]" />
                    <input
                      type="search"
                      placeholder="Search sessions"
                      aria-label="Search sessions"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      className="w-[110px] bg-transparent border-0 outline-none text-[11px]"
                    />
                  </label>
                  <label className="inline-flex items-center gap-1.5 min-h-[34px] px-2.5 rounded-[10px] border border-[var(--gd-line)] bg-[var(--gd-inner)]">
                    <Filter size={13} className="text-[var(--gd-muted)]" />
                    <select
                      aria-label="Filter by module"
                      value={moduleFilter}
                      onChange={(e) => setModuleFilter(e.target.value)}
                      className="bg-transparent border-0 outline-none text-[11px] font-semibold"
                    >
                      <option value="ALL">All modules</option>
                      <option value="RESUME">Resume</option>
                      <option value="HR">HR</option>
                      <option value="JD">Job Match</option>
                      <option value="WEBSITE">Website</option>
                      <option value="INTRO">Intro</option>
                    </select>
                  </label>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-spacing-0">
                  <thead>
                    <tr className="text-[12px] font-extrabold text-[var(--gd-muted)]">
                      <th className="py-2.5 px-3 bg-[var(--gd-inner)] rounded-l-lg">Session</th>
                      <th className="py-2.5 px-3 bg-[var(--gd-inner)]">Module</th>
                      <th className="py-2.5 px-3 bg-[var(--gd-inner)]">Score</th>
                      <th className="py-2.5 px-3 bg-[var(--gd-inner)] rounded-r-lg">When</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredHistory.slice(0, 6).map((s) => {
                      const score = sessionScore(s);
                      const warn = score > 0 && score < 50;
                      return (
                        <tr
                          key={s.sessionId}
                          onClick={() => navigate(`/feedback/${s.sessionId}`)}
                          className="cursor-pointer hover:bg-[var(--gd-inner)] transition-colors border-t border-[var(--gd-line)]"
                        >
                          <td className="py-3 px-3 text-[13.5px] font-bold whitespace-nowrap">
                            {sessionTopic(s)}
                          </td>
                          <td className="py-3 px-3 text-[13px] whitespace-nowrap">
                            {s.moduleType.toUpperCase()}
                          </td>
                          <td className="py-3 px-3 text-[13px] whitespace-nowrap">
                            <span
                              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[12px] font-extrabold"
                              style={{
                                color: warn ? 'var(--gd-coral)' : 'var(--gd-teal)',
                                background: warn
                                  ? 'color-mix(in srgb, var(--gd-coral) 12%, var(--gd-inner))'
                                  : 'color-mix(in srgb, var(--gd-teal) 12%, var(--gd-inner))',
                              }}
                            >
                              <i className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />
                              {score > 0 ? `${score}%` : 'Pending'}
                            </span>
                          </td>
                          <td className="py-2.5 px-2.5 text-[11px] text-[var(--gd-muted)] whitespace-nowrap">
                            {sessionDateText(s)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {filteredHistory.length === 0 && (
                  <p className="text-[12px] text-[var(--gd-muted)] py-3 px-1">No matching sessions.</p>
                )}
              </div>
            </section>
          </div>

          {/* Skill Radar + Strengths & Improvements */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-3">
            <section className="gd-glass-card rounded-[20px] p-4" data-gd-enter>
              <div className="flex items-center justify-between gap-2 mb-2">
                <div>
                  <h2 className="text-[14px] font-extrabold tracking-tight">Skill radar</h2>
                  <p className="text-[11px] text-[var(--gd-muted)] mt-0.5">
                    Dimension scores across interviews
                  </p>
                </div>
                <select
                  value={radar}
                  onChange={(e) => setRadar(e.target.value)}
                  aria-label="Select radar module"
                  className="bg-[var(--gd-inner)] border border-[var(--gd-line)] rounded-full px-3 py-1.5 text-[11px] font-bold"
                >
                  <option value="overall">Overall</option>
                  <option value="resume">Resume</option>
                  <option value="hr">HR</option>
                  <option value="website">Website</option>
                  <option value="intro">Intro</option>
                </select>
              </div>
              <div className="flex justify-center">
                <RadarChart data={radarDims} color="var(--gd-teal)" />
              </div>
            </section>

            <div className="flex flex-col gap-3">
              <section
                className="gd-glass-card rounded-[20px] p-4 cursor-pointer hover:bg-[var(--gd-raised)] transition-colors"
                data-gd-enter
                onClick={() =>
                  setDetail({
                    title: 'Your strengths',
                    items: summary.strengths.length ? summary.strengths : strengths,
                    color: 'var(--gd-teal)',
                    icon: 'check-circle',
                  })
                }
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <TrendingUp size={16} style={{ color: 'var(--gd-teal)' }} />
                    <h2 className="text-[14px] font-extrabold tracking-tight">Strengths</h2>
                  </div>
                  <ArrowUpRight size={14} className="text-[var(--gd-muted)]" />
                </div>
                <ul className="space-y-1.5 text-[12px] leading-relaxed">
                  {strengths.map((s, i) => (
                    <li key={i}>• {s}</li>
                  ))}
                </ul>
              </section>

              <section
                className="gd-glass-card rounded-[20px] p-4 cursor-pointer hover:bg-[var(--gd-raised)] transition-colors"
                data-gd-enter
                onClick={() =>
                  setDetail({
                    title: 'Focus areas',
                    items: summary.improvements.length ? summary.improvements : improvements,
                    color: 'var(--gd-ochre)',
                    icon: 'alert-circle',
                  })
                }
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Target size={16} style={{ color: 'var(--gd-ochre)' }} />
                    <h2 className="text-[14px] font-extrabold tracking-tight">To improve</h2>
                  </div>
                  <ArrowUpRight size={14} className="text-[var(--gd-muted)]" />
                </div>
                <ul className="space-y-1.5 text-[12px] leading-relaxed">
                  {improvements.map((s, i) => (
                    <li key={i}>• {s}</li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        </div>
      )}

      <Modal open={!!detail} onClose={() => setDetail(null)}>
        {detail && (
          <div className="space-y-3 pr-2">
            <div className="flex items-center gap-2.5">
              <Icon name={detail.icon} size={20} color={detail.color} />
              <h3 className="text-[18px] font-extrabold">{detail.title}</h3>
            </div>
            <div className="space-y-2">
              {detail.items.map((item, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-[var(--gd-inner)] border border-[var(--gd-line)] text-[13px] leading-relaxed"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
