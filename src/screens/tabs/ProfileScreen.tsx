import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Camera,
  Check,
  ChevronRight,
  HelpCircle,
  Info,
  Lock,
  LogOut,
  Mail,
  Mic,
  Play,
  Plus,
  Shield,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '@/state/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { GlassCard } from '@/components/ui/GlassCard';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { TextField } from '@/components/ui/TextField';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { IDCardLanyard } from '@/components/ui/id-card-lanyard';
import { VOICES, type VoiceMode } from '@/config/modules';

const AVATAR_LIBRARY = [
  'https://api.dicebear.com/7.x/avataaars/png?seed=Felix&backgroundColor=b6e3f4',
  'https://api.dicebear.com/7.x/avataaars/png?seed=Aneka&backgroundColor=c0aede',
  'https://api.dicebear.com/7.x/avataaars/png?seed=Liam&backgroundColor=d1d4f9',
  'https://api.dicebear.com/7.x/avataaars/png?seed=Maya&backgroundColor=ffd5dc',
  'https://api.dicebear.com/7.x/avataaars/png?seed=Oliver&backgroundColor=ffdfbf',
  'https://api.dicebear.com/7.x/avataaars/png?seed=Zoe&backgroundColor=c1f0c1',
];

function SettingRow({
  icon,
  color,
  label,
  right,
  onClick,
}: {
  icon: ReactNode;
  color: string;
  label: string;
  right?: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-[var(--gd-inner)] transition-colors border-t first:border-t-0 border-[var(--gd-line)]"
    >
      <span
        className="w-8 h-8 rounded-lg grid place-items-center shrink-0"
        style={{
          color,
          background: `color-mix(in srgb, ${color} 14%, var(--gd-inner))`,
        }}
      >
        {icon}
      </span>
      <span className="flex-1 text-[15.5px] font-bold">{label}</span>
      {right && <span className="text-[14px] text-[var(--gd-muted)] font-semibold">{right}</span>}
      {onClick && <ChevronRight size={16} className="text-[var(--gd-muted)] shrink-0" />}
    </button>
  );
}

