import { useState } from 'react';
import { ChevronDown, Send } from 'lucide-react';
import { StudioBackdrop } from '@/components/layout/StudioBackdrop';
import { TopBar } from '@/components/layout/TopBar';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { TextField, TextArea } from '@/components/ui/TextField';
import { useToast } from '@/components/ui/Toast';

const FAQS = [
  {
    q: 'How do AI interviews work?',
    a: 'Select a module (Resume, HR, Job Match, Website Tutor, or Self-Intro) and speak naturally. Qlue listens via your microphone and responds with voice and real-time coaching.',
  },
  {
    q: 'Why can’t I select Premium voices?',
    a: 'Premium generative voices are currently locked server-side while Cost Saver neural voices remain available across all platforms.',
  },
  {
    q: 'How are my scores calculated?',
    a: 'After your session ends, Qlue evaluates your transcript across role-specific dimensions like clarity, technical depth, structure, and relevance.',
  },
  {
    q: 'Does my progress sync with the mobile app?',
    a: 'Yes! Your sessions, history, radar stats, resumes, and profile are shared in real time across web and mobile.',
  },
];

export function HelpSupportScreen() {
  const toast = useToast();
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const send = async () => {
    if (!subject.trim() || !message.trim()) {
      toast.error('Please fill in both subject and message.');
      return;
    }
    setSending(true);
    await new Promise((r) => setTimeout(r, 800));
    setSending(false);
    setSubject('');
    setMessage('');
    toast.success('Thanks! Your message has been recorded.');
  };

  return (
    <div className="relative min-h-[100svh] text-[var(--gd-ink)] py-4 md:py-6 px-3 md:px-6">
      <StudioBackdrop />
      <div className="max-w-[740px] mx-auto">
        <TopBar title="Help & Support" showBack />

        <main className="gd-glass-stage rounded-[28px] p-5 sm:p-7 space-y-5">
          <GlassCard pad="lg" className="space-y-3">
            <h2 className="text-[17px] font-extrabold">Frequently asked questions</h2>
            <div className="divide-y divide-[var(--gd-line)]">
              {FAQS.map((f, i) => {
                const open = openIdx === i;
                return (
                  <div key={i} className="py-3">
                    <button
                      type="button"
                      onClick={() => setOpenIdx(open ? null : i)}
                      className="w-full flex items-center justify-between gap-3 text-left font-bold text-[13.5px]"
                    >
                      <span>{f.q}</span>
                      <ChevronDown
                        size={16}
                        className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {open && (
                      <p className="mt-2 text-[12.5px] text-[var(--gd-muted)] leading-relaxed">
                        {f.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </GlassCard>

          <GlassCard pad="lg" className="space-y-3.5">
            <h2 className="text-[17px] font-extrabold">Contact us</h2>
            <TextField
              label="Subject"
              placeholder="How can we help?"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
            <TextArea
              label="Message"
              placeholder="Describe your issue or feedback…"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
            />
            <Button loading={sending} onClick={send} leading={<Send size={14} />}>
              Send message
            </Button>
          </GlassCard>
        </main>
      </div>
    </div>
  );
}
