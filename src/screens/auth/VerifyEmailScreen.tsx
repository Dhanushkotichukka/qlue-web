import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '@/state/AuthContext';
import { StudioBackdrop } from '@/components/layout/StudioBackdrop';
import { GlassCard } from '@/components/ui/GlassCard';
import { TextField } from '@/components/ui/TextField';
import { Button } from '@/components/ui/Button';

export function VerifyEmailScreen() {
  const {
    email,
    requiresEmailVerification,
    sendEmailOtp,
    verifyEmailOtp,
    logout,
  } = useAuth();
  const navigate = useNavigate();

  const [challengeId, setChallengeId] = useState('');
  const [code, setCode] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const sentInitialRef = useRef(false);

  const requestOtp = async () => {
    if (sending) return;
    setSending(true);
    setError('');
    try {
      const res = await sendEmailOtp();
      if (res.verified) {
        navigate('/dashboard', { replace: true });
        return;
      }
      if (res.challengeId) setChallengeId(res.challengeId);
      setCooldown(res.resendAfterSeconds ?? 60);
      setInfo(`We sent a 6-digit verification code to ${email || 'your email'}.`);
    } catch (e: unknown) {
      if (axios.isAxiosError(e)) {
        setError(e.response?.data?.message ?? e.response?.data?.error ?? 'Could not send verification code.');
      } else {
        setError('Could not send verification code.');
      }
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    if (!requiresEmailVerification) {
      navigate('/dashboard', { replace: true });
      return;
    }
    if (sentInitialRef.current) return;
    sentInitialRef.current = true;
    requestOtp();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requiresEmailVerification]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const onVerify = async (e: FormEvent) => {
    e.preventDefault();
    if (verifying) return;
    const trimmed = code.replace(/\D/g, '');
    if (trimmed.length !== 6) {
      setError('Enter the 6-digit code from your email.');
      return;
    }
    if (!challengeId) {
      setError('Request a verification code first.');
      return;
    }
    setVerifying(true);
    setError('');
    try {
      await verifyEmailOtp(challengeId, trimmed);
      navigate('/dashboard', { replace: true });
    } catch (e: unknown) {
      if (axios.isAxiosError(e)) {
        setError(e.response?.data?.message ?? e.response?.data?.error ?? 'Invalid or expired code.');
      } else {
        setError('Verification failed. Please try again.');
      }
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="relative min-h-[100svh] flex flex-col items-center justify-center p-5 text-[var(--gd-ink)]">
      <StudioBackdrop />

      <div className="w-full max-w-[440px] flex flex-col gap-5">
        <div className="flex flex-col items-center text-center gap-2">
          <span className="gd-orb-pill w-10 h-10 rounded-full mb-1" aria-hidden="true" />
          <div className="text-[20px] font-black tracking-[0.22em]">QLUE</div>
          <div className="text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--gd-muted)]">
            Verify your email
          </div>
        </div>

        <GlassCard pad="lg" className="gd-glass-stage rounded-[28px]">
          <h1 className="text-[24px] font-extrabold tracking-tight">Enter verification code</h1>
          <p className="text-[13px] text-[var(--gd-muted)] mt-1 mb-5">
            {info || `Enter the 6-digit code sent to ${email || 'your email'}.`}
          </p>

          {error && (
            <div className="mb-4 px-3.5 py-2.5 rounded-xl text-[12px] font-semibold border border-[var(--gd-coral)] text-[var(--gd-coral)] bg-[var(--gd-inner)]">
              {error}
            </div>
          )}

          <form className="flex flex-col gap-4" onSubmit={onVerify}>
            <TextField
              name="otp"
              label="6-digit code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="123456"
              leading={<ShieldCheck size={16} />}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            />
            <Button type="submit" size="lg" block loading={verifying}>
              Verify email
            </Button>
          </form>

          <div className="flex items-center justify-between mt-4 text-[12px] font-bold">
            <button
              type="button"
              disabled={sending || cooldown > 0}
              onClick={requestOtp}
              className="text-[var(--gd-teal)] hover:underline disabled:opacity-50"
            >
              {sending ? 'Sending…' : cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
            </button>
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/login', { replace: true });
              }}
              className="text-[var(--gd-muted)] hover:text-[var(--gd-ink)]"
            >
              Use another account
            </button>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
