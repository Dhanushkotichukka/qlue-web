import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, FileText, Plus, Trash2 } from 'lucide-react';
import { useResumes } from '@/state/ResumeContext';
import { useToast } from '@/components/ui/Toast';
import { StudioBackdrop } from '@/components/layout/StudioBackdrop';
import { TopBar } from '@/components/layout/TopBar';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { formatBytes } from '@/lib/utils';
import { ParsedResumeView } from './ParsedResumeView';
import type { Resume, ResumeStatus } from '@/types/resume';

const STATUS_LABEL: Record<ResumeStatus, string> = {
  pending: 'Pending',
  uploading: 'Uploading',
  parsing: 'Parsing',
  parsed: 'Ready',
  failed: 'Failed',
};

export function ResumeUploadScreen() {
  const navigate = useNavigate();
  const { resumes, maxAllowed, isLoading, error, uploadResume, deleteResume, fetchResumes } =
    useResumes();
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<Resume | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    fetchResumes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pickFile = () => {
    if (resumes.length >= maxAllowed) {
      toast.error(`Maximum of ${maxAllowed} resumes allowed.`);
      return;
    }
    inputRef.current?.click();
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    const ok = await uploadResume(file);
    setUploading(false);
    if (ok) toast.success('Resume uploaded and processing started.');
    else toast.error(error ?? 'Failed to upload resume.');
  };

  return (
    <div className="relative min-h-[100svh] text-[var(--gd-ink)] py-4 md:py-6 px-3 md:px-6">
      <StudioBackdrop />
      <div className="max-w-[820px] mx-auto">
        <TopBar
          title="Resumes"
          showBack
          actions={
            <Button size="sm" onClick={pickFile} loading={uploading} leading={<Plus size={15} />}>
              Upload PDF
            </Button>
          }
        />

        <input ref={inputRef} type="file" accept="application/pdf,.pdf" hidden onChange={onFile} />

        <main className="gd-glass-stage rounded-[28px] p-5 sm:p-7 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[20px] font-extrabold tracking-tight">Your resumes</h2>
              <p className="text-[12px] text-[var(--gd-muted)] mt-0.5">
                {resumes.length}/{maxAllowed} used · PDF only, up to 5 MB
              </p>
            </div>
          </div>

          {uploading && (
            <GlassCard pad="md" className="flex items-center gap-3">
              <Spinner size={22} />
              <div>
                <div className="text-[13px] font-extrabold">Analyzing resume…</div>
                <div className="text-[11.5px] text-[var(--gd-muted)]">
                  Extracting information and generating your profile
                </div>
              </div>
            </GlassCard>
          )}

          {isLoading && resumes.length === 0 ? (
            <div className="min-h-[220px] grid place-items-center">
              <Spinner size={30} />
            </div>
          ) : resumes.length === 0 ? (
            <GlassCard pad="lg">
              <EmptyState
                icon="file-text"
                title="No resumes yet"
                body="Upload a PDF resume to unlock personalized Resume and Job Match interviews."
                action={
                  <Button onClick={pickFile} leading={<Plus size={16} />}>
                    Upload resume
                  </Button>
                }
              />
            </GlassCard>
          ) : (
            <div className="space-y-2.5">
              {resumes.map((r) => (
                <GlassCard key={r.resumeId} pad="md" className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl grid place-items-center bg-[var(--gd-inner)] text-[var(--gd-teal)] shrink-0">
                    <FileText size={18} />
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate(`/resume/${r.resumeId}`)}
                    className="flex-1 min-w-0 text-left"
                  >
                    <div className="text-[13.5px] font-extrabold truncate">{r.fileName}</div>
                    <div className="text-[11px] text-[var(--gd-muted)] mt-0.5">
                      {formatBytes(r.fileSize)} · {STATUS_LABEL[r.status]}
                      {r.isActive ? ' · Active' : ''}
                    </div>
                  </button>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {r.parsedData && (
                      <button
                        type="button"
                        onClick={() => setPreview(r)}
                        aria-label="Quick preview"
                        className="w-9 h-9 rounded-full grid place-items-center bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)]"
                      >
                        <Eye size={15} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeleteId(r.resumeId)}
                      aria-label="Delete resume"
                      className="w-9 h-9 rounded-full grid place-items-center bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)] text-[var(--gd-coral)]"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </main>
      </div>

      <Modal open={!!preview} onClose={() => setPreview(null)} sheet>
        {preview && (
          <div className="space-y-4 pr-2">
            <h3 className="text-[18px] font-extrabold truncate">{preview.fileName}</h3>
            <ParsedResumeView data={preview.parsedData} />
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        title="Delete resume"
        message="Are you sure you want to remove this resume?"
        confirmLabel="Delete"
        destructive
        icon="trash"
        onCancel={() => setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return;
          const id = deleteId;
          setDeleteId(null);
          await deleteResume(id);
          toast.success('Resume deleted');
        }}
      />
    </div>
  );
}
