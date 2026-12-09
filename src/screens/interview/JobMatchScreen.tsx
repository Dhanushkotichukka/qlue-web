import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, FileText, Link as LinkIcon, UploadCloud, XCircle } from 'lucide-react';
import axios from 'axios';
import { useResumes } from '@/state/ResumeContext';
import { useToast } from '@/components/ui/Toast';
import { StudioBackdrop } from '@/components/layout/StudioBackdrop';
import { TopBar } from '@/components/layout/TopBar';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { TextField, TextArea } from '@/components/ui/TextField';
import { SemiCircleGauge } from '@/components/charts/SemiCircleGauge';
import { api } from '@/lib/apiClient';
import { Api } from '@/config/env';
import type { Resume } from '@/types/resume';

type Source = 'link' | 'pdf' | 'paste';

interface MatchResult {
  matchScore?: number;
  threshold?: number;
  eligible?: boolean;
  roleTitle?: string;
  matchedSkills?: string[];
  missingSkills?: string[];
  verdict?: string;
}

function scoreColor(v: number): string {
  if (v >= 75) return 'var(--gd-teal)';
  if (v >= 50) return 'var(--gd-ochre)';
  return 'var(--gd-coral)';
}

export function JobMatchScreen() {
  const navigate = useNavigate();
  const { resumes, activeResume, fetchResumes } = useResumes();
  const toast = useToast();

  const [source, setSource] = useState<Source>('link');
  const [url, setUrl] = useState('');
  const [pasteText, setPasteText] = useState('');
  const [pdf, setPdf] = useState<File | null>(null);
  const [selected, setSelected] = useState<Resume | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<MatchResult | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchResumes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!selected && resumes.length) setSelected(activeResume ?? resumes[0]);
  }, [resumes, activeResume, selected]);

  const onPickPdf = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (f.size > 10 * 1024 * 1024) {
      toast.error('PDF is too large (max 10 MB).');
      return;
    }
    setPdf(f);
  };

  const uploadPdf = async (file: File): Promise<string | null> => {
    const res = await api().post(Api.jdUploadUrl, { fileName: file.name, fileSize: file.size });
    const data = res.data?.data ?? res.data;
    const uploadUrl = data?.uploadUrl as string | undefined;
    const jobPdfKey = data?.jobPdfKey as string | undefined;
    if (!uploadUrl || !jobPdfKey) throw new Error('Upload URL missing');
    await axios.put(uploadUrl, await file.arrayBuffer(), {
      headers: { 'Content-Type': 'application/pdf' },
      transformRequest: [(d) => d],
    });
    return jobPdfKey;
  };

  const analyze = async () => {
    if (!selected) {
      toast.error('Select a resume first.');
      return;
    }
    const body: Record<string, unknown> = { resumeId: selected.resumeId };
    if (source === 'paste') {
      if (pasteText.trim().length < 100) {
        toast.error('Paste the full job description (at least 100 characters).');
        return;
      }
      body.jobText = pasteText.trim();
    } else if (source === 'pdf') {
      if (!pdf) {
        toast.error('Choose a PDF first.');
        return;
      }
    } else {
      let ok = false;
      try {
        const u = new URL(url.trim());
        ok = !!u.protocol && !!u.host;
      } catch {
        ok = false;
      }
      if (!ok) {
        toast.error('Enter a valid job posting link.');
        return;
      }
      body.jobUrl = url.trim();
    }

    setAnalyzing(true);
    setResult(null);
    try {
      if (source === 'pdf' && pdf) {
        const key = await uploadPdf(pdf);
        if (!key) {
          toast.error('Upload failed. Try again.');
          return;
        }
        body.jobPdfKey = key;
      }
      const res = await api().post(Api.jdAnalyze, body);
      const r = res.data?.data ?? res.data;
      if (r?.analyzed !== true) {
        if (r?.canPasteText === true && source !== 'paste') {
          setSource('paste');
          toast.error(r?.reason ?? 'That source could not be read — paste the description instead.');
        } else {
          toast.error(r?.reason ?? 'Could not analyze this job posting.');
        }
        return;
      }
      setResult(r as MatchResult);
    } catch {
      toast.error('Network error during job match analysis.');
    } finally {
      setAnalyzing(false);
    }
  };

  const matchScore = Math.round(result?.matchScore ?? 0);

  return (
    <div className="relative min-h-[100svh] text-[var(--gd-ink)] py-4 md:py-6 px-3 md:px-6">
      <StudioBackdrop />
      <div className="max-w-[680px] mx-auto">
        <TopBar title="Job Match" showBack />

        <main className="gd-glass-stage rounded-[28px] p-5 sm:p-7 space-y-5">
          <GlassCard pad="lg" className="space-y-4">
            <SegmentedControl<Source>
              options={[
                { value: 'link', label: 'Link' },
                { value: 'pdf', label: 'PDF' },
                { value: 'paste', label: 'Paste' },
              ]}
              value={source}
              onChange={setSource}
            />

            {source === 'link' && (
              <TextField
                placeholder="https://company.com/careers/job-id"
                leading={<LinkIcon size={16} />}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                inputMode="url"
              />
            )}

            {source === 'paste' && (
              <TextArea
                placeholder="Paste the full job description here…"
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                rows={7}
              />
            )}

            {source === 'pdf' && (
              <>
                <input ref={fileRef} type="file" accept="application/pdf,.pdf" hidden onChange={onPickPdf} />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="w-full flex flex-col items-center gap-2 p-6 rounded-2xl border border-dashed border-[var(--gd-rim)] bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)] transition-colors"
                >
                  {pdf ? (
                    <FileText size={24} style={{ color: 'var(--gd-teal)' }} />
                  ) : (
                    <UploadCloud size={24} className="text-[var(--gd-muted)]" />
                  )}
                  <span className="text-[13px] font-bold">
                    {pdf ? pdf.name : 'Tap to choose a job description PDF'}
                  </span>
                </button>
              </>
            )}

            <div className="pt-1 space-y-2">
              <div className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[var(--gd-muted)]">
                Resume
              </div>
              {resumes.length === 0 ? (
                <Button variant="secondary" onClick={() => navigate('/resume/upload')}>
                  Upload a resume first
                </Button>
              ) : (
                <select
                  value={selected?.resumeId ?? ''}
                  onChange={(e) =>
                    setSelected(resumes.find((r) => r.resumeId === e.target.value) ?? null)
                  }
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[var(--gd-line)] bg-[var(--gd-inner)] text-[13px] font-bold"
                >
                  {resumes.map((r) => (
                    <option key={r.resumeId} value={r.resumeId}>
                      {r.fileName} ({r.status})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <Button block size="lg" loading={analyzing} onClick={analyze}>
              Analyze match
            </Button>
          </GlassCard>

          {result && (
            <GlassCard pad="lg" className="space-y-5">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <div className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-[var(--gd-muted)]">
                    Match result
                  </div>
                  <h2 className="text-[20px] font-extrabold mt-0.5">
                    {result.roleTitle || 'Target Role'}
                  </h2>
                  {result.verdict && (
                    <p className="text-[13px] text-[var(--gd-muted)] mt-1">{result.verdict}</p>
                  )}
                </div>
                <SemiCircleGauge
                  progress={matchScore / 100}
                  color={scoreColor(matchScore)}
                  size={126}
                  center={
                    <>
                      <span
                        className="text-[26px] font-black leading-none"
                        style={{ color: scoreColor(matchScore) }}
                      >
                        {matchScore}%
                      </span>
                      <span className="text-[9px] font-extrabold text-[var(--gd-muted)]">MATCH</span>
                    </>
                  }
                />
              </div>

              {!!result.matchedSkills?.length && (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-[12px] font-extrabold" style={{ color: 'var(--gd-teal)' }}>
                    <CheckCircle2 size={15} /> Matched skills
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {result.matchedSkills.map((s) => (
                      <span
                        key={s}
                        className="px-2.5 py-1 rounded-full text-[11.5px] font-bold bg-[var(--gd-inner)] border border-[var(--gd-line)]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {!!result.missingSkills?.length && (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-[12px] font-extrabold" style={{ color: 'var(--gd-coral)' }}>
                    <XCircle size={15} /> Missing skills
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {result.missingSkills.map((s) => (
                      <span
                        key={s}
                        className="px-2.5 py-1 rounded-full text-[11.5px] font-bold bg-[var(--gd-inner)] border border-[var(--gd-line)]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {result.eligible !== false && selected && (
                <Button
                  block
                  size="lg"
                  trailing={<ArrowUpRight size={15} />}
                  onClick={() =>
                    navigate(`/interview/session/new?moduleType=JD&resumeId=${selected.resumeId}`)
                  }
                >
                  Start practice interview
                </Button>
              )}
            </GlassCard>
          )}
        </main>
      </div>
    </div>
  );
}
