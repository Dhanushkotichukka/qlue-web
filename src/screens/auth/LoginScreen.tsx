import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail } from 'lucide-react';
import { useAuth } from '@/state/AuthContext';
import { StudioBackdrop } from '@/components/layout/StudioBackdrop';
import { GlassCard } from '@/components/ui/GlassCard';
import { Modal } from '@/components/ui/Modal';
import { TextField } from '@/components/ui/TextField';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { Icon } from '@/components/Icon';

export function LoginScreen() {
  const { login, signInWithGoogle, sendPasswordReset, error, clearError, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetBusy, setResetBusy] = useState(false);
  const [resetMsg, setResetMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => () => clearError(), [clearError]);

  const shownError = localError || error || '';
  const isUnverified = shownError === 'EMAIL_NOT_VERIFIED';

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading || googleLoading) return;
    setLocalError('');
    clearError();
    if (!email.trim() || !password) {
      setLocalError('Please fill in all fields.');
      return;
    }
    setLoading(true);
    await login(email.trim(), password);
    setLoading(false);
    if (user && !user.emailVerified) return;
    navigate('/dashboard');
  };

  const onGoogle = async () => {
    if (loading || googleLoading) return;
    setLocalError('');
    clearError();
    setGoogleLoading(true);
    await signInWithGoogle();
    setGoogleLoading(false);
  };

  return (
    <div className="relative min-h-[100svh] flex flex-col items-center justify-center p-5 text-[var(--gd-ink)]">
      <StudioBackdrop />

      <div className="w-full max-w-[440px] flex flex-col gap-5">
        <div className="flex flex-col items-center text-center gap-2">
          <span className="gd-orb-pill w-10 h-10 rounded-full mb-1" aria-hidden="true" />
          <div className="text-[20px] font-black tracking-[0.22em]">QLUE</div>
          <div className="text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--gd-muted)]">
            AI Career Intelligence
          </div>
        </div>

        <GlassCard pad="lg" className="gd-glass-stage rounded-[28px]">
          <h1 className="text-[26px] font-extrabold tracking-tight">Welcome back</h1>
          <p className="text-[13px] text-[var(--gd-muted)] mt-1 mb-5">
            Sign in to continue your journey
          </p>

          {shownError && (
            <div
              className={`mb-4 px-3.5 py-2.5 rounded-xl text-[12px] font-semibold border ${
                isUnverified
                  ? 'bg-[color-mix(in_srgb,var(--gd-ochre)_14%,var(--gd-inner))] border-[var(--gd-ochre)] text-[var(--gd-ochre)]'
                  : 'bg-[color-mix(in_srgb,var(--gd-coral)_14%,var(--gd-inner))] border-[var(--gd-coral)] text-[var(--gd-coral)]'
              }`}
            >
              {isUnverified
                ? 'Please verify your email address before logging in.'
                : shownError}
            </div>
          )}

          <form className="flex flex-col gap-3.5" onSubmit={onSubmit}>
            <TextField
              name="email"
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              leading={<Mail size={16} />}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <TextField
              name="password"
              label="Password"
              reveal
              autoComplete="current-password"
              placeholder="••••••••"
              leading={<Lock size={16} />}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <div className="flex justify-end">
              <button
                type="button"
                className="text-[12px] font-bold text-[var(--gd-teal)] hover:underline"
                onClick={() => {
                  setResetEmail(email.trim());
                  setResetMsg(null);
                  setResetOpen(true);
                }}
              >
                Forgot password?
              </button>
            </div>
            <Button type="submit" size="lg" block loading={loading}>
              Sign in
            </Button>
          </form>

          <div className="flex items-center gap-3 my-4 text-[11px] font-bold text-[var(--gd-muted)]">
            <span className="flex-1 h-px bg-[var(--gd-line)]" />
            OR
            <span className="flex-1 h-px bg-[var(--gd-line)]" />
          </div>

          <button
            type="button"
            onClick={onGoogle}
            disabled={googleLoading}
            className="w-full min-h-[44px] rounded-full border border-[var(--gd-rim)] bg-[var(--gd-raised)] hover:bg-[var(--gd-surface)] flex items-center justify-center gap-2.5 text-[13px] font-bold transition-colors"
          >
            {googleLoading ? <Spinner size={18} /> : <Icon name="google" size={18} />}
            Continue with Google
          </button>
        </GlassCard>

        <p className="text-center text-[12.5px] font-semibold text-[var(--gd-ink)]">
          Don’t have an account?{' '}
          <Link to="/register" className="font-extrabold text-[var(--gd-teal)] hover:underline">
            Sign up
          </Link>
        </p>
      </div>

      <Modal open={resetOpen} onClose={() => setResetOpen(false)} sheet>
        <div className="flex flex-col gap-4 pr-2">
          <div>
            <h3 className="text-[19px] font-extrabold tracking-tight">Reset password</h3>
            <p className="text-[12.5px] text-[var(--gd-muted)] mt-1">
              Enter your account email and we’ll send a reset link.
            </p>
          </div>
          {resetMsg && (
            <div
              className={`px-3.5 py-2.5 rounded-xl text-[12px] font-semibold border ${
                resetMsg.kind === 'ok'
                  ? 'border-[var(--gd-teal)] text-[var(--gd-teal)] bg-[var(--gd-inner)]'
                  : 'border-[var(--gd-coral)] text-[var(--gd-coral)] bg-[var(--gd-inner)]'
              }`}
            >
              {resetMsg.text}
            </div>
          )}
          <TextField
            name="resetEmail"
            label="Email address"
            type="email"
            placeholder="name@example.com"
            leading={<Mail size={16} />}
            value={resetEmail}
            onChange={(e) => setResetEmail(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="secondary" block onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
            <Button
              block
              loading={resetBusy}
              onClick={async () => {
                if (!resetEmail.trim()) {
                  setResetMsg({ kind: 'err', text: 'Please enter your email address.' });
                  return;
                }
                setResetBusy(true);
                const err = await sendPasswordReset(resetEmail.trim());
                setResetBusy(false);
                if (err) {
                  setResetMsg({ kind: 'err', text: err });
                } else {
                  setResetMsg({
                    kind: 'ok',
                    text: 'If an account exists for that email, a reset link has been sent.',
                  });
                }
              }}
            >
              Send link
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
