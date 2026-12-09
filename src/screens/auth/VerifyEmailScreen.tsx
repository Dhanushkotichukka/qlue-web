import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '@/state/AuthContext';
import { Ambient } from '@/components/layout/Ambient';
import { GlassCard } from '@/components/ui/GlassCard';
import { TextField } from '@/components/ui/TextField';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/Icon';
import './auth.css';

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
    <>
      <Ambient />
      <div className="auth">
        <div className="auth__brand">
          <div className="auth__logo">Qlue</div>
          <div className="auth__rule" />
          <div className="auth__tagline">Verify your email</div>
        </div>

        <GlassCard pad="lg" className="auth__card">
          <h1 className="auth__heading">Enter verification code</h1>
          <p className="auth__sub">
            {info || `Enter the 6-digit code sent to ${email || 'your email'}.`}
          </p>

          {error && <div className="auth__banner auth__banner--error">{error}</div>}

          <form className="stack gap-4" onSubmit={onVerify}>
            <TextField
              name="otp"
              label="6-digit code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="123456"
              leading={<Icon name="shield" size={20} />}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            />
            <Button type="submit" size="lg" block loading={verifying}>
              Verify email
            </Button>
          </form>

          <div className="row gap-3" style={{ marginTop: 'var(--sp-4)', justifyContent: 'space-between' }}>
            <button
              type="button"
              className="auth__forgot"
              disabled={sending || cooldown > 0}
              onClick={requestOtp}
            >
              {sending ? 'Sending…' : cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
            </button>
            <button
              type="button"
              className="auth__forgot"
              onClick={async () => {
                await logout();
                navigate('/login', { replace: true });
              }}
            >
              Use another account
            </button>
          </div>
        </GlassCard>
      </div>
    </>
  );
}
