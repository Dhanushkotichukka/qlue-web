import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  CheckCircle2,
  Download,
  FileText,
  Lightbulb,
  MessageSquare,
} from 'lucide-react';
import { useAuth } from '@/state/AuthContext';
import { api } from '@/lib/apiClient';
import { Api } from '@/config/env';
import { parseFeedbackReport, type FeedbackReport } from '@/types/feedback';
import { StudioBackdrop } from '@/components/layout/StudioBackdrop';
import { TopBar } from '@/components/layout/TopBar';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { SemiCircleGauge } from '@/components/charts/SemiCircleGauge';
import { ScoreBar } from '@/components/charts/ScoreBar';
import { RadarChart } from '@/components/charts/RadarChart';
import { exportFeedbackPdf } from '@/lib/feedbackPdf';
import { prettyDimension } from '@/lib/utils';
import { useToast } from '@/components/ui/Toast';

const LOADING_PHRASES = [
  'Analyzing your transcription…',
  'Evaluating core dimensions…',
  'Cross-referencing behavioral patterns…',
  'Synthesizing actionable feedback…',
  'Finalizing your comprehensive report…',
];

function scoreColor(v: number): string {
  if (v >= 75) return 'var(--gd-teal)';
  if (v >= 50) return 'var(--gd-ochre)';
  return 'var(--gd-coral)';
}

type Tab = 'summary' | 'strengths' | 'weaknesses';

