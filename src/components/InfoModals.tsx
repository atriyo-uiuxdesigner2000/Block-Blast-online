import React, { useEffect, useState } from 'react';
import { CheckCircle2, Mail, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { AdSlot } from './AdSlot';

export type LegalModalType = 'privacy' | 'terms' | 'about' | 'contact' | null;

interface GameOverModalProps {
  isOpen: boolean;
  score: number;
  secondChanceAvailable: boolean;
  onPlayAgain: () => void;
  onSecondChance: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isOpen,
  score,
  secondChanceAvailable,
  onPlayAgain,
  onSecondChance,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gameover-title"
    >
      <div className="w-[90vw] max-w-xs rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 p-6 shadow-2xl text-center">
        {/* Slot 3: Compact Game Over Modal Banner safely above score summary */}
        <AdSlot
          id="adsense-slot-3-gameover"
          label="gameover-modal-banner"
          className="w-full min-h-[60px] mb-4 items-center justify-center"
        />

        <h2
          id="gameover-title"
          className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50"
        >
          Game Over
        </h2>

        <div className="mt-4 text-4xl font-extrabold tabular-nums tracking-tight text-slate-900 dark:text-slate-50">
          {score.toLocaleString()}
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onPlayAgain}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] px-4 py-2.5 text-sm font-semibold text-white transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4 shrink-0" />
            <span className="whitespace-nowrap">Play Again</span>
          </button>

          {secondChanceAvailable && (
            <button
              type="button"
              onClick={onSecondChance}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-[0.99] px-4 py-2.5 text-sm font-semibold text-white transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 cursor-pointer"
            >
              <Sparkles className="h-4 w-4 shrink-0" />
              <span className="whitespace-nowrap">Second Chance</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

interface LegalModalProps {
  activeModal: LegalModalType;
  onClose: () => void;
}

const TRUST_SECTIONS: Record<
  Exclude<LegalModalType, null | 'contact'>,
  { title: string; paragraphs: string[] }
> = {
  privacy: {
    title: 'Privacy Policy',
    paragraphs: [
      'PureBlocks is built to run 100% locally in your web browser. Zero personal files, photos, account profiles, or gameplay telemetry are uploaded to any external server.',
      'Your active board layouts, mode-specific high scores, Daily Challenge streaks, and sound or theme preferences are stored strictly on your device using browser localStorage. You can clear this data at any time through your browser site-storage settings.',
      'Advertising & Cookie Disclosure: Once Google AdSense is enabled on our approved domain, third-party vendors, including Google, may use cookies to serve ads based on your prior visits to this website or other websites. You may opt out of personalized advertising at any time by visiting Google Ads Settings (adssettings.google.com).',
    ],
  },
  terms: {
    title: 'Terms of Use',
    paragraphs: [
      'PureBlocks is provided free of charge for personal, non-commercial entertainment across supported desktop and mobile web browsers. By accessing or playing PureBlocks, you agree to use the service fairly and not attempt to disrupt, scrape, or reverse-engineer site delivery.',
      'All game software, original visual layouts, and procedural audio synthesis are provided on an "as is" basis without warranties of uninterrupted availability. Because high scores and active sessions are stored locally in browser localStorage, clearing browser data or switching devices will reset local progress.',
    ],
  },
  about: {
    title: 'About PureBlocks',
    paragraphs: [
      'PureBlocks was created with a simple mission: to build fast, lightweight, clutter-free browser games that respect your focus and battery life. Too many modern puzzle sites bury simple mechanics under slow trackers, flashing banners, and forced interruptions.',
      'Every piece of PureBlocks—from its fair board-aware shape dealing and thumb-friendly mobile drag offset to its synthesized Web Audio marimba chimes—is engineered to feel calm, responsive, and dependable whether you are playing online or offline.',
    ],
  },
};

export const LegalModal: React.FC<LegalModalProps> = ({ activeModal, onClose }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!activeModal) return;
    setSubmitted(false);
    setFormError(null);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeModal, onClose]);

  if (!activeModal) return null;

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@') || !trimmedMessage) {
      setFormError('Please enter a valid email address and message.');
      return;
    }
    setFormError(null);
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
    >
      <div
        className="w-[92vw] max-w-lg max-h-[82dvh] overflow-y-auto rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 p-6 shadow-2xl text-left"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-100 dark:border-slate-700/70">
          <h2
            id="legal-modal-title"
            className="text-lg font-bold text-slate-900 dark:text-slate-50"
          >
            {activeModal === 'contact' ? 'Contact & Feedback' : TRUST_SECTIONS[activeModal].title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {activeModal === 'contact' ? (
          <div className="mt-4 space-y-4">
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Questions, bug reports, or partnership inquiries? Email us directly at{' '}
              <a
                href="mailto:hello@pureblocks.app"
                className="font-semibold text-teal-600 dark:text-teal-400 hover:underline inline-flex items-center gap-1"
              >
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                hello@pureblocks.app
              </a>{' '}
              or send a quick note below.
            </p>

            {submitted ? (
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 flex items-start gap-3 text-sm text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold">Message Prepared</div>
                  <p className="mt-1 text-xs leading-relaxed opacity-90">
                    Thank you for your feedback. Since PureBlocks operates without backend servers, you can also reach us anytime at hello@pureblocks.app.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-3" noValidate>
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Name (Optional)
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={3}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share feedback or report an issue..."
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                {formError && (
                  <p className="text-xs font-medium text-rose-500 dark:text-rose-400">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Send Feedback</span>
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="mt-4 space-y-3.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {TRUST_SECTIONS[activeModal].paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