export function ProfileScreen() {
  const navigate = useNavigate();
  const auth = useAuth();
  const toast = useToast();
  const previewRef = useRef<HTMLAudioElement | null>(null);

  const [sheet, setSheet] = useState<null | 'edit' | 'avatar' | 'avatarLib' | 'voice' | 'skills' | 'account'>(null);
  const [editField, setEditField] = useState<null | { title: string; value: string; onSave: (v: string) => void }>(null);
  const [pwOpen, setPwOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  useEffect(() => {
    auth.fetchProfileData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const playPreview = (voiceId: string) => {
    try {
      previewRef.current?.pause();
      const a = new Audio(`/assets/audios/${voiceId.toLowerCase()}.mp3`);
      previewRef.current = a;
      a.play().catch(() => {});
    } catch {
      /* ignore */
    }
  };

  const generatedAvatarUrl = () => {
    const clean = encodeURIComponent(auth.displayName.replace(/\s+/g, '+'));
    return `https://ui-avatars.com/api/?name=${clean}&background=09644f&color=fff&size=256&bold=true`;
  };

  const skills = auth.profile.skills;

  return (
    <>
      <IDCardLanyard
        name={auth.displayName}
        role={auth.profile.profession || 'Candidate'}
        photoUrl={auth.profileImageUrl || undefined}
        brand="QLUE"
        brandTagline="AI Career Studio"
        pillars={['Practice', 'Analyze', 'Grow']}
        location={`${skills.length} Skills`}
        idNumber={(auth.user?.uid?.slice(0, 8) || 'QL000001').toUpperCase()}
        site={auth.email || 'qlue.ai'}
        anchorX="50%"
        anchorY={10}
        zIndex={35}
      />

      <div className="min-h-[560px] flex flex-col justify-end items-center pt-[450px] pb-2">
        <div className="gd-glass-rail relative z-40 rounded-[24px] sm:rounded-full p-1.5 flex flex-wrap items-center justify-center gap-1.5 max-w-full">
          <Button size="sm" variant="secondary" onClick={() => setSheet('edit')} leading={<User size={14} />}>
            Edit ID
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setSheet('voice')} leading={<Mic size={14} />}>
            Voice · {auth.profile.voiceId}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setSheet('account')} leading={<Shield size={14} />}>
            Account
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => setLogoutOpen(true)}
            leading={<LogOut size={14} />}
          >
            Sign out
          </Button>
        </div>
      </div>

      {/* Edit ID Hub */}
      <Modal open={sheet === 'edit'} onClose={() => setSheet(null)} sheet>
        <div className="space-y-4 pr-2">
          <div className="flex items-center gap-3">
            <Avatar src={auth.profileImageUrl} name={auth.displayName} size={52} />
            <div className="min-w-0 flex-1">
              <h3 className="text-[18px] font-extrabold truncate">{auth.displayName}</h3>
              <p className="text-[12px] text-[var(--gd-muted)] truncate">{auth.email}</p>
            </div>
          </div>
          <GlassCard pad="none" className="overflow-hidden">
            <SettingRow
              icon={<Camera size={16} />}
              color="var(--gd-teal)"
              label="Profile photo"
              right="Change"
              onClick={() => setSheet('avatar')}
            />
            <SettingRow
              icon={<User size={16} />}
              color="var(--gd-teal)"
              label="Display name"
              right={auth.displayName}
              onClick={() => {
                setSheet(null);
                setEditField({
                  title: 'Display name',
                  value: auth.displayName,
                  onSave: (v) => auth.updateUserProfile({ name: v }),
                });
              }}
            />
            <SettingRow
              icon={<Briefcase size={16} />}
              color="var(--gd-ochre)"
              label="Profession"
              right={auth.profile.profession || 'Add role'}
              onClick={() => {
                setSheet(null);
                setEditField({
                  title: 'Profession',
                  value: auth.profile.profession,
                  onSave: (v) => auth.updateUserProfile({ profession: v }),
                });
              }}
            />
            <SettingRow
              icon={<Sparkles size={16} />}
              color="var(--gd-coral)"
              label="Skills"
              right={skills.length ? `${skills.length} added` : 'Add skills'}
              onClick={() => setSheet('skills')}
            />
          </GlassCard>
        </div>
      </Modal>

      {/* Account & Support Hub */}
      <Modal open={sheet === 'account'} onClose={() => setSheet(null)} sheet>
        <div className="space-y-3 pr-2">
          <h3 className="text-[18px] font-extrabold">Account & Support</h3>
          <GlassCard pad="none" className="overflow-hidden">
            <SettingRow
              icon={<Mail size={16} />}
              color="var(--gd-teal)"
              label="Email address"
              right={auth.email || '—'}
              onClick={() => toast.info('Email cannot be changed directly.')}
            />
            <SettingRow
              icon={<Lock size={16} />}
              color="var(--gd-ochre)"
              label="Change password"
              onClick={() => {
                setSheet(null);
                setPwOpen(true);
              }}
            />
            <SettingRow
              icon={<HelpCircle size={16} />}
              color="var(--gd-teal)"
              label="Help & support"
              onClick={() => {
                setSheet(null);
                navigate('/profile/help');
              }}
            />
            <SettingRow
              icon={<Trash2 size={16} />}
              color="var(--gd-coral)"
              label="Delete account"
              onClick={() => {
                setSheet(null);
                setDeleteOpen(true);
              }}
            />
            <SettingRow
              icon={<Info size={16} />}
              color="var(--gd-muted)"
              label="Version 2.0.0"
              right="Latest"
            />
          </GlassCard>
        </div>
      </Modal>

      {/* Avatar Picker */}
      <Modal open={sheet === 'avatar'} onClose={() => setSheet(null)} sheet>
        <h3 className="text-[18px] font-extrabold mb-4">Profile identity</h3>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              auth.updateUserProfile({ imageUrl: generatedAvatarUrl() });
              setSheet(null);
              toast.success('Generated avatar applied');
            }}
            className="p-4 rounded-2xl border border-[var(--gd-line)] bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)] flex flex-col items-center gap-2 text-[12.5px] font-bold"
          >
            <Sparkles size={20} style={{ color: 'var(--gd-teal)' }} />
            Generate initials
          </button>
          <button
            type="button"
            onClick={() => setSheet('avatarLib')}
            className="p-4 rounded-2xl border border-[var(--gd-line)] bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)] flex flex-col items-center gap-2 text-[12.5px] font-bold"
          >
            <Camera size={20} style={{ color: 'var(--gd-ochre)' }} />
            Choose preset
          </button>
        </div>
      </Modal>

      <Modal open={sheet === 'avatarLib'} onClose={() => setSheet(null)} sheet>
        <h3 className="text-[18px] font-extrabold mb-4">Choose avatar</h3>
        <div className="grid grid-cols-3 gap-3">
          {AVATAR_LIBRARY.map((url) => (
            <button
              key={url}
              type="button"
              onClick={() => {
                auth.updateUserProfile({ imageUrl: url });
                setSheet(null);
                toast.success('Avatar updated');
              }}
              className="p-2 rounded-2xl border border-[var(--gd-line)] bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)] grid place-items-center"
            >
              <Avatar src={url} size={56} />
            </button>
          ))}
        </div>
      </Modal>

      {/* Voice Sheet */}
      <VoiceSheet
        open={sheet === 'voice'}
        onClose={() => setSheet(null)}
        currentVoice={auth.profile.voiceId}
        currentMode={auth.profile.voiceMode as VoiceMode}
        onSelect={async (voiceId, mode) => {
          if (mode === 'premium' || voiceId === 'Tiffany') {
            toast.info('Premium voices are currently locked. Choose a Cost Saver voice.');
            return;
          }
          try {
            await auth.updateUserProfile({ voiceId, voiceMode: mode });
            toast.success(`Voice updated to ${voiceId}`);
          } catch {
            toast.error('Failed to update voice model');
          }
        }}
        onModeChange={async (mode) => {
          if (mode === 'premium') {
            toast.info('Premium voices are currently locked.');
            return;
          }
          const stillValid = VOICES.some((v) => v.id === auth.profile.voiceId && v.mode === mode);
          try {
            await auth.updateUserProfile({
              voiceMode: mode,
              voiceId: stillValid ? auth.profile.voiceId : 'Ruth',
            });
            toast.success('Cost Saver voices enabled');
          } catch {
            toast.error('Failed to update voice mode');
          }
        }}
        onPreview={playPreview}
      />

      {/* Skills */}
      <SkillsModal
        open={sheet === 'skills'}
        onClose={() => setSheet(null)}
        skills={skills}
        onSave={async (next) => {
          await auth.updateUserProfile({ skills: next });
          toast.success('Skills updated');
        }}
      />

      <EditFieldModal
        field={editField}
        onClose={() => setEditField(null)}
        onSaved={(title) => toast.success(`${title} updated!`)}
      />

      <ChangePasswordModal
        open={pwOpen}
        onClose={() => setPwOpen(false)}
        onChangePassword={auth.changePassword}
        onDone={(msg, ok) => (ok ? toast.success(msg) : toast.error(msg))}
      />

      <DeleteAccountModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        hasPassword={!!auth.user?.providerData.some((p) => p.providerId === 'password')}
        onDelete={auth.deleteAccount}
        onDone={(msg, ok) => {
          if (ok) {
            toast.success(msg);
            navigate('/login', { replace: true });
          } else {
            toast.error(msg);
          }
        }}
      />

      <ConfirmDialog
        open={logoutOpen}
        title="Sign out"
        message="Are you sure you want to sign out?"
        confirmLabel="Sign out"
        destructive
        icon="log-out"
        onCancel={() => setLogoutOpen(false)}
        onConfirm={async () => {
          setLogoutOpen(false);
          await auth.logout();
          navigate('/login');
        }}
      />
    </>
  );
}