export function FeedbackReportScreen() {
  const { sessionId = '' } = useParams();
  const navigate = useNavigate();
  const auth = useAuth();
  const toast = useToast();

  const [report, setReport] = useState<FeedbackReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [tab, setTab] = useState<Tab>('summary');
  const [exporting, setExporting] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const cancelled = useRef(false);

  const fetchReport = useCallback(
    async (retries = 40) => {
      if (cancelled.current) return;
      try {
        const res = await api().get(`${Api.feedbackReport}/${sessionId}`, {
          params: { _t: Date.now() },
        });
        const data = res.data;
        let feedbackData = data?.feedback;
        if (feedbackData) {
          feedbackData = { ...feedbackData };
          if (data.transcript) feedbackData.transcript = data.transcript;
          if (!cancelled.current) {
            setReport(parseFeedbackReport(feedbackData));
            setLoading(false);
          }
        } else if (retries > 0) {
          await new Promise((r) => setTimeout(r, 3000));
          if (!cancelled.current) fetchReport(retries - 1);
        } else if (!cancelled.current) {
          setLoading(false);
          setError('Feedback generation is taking longer than expected. Please check back later.');
        }
      } catch (e: any) {
        const status = e?.response?.status;
        const authErr = status === 401 || status === 403;
        if (!authErr && retries > 0) {
          await new Promise((r) => setTimeout(r, 3000));
          if (!cancelled.current) fetchReport(retries - 1);
        } else if (!cancelled.current) {
          setLoading(false);
          setError(
            authErr
              ? 'Authentication error. Please log in again and retry.'
              : 'Unable to load feedback at this time. It may still be generating.',
          );
        }
      }
    },
    [sessionId],
  );

  const regenerateReport = async () => {
    if (regenerating || !sessionId) return;
    setRegenerating(true);
    try {
      await api().post(Api.feedbackRegenerate, { sessionId });
      setError(null);
      setLoading(true);
      fetchReport(40);
    } catch {
      toast.error('Could not regenerate feedback right now.');
    } finally {
      setRegenerating(false);
    }
  };

  useEffect(() => {
    cancelled.current = false;
    fetchReport();
    return () => {
      cancelled.current = true;
    };
  }, [fetchReport]);

  useEffect(() => {
    if (!loading) return;
    const id = setInterval(() => setPhraseIndex((i) => (i + 1) % LOADING_PHRASES.length), 3000);
    return () => clearInterval(id);
  }, [loading]);

  const dims = useMemo(
    () => (report ? Object.entries(report.dimensionScores) : []),
    [report],
  );
  const radarDims = useMemo(() => {
    const map: Record<string, number> = {};
    for (const [k, v] of dims) map[prettyDimension(k)] = v / 100;
    return map;
  }, [dims]);

  const overall = Math.round(report?.overallScore ?? 0);
  const topic = 'Performance analysis';
  const role = auth.profile.profession || 'Candidate';

  const onExport = async () => {
    if (!report || exporting) return;
    setExporting(true);
    try {
      exportFeedbackPdf({
        report,
        topic,
        userName: auth.displayName,
        role,
        overallScore: overall,
      });
    } catch {
      toast.error('Could not export PDF. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="relative min-h-[100svh] text-[var(--gd-ink)] py-4 md:py-6 px-3 md:px-6">
      <StudioBackdrop />
      <div className="max-w-[1040px] mx-auto">
        <TopBar
          title="Feedback Report"
          actions={
            report && (
              <Button
                size="sm"
                variant="secondary"
                loading={exporting}
                onClick={onExport}
                leading={<Download size={14} />}
              >
                Export PDF
              </Button>
            )
          }
        />

        <main className="gd-glass-stage rounded-[28px] p-5 sm:p-7">
          {loading ? (
            <div className="min-h-[360px] flex flex-col items-center justify-center gap-4 text-center">
              <Spinner size={42} />
              <div className="text-[16px] font-extrabold">{LOADING_PHRASES[phraseIndex]}</div>
              <span className="text-[12px] text-[var(--gd-muted)]">This usually takes 15–30 seconds</span>
            </div>
          ) : error ? (
            <div className="min-h-[340px] flex flex-col items-center justify-center gap-4 text-center">
              <AlertTriangle size={44} style={{ color: 'var(--gd-ochre)' }} />
              <p className="text-[14px] max-w-[360px] font-semibold">{error}</p>
              <div className="flex gap-2.5">
                <Button variant="secondary" onClick={() => navigate('/dashboard')}>
                  Go back
                </Button>
                <Button loading={regenerating} onClick={regenerateReport}>
                  Regenerate feedback
                </Button>
              </div>
            </div>
          ) : report ? (
            <div className="space-y-5">
              {/* Hero Score Card */}
              <GlassCard pad="lg" className="flex flex-col sm:flex-row items-center justify-between gap-5">
                <div className="space-y-2 text-center sm:text-left">
                  <div className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[var(--gd-muted)]">
                    {topic}
                  </div>
                  <h2 className="text-[24px] font-extrabold tracking-tight">{auth.displayName}</h2>
                  <div className="text-[13px] text-[var(--gd-muted)]">{role}</div>
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-extrabold"
                    style={{
                      color: scoreColor(overall),
                      background: `color-mix(in srgb, ${scoreColor(overall)} 14%, var(--gd-inner))`,
                    }}
                  >
                    <Award size={13} />
                    {overall >= 80
                      ? 'Top 15% of candidates'
                      : overall >= 50
                        ? 'Solid performance'
                        : 'Keep practicing!'}
                  </span>
                </div>

                <SemiCircleGauge
                  progress={overall / 100}
                  color={scoreColor(overall)}
                  size={140}
                  center={
                    <>
                      <span
                        className="text-[30px] font-black leading-none"
                        style={{ color: scoreColor(overall) }}
                      >
                        {overall}
                      </span>
                      <span className="text-[9px] font-extrabold tracking-[0.15em] text-[var(--gd-muted)]">
                        OVERALL
                      </span>
                    </>
                  }
                />
              </GlassCard>

              {/* Dimension Breakdown */}
              {dims.length > 0 && (
                <GlassCard pad="lg">
                  <h3 className="text-[16px] font-extrabold mb-4">Dimension breakdown</h3>
                  <div className="grid grid-cols-1 md:grid-cols-[210px_minmax(0,1fr)] gap-6 items-center">
                    <div className="grid place-items-center">
                      <RadarChart data={radarDims} size={196} color="var(--gd-teal)" />
                    </div>
                    <div className="space-y-3">
                      {dims.map(([k, v]) => (
                        <ScoreBar key={k} label={prettyDimension(k)} value={v} color={scoreColor(v)} />
                      ))}
                    </div>
                  </div>
                </GlassCard>
              )}

              {/* Tabs */}
              <div className="max-w-[420px]">
                <SegmentedControl<Tab>
                  options={[
                    { value: 'summary', label: 'Summary' },
                    { value: 'strengths', label: 'Strengths' },
                    { value: 'weaknesses', label: 'To improve' },
                  ]}
                  value={tab}
                  onChange={setTab}
                />
              </div>

              <GlassCard pad="lg">
                {tab === 'summary' && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2.5">
                      <FileText size={18} style={{ color: 'var(--gd-teal)' }} />
                      <h3 className="text-[16px] font-extrabold">Executive summary</h3>
                    </div>
                    <p className="text-[13.5px] text-[var(--gd-muted)] leading-relaxed">
                      {report.executiveSummary || 'Your performance report is being processed.'}
                    </p>
                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[var(--gd-line)]">
                      <div>
                        <span className="block text-[11px] text-[var(--gd-muted)]">Dimensions evaluated</span>
                        <strong className="text-[18px] font-extrabold" style={{ color: 'var(--gd-teal)' }}>
                          {Object.keys(report.dimensionScores).length}
                        </strong>
                      </div>
                      <div>
                        <span className="block text-[11px] text-[var(--gd-muted)]">Responses recorded</span>
                        <strong className="text-[18px] font-extrabold">
                          {report.transcript.filter((t) => t.role.toLowerCase() === 'user').length}
                        </strong>
                      </div>
                    </div>
                  </div>
                )}

                {tab === 'strengths' && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 size={18} style={{ color: 'var(--gd-teal)' }} />
                      <h3 className="text-[16px] font-extrabold">Key strengths</h3>
                    </div>
                    <ul className="space-y-2">
                      {(report.strengths.length ? report.strengths : ['No strengths listed yet.']).map((s, i) => (
                        <li key={i} className="p-3 rounded-xl bg-[var(--gd-inner)] text-[13px] leading-relaxed">
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {tab === 'weaknesses' && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2.5">
                      <AlertCircle size={18} style={{ color: 'var(--gd-ochre)' }} />
                      <h3 className="text-[16px] font-extrabold">Areas to improve</h3>
                    </div>
                    <ul className="space-y-2">
                      {(report.weaknesses.length ? report.weaknesses : ['No improvements listed yet.']).map((w, i) => (
                        <li key={i} className="p-3 rounded-xl bg-[var(--gd-inner)] text-[13px] leading-relaxed">
                          {w}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </GlassCard>

              {/* Recommendations */}
              {report.recommendations.length > 0 && (
                <GlassCard pad="lg">
                  <div className="flex items-center gap-2.5 mb-3">
                    <Lightbulb size={18} style={{ color: 'var(--gd-ochre)' }} />
                    <h3 className="text-[16px] font-extrabold">Actionable recommendations</h3>
                  </div>
                  <ul className="space-y-2">
                    {report.recommendations.map((r, i) => (
                      <li key={i} className="p-3 rounded-xl bg-[var(--gd-inner)] text-[13px] leading-relaxed">
                        {r}
                      </li>
                    ))}
                  </ul>
                </GlassCard>
              )}

              {/* Transcript */}
              {report.transcript.length > 0 && (
                <GlassCard pad="lg">
                  <div className="flex items-center gap-2.5 mb-3">
                    <MessageSquare size={18} style={{ color: 'var(--gd-teal)' }} />
                    <h3 className="text-[16px] font-extrabold">Session transcript</h3>
                  </div>
                  <div className="space-y-2.5">
                    {report.transcript.map((t, i) => {
                      const isAi = t.role.toLowerCase() === 'ai';
                      return (
                        <div
                          key={i}
                          className={`p-3.5 rounded-2xl border ${
                            isAi
                              ? 'bg-[var(--gd-inner)] border-[var(--gd-line)]'
                              : 'bg-[var(--gd-raised)] border-[var(--gd-rim)]'
                          }`}
                        >
                          <div className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--gd-muted)] mb-1">
                            {isAi ? 'Qlue AI' : 'You'}
                          </div>
                          <div className="text-[13px] leading-relaxed">{t.text}</div>
                        </div>
                      );
                    })}
                  </div>
                </GlassCard>
              )}
            </div>
          ) : null}
        </main>
      </div>
    </div>
  );
}
