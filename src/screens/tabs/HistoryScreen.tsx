import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Filter, Search } from 'lucide-react';
import { useDashboard } from '@/state/DashboardContext';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { sessionScore, sessionTopic, sessionDateText, type Session } from '@/types/session';

type SortBy = 'Date' | 'Score' | 'Module';

function calcStreak(sessions: Session[]): number {
  if (sessions.length === 0) return 0;
  const sorted = [...sessions].sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime());
  let streak = 0;
  const expected = new Date();
  expected.setHours(0, 0, 0, 0);
  for (const s of sorted) {
    const d = new Date(s.startedAt);
    d.setHours(0, 0, 0, 0);
    if (d.getTime() === expected.getTime()) {
      streak++;
      expected.setDate(expected.getDate() - 1);
    } else if (d.getTime() < expected.getTime()) {
      break;
    }
  }
  return streak;
}

export function HistoryScreen() {
  const navigate = useNavigate();
  const { history, hasLoadedOnce, isLoading, fetchHistory } = useDashboard();
  const [sortBy, setSortBy] = useState<SortBy>('Date');
  const [query, setQuery] = useState('');

  useEffect(() => {
    fetchHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sessions = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = history.filter((s) =>
      !q ? true : `${sessionTopic(s)} ${s.moduleType} ${sessionDateText(s)}`.toLowerCase().includes(q),
    );
    if (sortBy === 'Score') list.sort((a, b) => sessionScore(b) - sessionScore(a));
    else if (sortBy === 'Module') list.sort((a, b) => a.moduleType.localeCompare(b.moduleType));
    return list;
  }, [history, sortBy, query]);

  const total = history.length;
  const avgScore =
    total > 0 ? Math.round(history.reduce((sum, s) => sum + sessionScore(s), 0) / total) : 0;
  const streak = calcStreak(history);

  return (
    <div className="space-y-5">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-[clamp(30px,3.4vw,46px)] font-extrabold leading-[1.03] tracking-[-0.05em]">
            History
          </h1>
          <p className="text-[15px] text-[var(--gd-muted)] mt-1.5">
            All completed practice interviews and feedback reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full border border-[var(--gd-line)] bg-[var(--gd-inner)]">
            <Search size={13} className="text-[var(--gd-muted)]" />
            <input
              type="search"
              placeholder="Search history"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-[130px] bg-transparent border-0 outline-none text-[12px]"
            />
          </label>
          <label className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full border border-[var(--gd-line)] bg-[var(--gd-inner)]">
            <Filter size={13} className="text-[var(--gd-muted)]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortBy)}
              aria-label="Sort history"
              className="bg-transparent border-0 outline-none text-[12px] font-bold"
            >
              <option value="Date">By date</option>
              <option value="Score">By score</option>
              <option value="Module">By module</option>
            </select>
          </label>
        </div>
      </header>

      {!hasLoadedOnce || (isLoading && history.length === 0) ? (
        <div className="min-h-[300px] grid place-items-center">
          <Spinner size={32} />
        </div>
      ) : history.length === 0 ? (
        <GlassCard pad="lg">
          <EmptyState
            icon="clock"
            title="No sessions yet"
            body="Your completed practice sessions and feedback reports will appear here."
            action={
              <Button onClick={() => navigate('/practice')}>
                Start first session
              </Button>
            }
          />
        </GlassCard>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <GlassCard pad="md" className="gd-metric-teal">
              <div className="text-[13px] font-bold opacity-85">Total sessions</div>
              <div className="text-[32px] font-extrabold tracking-tight mt-1">{total}</div>
            </GlassCard>
            <GlassCard pad="md">
              <div className="text-[13px] font-bold text-[var(--gd-muted)]">Average score</div>
              <div className="text-[32px] font-extrabold tracking-tight mt-1">{avgScore}%</div>
            </GlassCard>
            <GlassCard pad="md">
              <div className="text-[13px] font-bold text-[var(--gd-muted)]">Day streak</div>
              <div className="text-[32px] font-extrabold tracking-tight mt-1">{streak}d</div>
            </GlassCard>
          </div>

          <GlassCard pad="md">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-spacing-0">
                <thead>
                  <tr className="text-[12px] font-extrabold text-[var(--gd-muted)]">
                    <th className="py-3 px-3 bg-[var(--gd-inner)] rounded-l-lg">Topic</th>
                    <th className="py-3 px-3 bg-[var(--gd-inner)]">Module</th>
                    <th className="py-3 px-3 bg-[var(--gd-inner)]">Score</th>
                    <th className="py-3 px-3 bg-[var(--gd-inner)]">Date</th>
                    <th className="py-3 px-3 bg-[var(--gd-inner)] rounded-r-lg text-right">Report</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.map((s) => {
                    const score = sessionScore(s);
                    const warn = score > 0 && score < 50;
                    return (
                      <tr
                        key={s.sessionId}
                        onClick={() => navigate(`/feedback/${s.sessionId}`)}
                        className="cursor-pointer hover:bg-[var(--gd-inner)] transition-colors border-t border-[var(--gd-line)]"
                      >
                        <td className="py-3.5 px-3 text-[14px] font-bold whitespace-nowrap">
                          {sessionTopic(s)}
                        </td>
                        <td className="py-3.5 px-3 text-[13px] whitespace-nowrap">
                          {s.moduleType.toUpperCase()}
                        </td>
                        <td className="py-3.5 px-3 text-[13px] whitespace-nowrap">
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
                        <td className="py-3 px-3 text-[11.5px] text-[var(--gd-muted)] whitespace-nowrap">
                          {sessionDateText(s)}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <ArrowUpRight size={15} className="inline text-[var(--gd-muted)]" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {sessions.length === 0 && (
                <p className="text-[12.5px] text-[var(--gd-muted)] py-4 px-2">No sessions match your search.</p>
              )}
            </div>
          </GlassCard>
        </>
      )}
    </div>
  );
}