function VoiceSheet({
  open,
  onClose,
  currentVoice,
  currentMode,
  onSelect,
  onModeChange,
  onPreview,
}: {
  open: boolean;
  onClose: () => void;
  currentVoice: string;
  currentMode: VoiceMode;
  onSelect: (voiceId: string, mode: VoiceMode) => void;
  onModeChange: (mode: VoiceMode) => void;
  onPreview: (voiceId: string) => void;
}) {
  const visible = VOICES.filter((v) => v.mode === currentMode);
  return (
    <Modal open={open} onClose={onClose} sheet>
      <div className="space-y-4 pr-2">
        <div>
          <h3 className="text-[18px] font-extrabold">Voice model</h3>
          <p className="text-[12px] text-[var(--gd-muted)] mt-1">
            Choose a voice persona for AI interviews.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onModeChange('cost_saver')}
            className={`p-3 rounded-xl border text-left transition-colors ${
              currentMode === 'cost_saver'
                ? 'border-[var(--gd-teal)] bg-[var(--gd-raised)]'
                : 'border-[var(--gd-line)] bg-[var(--gd-inner)]'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[12.5px] font-extrabold">
              <Shield size={14} /> Cost Saver
            </div>
            <div className="text-[11px] text-[var(--gd-muted)] mt-0.5">Neural · Free-tier</div>
          </button>
          <button
            type="button"
            onClick={() => onModeChange('premium')}
            style={{ opacity: 0.65 }}
            className="p-3 rounded-xl border border-[var(--gd-line)] bg-[var(--gd-inner)] text-left"
          >
            <div className="flex items-center gap-1.5 text-[12.5px] font-extrabold">
              <Lock size={14} /> Premium · Locked
            </div>
            <div className="text-[11px] text-[var(--gd-muted)] mt-0.5">Generative · Coming soon</div>
          </button>
        </div>

        <div className="space-y-2 max-h-[42vh] overflow-y-auto">
          {visible.map((v) => {
            const active = currentVoice === v.id;
            return (
              <div
                key={v.id}
                className={`flex items-center gap-3 p-3 rounded-xl border ${
                  active
                    ? 'border-[var(--gd-teal)] bg-[var(--gd-raised)]'
                    : 'border-[var(--gd-line)] bg-[var(--gd-inner)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelect(v.id, v.mode)}
                  className="flex items-center gap-3 flex-1 text-left"
                >
                  <span className="w-8 h-8 rounded-full grid place-items-center bg-[var(--gd-surface)] border border-[var(--gd-line)]">
                    {active ? <Check size={15} style={{ color: 'var(--gd-teal)' }} /> : <User size={15} />}
                  </span>
                  <span>
                    <span className="block text-[13px] font-extrabold">{v.id}</span>
                    <span className="block text-[11px] text-[var(--gd-muted)]">{v.descriptor}</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onPreview(v.id)}
                  aria-label={`Preview ${v.id}`}
                  className="w-9 h-9 rounded-full grid place-items-center bg-[var(--gd-surface)] border border-[var(--gd-line)]"
                >
                  <Play size={15} style={{ color: 'var(--gd-teal)' }} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}

function SkillsModal({
  open,
  onClose,
  skills,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  skills: string[];
  onSave: (next: string[]) => Promise<void>;
}) {
  const [input, setInput] = useState('');
  const [list, setList] = useState<string[]>(skills);
  useEffect(() => {
    if (open) setList(skills);
  }, [open, skills]);

  const add = () => {
    const v = input.trim();
    if (!v || list.includes(v)) return;
    setList([...list, v]);
    setInput('');
  };

  return (
    <Modal open={open} onClose={onClose} sheet>
      <div className="space-y-4 pr-2">
        <h3 className="text-[18px] font-extrabold">Skills</h3>
        <div className="flex gap-2">
          <TextField
            placeholder="e.g. TypeScript, System Design"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), add())}
          />
          <Button variant="secondary" onClick={add} leading={<Plus size={15} />}>
            Add
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {list.map((s) => (
            <span
              key={s}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--gd-inner)] border border-[var(--gd-line)] text-[12px] font-bold"
            >
              {s}
              <button
                type="button"
                onClick={() => setList(list.filter((x) => x !== s))}
                aria-label={`Remove ${s}`}
              >
                <X size={13} />
              </button>
            </span>
          ))}
        </div>
        <Button
          block
          onClick={async () => {
            await onSave(list);
            onClose();
          }}
        >
          Save skills
        </Button>
      </div>
    </Modal>
  );
}

