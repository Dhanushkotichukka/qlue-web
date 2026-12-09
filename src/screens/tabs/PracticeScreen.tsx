import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Check, FileText, Globe, Mic, Target, Users } from 'lucide-react';
import { useResumes } from '@/state/ResumeContext';
import { useToast } from '@/components/ui/Toast';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { TextField } from '@/components/ui/TextField';
import { api } from '@/lib/apiClient';
import { Api } from '@/config/env';
import type { Resume } from '@/types/resume';

type Tab = 'interview' | 'tutor';

export function PracticeScreen() {
  const navigate = useNavigate();
  const { resumes, fetchResumes } = useResumes();
  const toast = useToast();
  const [tab, setTab] = useState<Tab>('interview');
  const [selectedResume, setSelectedResume] = useState<Resume | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [validating, setValidating] = useState(false);

  useEffect(() => {
    fetchResumes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startResume = () => {
    if (resumes.length === 0) {
      toast.info('Please upload a resume first.');
      navigate('/resume/upload');
    } else if (!selectedResume) {
      setPickerOpen(true);
    } else {
      navigate(`/interview/session/new?moduleType=RESUME&resumeId=${selectedResume.resumeId}`);
    }
  };

  const startWebsite = async () => {
    const trimmed = url.trim();
    if (!trimmed) {
      toast.error('Please enter a website URL first.');
      return;
    }
    let parsed: URL | null = null;
    try {
      parsed = new URL(trimmed);
    } catch {
      parsed = null;
    }
    if (!parsed || !parsed.protocol.startsWith('http')) {
      toast.error('Invalid URL format.');
      return;
    }
    setValidating(true);
    try {
      const res = await api().post(Api.websiteValidate, { websiteUrl: trimmed });
      const result = res.data?.data ?? res.data;
      if (result?.isEducational === true) {
        navigate(
          `/interview/session/new?moduleType=WEBSITE&websiteUrl=${encodeURIComponent(trimmed)}`,
        );
      } else {
        toast.error(result?.reason ?? 'This website does not contain educational content.');
      }
    } catch {
      toast.error('Network error during URL validation.');
    } finally {
      setValidating(false);
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-[clamp(30px,3.4vw,46px)] font-extrabold leading-[1.03] tracking-[-0.05em]">
            Practice
          </h1>
          <p className="text-[15px] text-[var(--gd-muted)] mt-1.5">
            Choose an AI interview or tutor module to begin.
          </p>
        </div>
        <Button onClick={() => navigate('/resume/upload')} leading={<FileText size={15} />}>
          Manage resumes
        </Button>
      </header>

      <div className="max-w-[360px]">
        <SegmentedControl<Tab>
          options={[
            { value: 'interview', label: 'AI Interview' },
            { value: 'tutor', label: 'AI Tutor' },
          ]}
          value={tab}
          onChange={setTab}
        />
      </div>

      {/* Same 3-column grid & uniform card height for both Interview and Tutor modes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {tab === 'interview' ? (
          <>
            {/* Resume Interview */}
            <GlassCard pad="lg" className="min-h-[340px] flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="w-10 h-10 rounded-xl grid place-items-center bg-[color-mix(in_srgb,var(--gd-teal)_14%,var(--gd-inner))] text-[var(--gd-teal)]">
                    <FileText size={20} />
                  </span>
                  <img
                    src="/assets/images/Resume.png"
                    alt="Resume mascot"
                    className="w-16 h-16 object-contain shrink-0"
                  />
                </div>
                <h2 className="text-[20px] font-extrabold tracking-tight">Resume</h2>
                <p className="text-[14px] text-[var(--gd-muted)] leading-relaxed">
                  Deep-dive questions tailored to your skills, projects, and work history.
                </p>
              </div>
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl border border-[var(--gd-line)] bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)] text-[13px] font-bold text-left transition-colors"
                >
                  <FileText size={15} className="shrink-0 text-[var(--gd-teal)]" />
                  <span className="truncate flex-1">
                    {selectedResume ? selectedResume.fileName : 'Select a resume'}
                  </span>
                </button>
                <Button block onClick={startResume} trailing={<ArrowUpRight size={15} />}>
                  Start interview
                </Button>
              </div>
            </GlassCard>

            {/* HR Interview */}
            <GlassCard pad="lg" className="min-h-[340px] flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="w-10 h-10 rounded-xl grid place-items-center bg-[color-mix(in_srgb,var(--gd-coral)_14%,var(--gd-inner))] text-[var(--gd-coral)]">
                    <Users size={20} />
                  </span>
                  <img
                    src="/assets/images/hr.png"
                    alt="HR mascot"
                    className="w-16 h-16 object-contain shrink-0"
                  />
                </div>
                <h2 className="text-[20px] font-extrabold tracking-tight">HR & Behavioral</h2>
                <p className="text-[14px] text-[var(--gd-muted)] leading-relaxed">
                  Practice situational judgment, leadership, and communication scenarios.
                </p>
              </div>
              <Button
                block
                onClick={() => navigate('/interview/session/new?moduleType=HR')}
                trailing={<ArrowUpRight size={15} />}
              >
                Start HR round
              </Button>
            </GlassCard>

            {/* Job Match */}
            <GlassCard pad="lg" className="min-h-[340px] flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="w-10 h-10 rounded-xl grid place-items-center bg-[color-mix(in_srgb,var(--gd-ochre)_14%,var(--gd-inner))] text-[var(--gd-ochre)]">
                    <Target size={20} />
                  </span>
                  <img
                    src="/assets/images/qlue_logo_icon.png"
                    alt="Job Match mascot"
                    className="w-14 h-14 object-contain shrink-0 rounded-xl"
                  />
                </div>
                <h2 className="text-[20px] font-extrabold tracking-tight">Job Match</h2>
                <p className="text-[14px] text-[var(--gd-muted)] leading-relaxed">
                  Analyze a job description against your resume and practice role-specific questions.
                </p>
              </div>
              <Button
                block
                variant="secondary"
                onClick={() => navigate('/job-match')}
                trailing={<ArrowUpRight size={15} />}
              >
                Analyze job match
              </Button>
            </GlassCard>
          </>
        ) : (
          <>
            {/* Website Tutor */}
            <GlassCard pad="lg" className="min-h-[340px] flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="w-10 h-10 rounded-xl grid place-items-center bg-[color-mix(in_srgb,var(--gd-teal)_14%,var(--gd-inner))] text-[var(--gd-teal)]">
                    <Globe size={20} />
                  </span>
                  <img
                    src="/assets/images/website.png"
                    alt="Website Tutor mascot"
                    className="w-16 h-16 object-contain shrink-0"
                  />
                </div>
                <h2 className="text-[20px] font-extrabold tracking-tight">Website Tutor</h2>
                <p className="text-[14px] text-[var(--gd-muted)] leading-relaxed">
                  Paste an educational article or documentation URL and learn interactively by voice.
                </p>
              </div>
              <div className="space-y-2.5">
                <TextField
                  placeholder="https://react.dev/learn"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  leading={<Globe size={15} />}
                />
                <Button
                  block
                  loading={validating}
                  onClick={startWebsite}
                  trailing={<ArrowUpRight size={15} />}
                >
                  Start tutor session
                </Button>
              </div>
            </GlassCard>

            {/* Self-Intro */}
            <GlassCard pad="lg" className="min-h-[340px] flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="w-10 h-10 rounded-xl grid place-items-center bg-[color-mix(in_srgb,var(--gd-ochre)_14%,var(--gd-inner))] text-[var(--gd-ochre)]">
                    <Mic size={20} />
                  </span>
                  <img
                    src="/assets/images/SelfIntro.png"
                    alt="Self Introduction mascot"
                    className="w-16 h-16 object-contain shrink-0"
                  />
                </div>
                <h2 className="text-[20px] font-extrabold tracking-tight">Self Introduction</h2>
                <p className="text-[14px] text-[var(--gd-muted)] leading-relaxed">
                  Refine your 60-second elevator pitch with guided feedback and a second-attempt polish.
                </p>
              </div>
              <Button
                block
                onClick={() => navigate('/interview/session/new?moduleType=INTRO')}
                trailing={<ArrowUpRight size={15} />}
              >
                Practice pitch
              </Button>
            </GlassCard>
          </>
        )}
      </div>

      <Modal open={pickerOpen} onClose={() => setPickerOpen(false)} sheet>
        <div className="space-y-3 pr-2">
          <h3 className="text-[18px] font-extrabold">Select resume</h3>
          {resumes.length === 0 ? (
            <div className="space-y-3">
              <p className="text-[13px] text-[var(--gd-muted)]">No resumes uploaded yet.</p>
              <Button block onClick={() => navigate('/resume/upload')}>
                Upload resume
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {resumes.map((r) => {
                const active = selectedResume?.resumeId === r.resumeId;
                return (
                  <button
                    key={r.resumeId}
                    type="button"
                    onClick={() => {
                      setSelectedResume(r);
                      setPickerOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-colors ${
                      active
                        ? 'border-[var(--gd-teal)] bg-[var(--gd-raised)]'
                        : 'border-[var(--gd-line)] bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)]'
                    }`}
                  >
                    <FileText size={16} className="text-[var(--gd-teal)] shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-bold truncate">{r.fileName}</div>
                      <div className="text-[11px] text-[var(--gd-muted)] uppercase">{r.status}</div>
                    </div>
                    {active && <Check size={16} className="text-[var(--gd-teal)]" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
