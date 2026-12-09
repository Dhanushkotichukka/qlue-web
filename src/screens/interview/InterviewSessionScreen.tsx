import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Mic, MicOff, Send } from 'lucide-react';
import { useInterview } from '@/state/InterviewContext';
import { useAuth } from '@/state/AuthContext';
import { useAppearance } from '@/state/AppearanceContext';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ParticleSphere } from '@/components/ui/ParticleSphere';
import { isSttSupported } from '@/lib/sttService';
import type { VoiceMode } from '@/config/modules';

const LOADING_MESSAGES: Record<string, string[]> = {
  RESUME: ['Analyzing your resume…', 'Scanning key skills and experience…', 'Preparing personalized questions…'],
  WEBSITE: ['Analyzing the study material…', 'Extracting key concepts…', 'Preparing tutor session…'],
  INTRO: ['Analyzing communication style…', 'Preparing introduction assessment…', 'Calibrating evaluation criteria…'],
  HR: ['Analyzing behavioral patterns…', 'Calibrating question difficulty…', 'Preparing situational scenarios…'],
};

const MODULE_ORB_COLOR: Record<string, string> = {
  RESUME: '#75dac0',
  HR: '#ff9177',
  JD: '#f1be58',
  WEBSITE: '#72ecf1',
  INTRO: '#75dac0',
  SELF_INTRO: '#75dac0',
};