function EditFieldModal({
  field,
  onClose,
  onSaved,
}: {
  field: { title: string; value: string; onSave: (v: string) => void } | null;
  onClose: () => void;
  onSaved: (title: string) => void;
}) {
  const [val, setVal] = useState('');
  useEffect(() => {
    if (field) setVal(field.value);
  }, [field]);

  return (
    <Modal open={!!field} onClose={onClose}>
      {field && (
        <div className="space-y-4 pr-2">
          <h3 className="text-[18px] font-extrabold">Edit {field.title}</h3>
          <TextField value={val} onChange={(e) => setVal(e.target.value)} autoFocus />
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="secondary" block onClick={onClose}>
              Cancel
            </Button>
            <Button
              block
              onClick={() => {
                if (!val.trim()) return;
                field.onSave(val.trim());
                onSaved(field.title);
                onClose();
              }}
            >
              Save
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}

function ChangePasswordModal({
  open,
  onClose,
  onChangePassword,
  onDone,
}: {
  open: boolean;
  onClose: () => void;
  onChangePassword: (current: string, next: string) => Promise<string | null>;
  onDone: (msg: string, ok: boolean) => void;
}) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setCurrent('');
      setNext('');
      setConfirm('');
    }
  }, [open]);

  const submit = async () => {
    if (!current || !next || next !== confirm) {
      onDone('Check your password fields and try again.', false);
      return;
    }
    setBusy(true);
    const err = await onChangePassword(current, next);
    setBusy(false);
    if (err == null) {
      onClose();
      onDone('Password updated successfully.', true);
    } else {
      onDone(err, false);
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <h3 className="text-[18px] font-extrabold mb-4">Change password</h3>
      <div className="space-y-3">
        <TextField label="Current password" reveal value={current} onChange={(e) => setCurrent(e.target.value)} />
        <TextField label="New password" reveal placeholder="Min 8, letters + numbers" value={next} onChange={(e) => setNext(e.target.value)} />
        <TextField label="Confirm new password" reveal value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <Button variant="secondary" block onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button block loading={busy} onClick={submit}>
            Update
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function DeleteAccountModal({
  open,
  onClose,
  hasPassword,
  onDelete,
  onDone,
}: {
  open: boolean;
  onClose: () => void;
  hasPassword: boolean;
  onDelete: (password?: string) => Promise<string | null>;
  onDone: (msg: string, ok: boolean) => void;
}) {
  const [confirmText, setConfirmText] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setConfirmText('');
      setPassword('');
    }
  }, [open]);

  const submit = async () => {
    if (confirmText.trim() !== 'DELETE') {
      onDone('Type DELETE to confirm account deletion.', false);
      return;
    }
    if (hasPassword && !password) {
      onDone('Enter your current password to confirm.', false);
      return;
    }
    setBusy(true);
    const err = await onDelete(hasPassword ? password : undefined);
    setBusy(false);
    if (err == null) {
      onClose();
      onDone('Account scheduled for deletion.', true);
    } else {
      onDone(err, false);
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <h3 className="text-[18px] font-extrabold mb-1.5" style={{ color: 'var(--gd-coral)' }}>
        Delete account
      </h3>
      <p className="text-[12.5px] text-[var(--gd-muted)] mb-4">
        This permanently deletes your account, resumes, and interview history. Type{' '}
        <strong>DELETE</strong> to confirm.
      </p>
      <div className="space-y-3">
        <TextField
          label="Type DELETE"
          placeholder="DELETE"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
        />
        {hasPassword && (
          <TextField
            label="Current password"
            reveal
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        )}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <Button variant="secondary" block onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button variant="danger" block loading={busy} onClick={submit}>
            Delete forever
          </Button>
        </div>
      </div>
    </Modal>
  );
}
