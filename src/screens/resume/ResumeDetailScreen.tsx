import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Check, FileText, Play } from 'lucide-react';
import { useResumes } from '@/state/ResumeContext';
import { useToast } from '@/components/ui/Toast';
import { StudioBackdrop } from '@/components/layout/StudioBackdrop';
import { TopBar } from '@/components/layout/TopBar';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatBytes } from '@/lib/utils';
import { ParsedResumeView } from './ParsedResumeView';
import type { Resume, ResumeStatus } from '@/types/resume';

const STATUS_META: Record<ResumeStatus, string> = {
  parsed: 'Ready to use',
  parsing: 'Parsing…',
  uploading: 'Uploading…',
  pending: 'Pending',
  failed: 'Failed',
};

export function ResumeDetailScreen() {
  const { resumeId = '' } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { resumes, fetchResumeDetail, setActiveResume } = useResumes();
  const [resume, setResume] = useState<Resume | null>(
    () => resumes.find((r) => r.resumeId === resumeId) ?? null,
  );
  const [loading, setLoading] = useState(!resume);

  useEffect(() => {
    let active = true;
    (async () => {
      const r = await fetchResumeDetail(resumeId);
      if (active) {
        if (r) setResume(r);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeId]);

  return (
    <div className="relative min-h-[100svh] text-[var(--gd-ink)] py-4 md:py-6 px-3 md:px-6">
      <StudioBackdrop />
      <div className="max-w-[820px] mx-auto">
        <TopBar title={resume?.fileName || 'Resume'} showBack />

        <main className="gd-glass-stage rounded-[28px] p-5 sm:p-7 space-y-5">
          {loading && !resume ? (
            <div className="min-h-[260px] grid place-items-center">
              <Spinner size={32} />
            </div>
          ) : !resume ? (
            <GlassCard pad="lg">
              <EmptyState
                icon="file-text"
                title="Resume not found"
                body="This resume may have been deleted."
                action={<Button onClick={() => navigate('/resume/upload')}>Back to resumes</Button>}
              />
            </GlassCard>
          ) : (
            <>
              <GlassCard pad="lg" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-11 h-11 rounded-xl grid place-items-center bg-[var(--gd-inner)] text-[var(--gd-teal)] shrink-0">
                    <FileText size={20} />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-[17px] font-extrabold truncate">{resume.fileName}</h2>
                    <div className="text-[12px] text-[var(--gd-muted)] mt-0.5">
                      {formatBytes(resume.fileSize)} · {STATUS_META[resume.status]}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={resume.isActive}
                    leading={<Check size={14} />}
                    onClick={async () => {
                      await setActiveResume(resume.resumeId);
                      setResume({ ...resume, isActive: true });
                      toast.success('Set as active resume');
                    }}
                  >
                    {resume.isActive ? 'Active' : 'Set active'}
                  </Button>
                  <Button
                    size="sm"
                    disabled={resume.status !== 'parsed'}
                    leading={<Play size={14} />}
                    onClick={() =>
                      navigate(`/interview/session/new?moduleType=RESUME&resumeId=${resume.resumeId}`)
                    }
                  >
                    Start interview
                  </Button>
                </div>
              </GlassCard>

              <GlassCard pad="lg">
                <ParsedResumeView data={resume.parsedData} />
              </GlassCard>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