export function InterviewSessionScreen() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { state, controller } = useInterview();
  const auth = useAuth();
  const { reduceMotion } = useAppearance();

  const moduleType =
    params.get('moduleType') ??
    (params.get('resumeId') ? 'RESUME' : params.get('websiteUrl') ? 'WEBSITE' : 'HR');
  const resumeId = params.get('resumeId') ?? undefined;
  const websiteUrl = params.get('websiteUrl') ?? undefined;

  const [endOpen, setEndOpen] = useState(false);
  const [ending, setEnding] = useState(false);
  const [msgIndex, setMsgIndex] = useState(0);
  const [manual, setManual] = useState('');
  const [showType, setShowType] = useState(!isSttSupported());
  const navigatedRef = useRef(false);
  const startedRef = useRef(false);
  const activatedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    controller.resetForNewSession();
    controller.setVoice(auth.profile.voiceId, { voiceMode: auth.profile.voiceMode as VoiceMode });
    controller.initSession(moduleType, { resumeId, websiteUrl });
    return () => {
      if (!controller.getSnapshot().isSessionEnded) controller.endSession();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!state.isConnecting) return;
    const id = setInterval(
      () => setMsgIndex((i) => (i + 1) % (LOADING_MESSAGES[moduleType] ?? LOADING_MESSAGES.HR).length),
      3000,
    );
    return () => clearInterval(id);
  }, [state.isConnecting, moduleType]);

  useEffect(() => {
    if (
      state.isConnecting ||
      state.phase === 'speaking' ||
      state.phase === 'listening' ||
      state.phase === 'processing'
    ) {
      activatedRef.current = true;
    }
    if (state.isSessionEnded && activatedRef.current && !navigatedRef.current) {
      navigatedRef.current = true;
      if (moduleType === 'WEBSITE') navigate('/dashboard', { replace: true });
      else navigate(`/feedback/${state.sessionId}`, { replace: true });
    }
  }, [state.isConnecting, state.phase, state.isSessionEnded, state.sessionId, moduleType, navigate]);

  const isTutor = moduleType === 'WEBSITE';
  const phase = state.phase;
  const moduleAccent = MODULE_ORB_COLOR[moduleType.toUpperCase()] ?? '#75dac0';

  const statusText = useMemo(() => {
    if (state.isConnecting) {
      return (LOADING_MESSAGES[moduleType] ?? LOADING_MESSAGES.HR)[msgIndex];
    }
    if (phase === 'speaking') return state.isStreamingText ? 'Qlue is thinking…' : 'Qlue is speaking…';
    if (phase === 'listening') return state.silenceStrikes > 0 ? 'Waiting for your response…' : 'Listening…';
    if (phase === 'processing') return 'Processing…';
    return '';
  }, [state.isConnecting, phase, state.isStreamingText, state.silenceStrikes, msgIndex, moduleType]);

  const aiText = state.isConnecting || state.isStreamingText ? '' : state.finalQuestionText;
  const userText =
    state.isListening && state.partialTranscript
      ? state.partialTranscript
      : state.finalTranscript || '';

  const endSession = async () => {
    if (ending) return;
    setEnding(true);
    await controller.endSession();
  };

  const submitManual = () => {
    const text = manual.trim();
    if (!text) return;
    controller.submitManual(text);
    setManual('');
  };

  return (
    <div
      className="fixed inset-0 flex flex-col text-[#fff6e9] overflow-hidden"
      style={{
        background:
          'radial-gradient(1000px 700px at 50% 42%, rgb(117 218 192 / 10%), transparent 70%), #181311',
      }}
    >
      {/* Top Bar */}
      <header className="relative z-10 flex items-center justify-between px-5 py-4">
        <span className="px-3 py-1.5 rounded-full border border-white/15 bg-white/5 text-[10px] font-extrabold tracking-[0.22em] text-[#75dac0]">
          {isTutor ? 'TUTOR MODE' : 'INTERVIEW MODE'}
        </span>
        <button
          type="button"
          onClick={() => setEndOpen(true)}
          className="px-4 py-1.5 rounded-full border border-[#ff9177]/40 bg-[#ff9177]/15 text-[#ff9177] text-[11px] font-extrabold tracking-[0.14em] hover:bg-[#ff9177]/25 transition-colors"
        >
          END
        </button>
      </header>

      {/* Center Stage */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 gap-5 text-center max-w-[760px] mx-auto w-full">
        {aiText && (
          <div className="px-5 py-3.5 rounded-2xl border border-white/15 bg-white/5 backdrop-blur-md text-[15px] sm:text-[17px] font-semibold leading-relaxed">
            {aiText}
          </div>
        )}

        <ParticleSphere
          moduleColor={moduleAccent}
          isSpeaking={!state.isConnecting && phase === 'speaking'}
          isListening={!state.isConnecting && phase === 'listening'}
          animate={!reduceMotion}
          size={256}
        />

        {userText && (
          <div className="px-4 py-2.5 rounded-xl bg-white/10 text-[13.5px] text-[#e5d5c7] max-w-[560px]">
            “{userText}”
          </div>
        )}

        <div className="text-[12.5px] font-bold tracking-wide text-[#e5d5c7]/80">{statusText}</div>

        {state.silenceStrikes > 0 && (
          <div className="flex items-center gap-2">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={`w-2 h-2 rounded-full transition-colors ${
                  i < state.silenceStrikes ? 'bg-[#ff9177]' : 'bg-white/20'
                }`}
              />
            ))}
          </div>
        )}
      </main>

      {/* Footer Controls */}
      <footer className="relative z-10 flex flex-col items-center gap-3 px-5 pb-7 pt-2">
        {state.errorMessage && (
          <div className="text-[12px] font-semibold text-[#ff9177]">{state.errorMessage}</div>
        )}

        {!state.isConnecting &&
          (showType ? (
            <div className="flex items-center gap-2 w-full max-w-[520px] p-1.5 rounded-full border border-white/20 bg-white/10 backdrop-blur-md">
              <input
                value={manual}
                onChange={(e) => setManual(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') submitManual();
                }}
                placeholder="Type your response…"
                disabled={phase !== 'listening'}
                className="flex-1 bg-transparent border-0 outline-none px-3 text-[13px] text-white placeholder:text-white/50"
              />
              <button
                type="button"
                onClick={submitManual}
                aria-label="Send response"
                className="w-10 h-10 rounded-full grid place-items-center bg-[#75dac0] text-[#181311]"
              >
                <Send size={16} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (phase === 'listening') controller.stopListeningAndSubmit();
              }}
              aria-label={phase === 'listening' ? 'Stop and submit' : 'Microphone'}
              className={`w-16 h-16 rounded-full grid place-items-center border transition-all ${
                phase === 'listening'
                  ? 'bg-[#75dac0] text-[#181311] border-[#75dac0] scale-105 shadow-[0_0_28px_rgba(117,218,192,0.45)]'
                  : 'bg-white/10 text-white/70 border-white/20'
              }`}
            >
              {phase === 'listening' ? <Mic size={26} /> : <MicOff size={26} />}
            </button>
          ))}

        {!state.isConnecting && isSttSupported() && (
          <div className="text-[11.5px] text-[#e5d5c7]/70">
            {showType ? (
              <>
                Prefer voice?{' '}
                <button type="button" onClick={() => setShowType(false)} className="underline font-bold text-[#75dac0]">
                  Use the microphone
                </button>
              </>
            ) : (
              <>
                Mic trouble?{' '}
                <button type="button" onClick={() => setShowType(true)} className="underline font-bold text-[#75dac0]">
                  Type your answer
                </button>
              </>
            )}
          </div>
        )}
      </footer>

      <ConfirmDialog
        open={endOpen}
        title="End session"
        message="Are you sure you want to end this session? Your responses so far will be evaluated."
        confirmLabel="End session"
        destructive
        icon="log-out"
        loading={ending}
        onCancel={() => setEndOpen(false)}
        onConfirm={endSession}
      />
    </div>
  );
}
