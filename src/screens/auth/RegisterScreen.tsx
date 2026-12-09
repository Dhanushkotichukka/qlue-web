import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, User } from 'lucide-react';
import { useAuth } from '@/state/AuthContext';
import { StudioBackdrop } from '@/components/layout/StudioBackdrop';
import { GlassCard } from '@/components/ui/GlassCard';
import { TextField } from '@/components/ui/TextField';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { Icon } from '@/components/Icon';

const EMAIL_RE = /^[^@]+@[^@]+\.[^@]+$/;

export function RegisterScreen() {
  const { register, signInWithGoogle, error, clearError } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [localError, setLocalError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => () => clearError(), [clearError]);

  const shownError = localError || error || '';

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading || googleLoading) return;
    setLocalError('');
    clearError();
    if (!name.trim() || !email.trim() || !password) {
      setLocalError('Please fill in all fields.');
      return;
    }
    if (!EMAIL_RE.test(email.trim())) {
      setLocalError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setLocalError('Password must be at least 8 characters.');
      return;
    }
    if (!agreed) {
      setLocalError('Please agree to the Terms of Service.');
      return;
    }
    setLoading(true);
    const ok = await register(email.trim(), password, name.trim());
    setLoading(false);
    if (ok) navigate('/verify-email', { replace: true });
  };

  const onGoogle = async () => {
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
          <h1 className="text-[26px] font-extrabold tracking-tight">Create account</h1>
          <p className="text-[13px] text-[var(--gd-muted)] mt-1 mb-5">
            Start practicing interviews with AI
          </p>

          {shownError && (
            <div className="mb-4 px-3.5 py-2.5 rounded-xl text-[12px] font-semibold border border-[var(--gd-coral)] text-[var(--gd-coral)] bg-[var(--gd-inner)]">
              {shownError}
            </div>
          )}

          <form className="flex flex-col gap-3.5" onSubmit={onSubmit}>
            <TextField
              name="name"
              label="Full name"
              autoComplete="name"
              placeholder="Alex Rivera"
              leading={<User size={16} />}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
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
              autoComplete="new-password"
              placeholder="Min 8 chars, upper, lower, number & symbol"
              leading={<Lock size={16} />}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <label className="flex items-start gap-2.5 text-[12px] text-[var(--gd-muted)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 accent-[var(--gd-teal)]"
              />
              <span>
                I agree to the <b>Terms of Service</b> and <b>Privacy Policy</b>.
              </span>
            </label>
            <Button type="submit" size="lg" block loading={loading}>
              Create account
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
          Already have an account?{' '}
          <Link to="/login" className="font-extrabold text-[var(--gd-teal)] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
