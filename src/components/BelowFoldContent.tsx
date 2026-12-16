import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AdSlot } from './AdSlot';
import { LegalModalType } from './InfoModals';

interface BelowFoldContentProps {
  onOpenModal: (modal: Exclude<LegalModalType, null>) => void;
}

const STRATEGY_TIPS = [
  {
    title: 'Keep the Center Open',
    body: 'Anchor irregular shapes such as L-pieces, T-pieces, and Z-blocks along the edges and corners first. Leaving the central lanes unobstructed gives you flexible intersections to clear rows and columns together.',
  },
  {
    title: 'Save Space for 3×3 Blocks',
    body: 'Always reserve at least one open 3×3 pocket or a clear 5-cell lane somewhere on the grid. Large 3×3 squares and 1×5 bars are the most common run-enders when a board gets fragmented.',
  },
  {
    title: 'Chain Consecutive Clears',
    body: 'Instead of clearing lines one at a time, set up two nearly complete rows or columns and finish them across back-to-back moves. Maintaining your combo streak multiplies line-clear points dramatically.',
  },
  {
    title: 'Use 10×10 Mode for Longer Runs',
    body: 'Switch to 10×10 Extended mode when you want a more forgiving spatial canvas. With 100 total cells instead of 64, you have room to stage triple-line Blast clears and recover from tricky deals.',
  },
];

const FAQS = [
  {
    q: 'Is PureBlocks completely free to play?',
    a: 'Yes. PureBlocks is 100% free to play in your browser with no accounts, no paywalls, and no downloads required.',
  },
  {
    q: 'Does PureBlocks work offline?',
    a: 'Yes. Once loaded, all game logic, animations, and procedural Web Audio sound effects run locally inside your browser with zero external API calls.',
  },
  {
    q: 'How does automatic localStorage saving work?',
    a: 'After every placement, your active board layout, remaining tray pieces, current score, combo streak, and mode-specific best scores are saved automatically in your browser’s localStorage so refreshing never erases an ongoing run.',
  },
  {
    q: 'How do mobile touch controls avoid thumb overlap?',
    a: 'When you drag a block on a touch screen, PureBlocks elevates the piece 55 pixels above your fingertip and highlights a translucent ghost preview directly on the target grid cells so your thumb never blocks your view.',
  },
  {
    q: 'How does the Daily Challenge work?',
    a: 'Every day (YYYY-MM-DD), Daily Challenge uses a deterministic seeded random number generator so every player receives the exact same sequence of blocks. Reach 1,200 points to earn today’s completion badge and extend your Daily Streak.',
  },
  {
    q: 'Which browsers and devices are supported?',
    a: 'PureBlocks works smoothly across modern desktop and mobile web browsers, including Google Chrome, Apple Safari on iOS and macOS, Mozilla Firefox, and Microsoft Edge.',
  },
];

export const BelowFoldContent: React.FC<BelowFoldContentProps> = ({ onOpenModal }) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <div className="w-full border-t border-slate-200/70 dark:border-slate-800/80 mt-12">
      {/* Slot 1: Below-the-Fold Horizontal Banner (>=48px buffer below piece tray) */}
      <div className="pt-4 flex justify-center">
        <AdSlot
          id="adsense-slot-1-below-fold"
          label="below-fold-horizontal-banner"
          className="w-full max-w-[728px] mx-auto min-h-[90px] items-center justify-center"
        />
      </div>

      <article className="max-w-3xl mx-auto px-4 py-16 text-slate-700 dark:text-slate-300 space-y-14">
        {/* Editorial H1 & Overview */}
        <section aria-labelledby="editorial-heading">
          <h1
            id="editorial-heading"
            className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50"
          >
            PureBlocks — Free 8×8 &amp; 10×10 Block Puzzle Game
          </h1>
          <div className="mt-4 space-y-4 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
            <p>
              PureBlocks is a fast, distraction-free block puzzle built for calm focus and tactile precision. Inspired by classic polyomino grid puzzles, it challenges you to fit three shapes at a time onto an open board without timers, forced ads between moves, or visual clutter.
            </p>
            <p>
              Everything runs natively in your browser with zero external server dependencies—meaning instant loading, synthesized Web Audio feedback, smooth 60fps pointer dragging, and reliable offline progress saving via localStorage.
            </p>
          </div>
        </section>

        {/* How to Play & Scoring Rules */}
        <section aria-labelledby="how-to-play-heading">
          <h2
            id="how-to-play-heading"
            className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
          >
            How to Play &amp; Scoring Rules
          </h2>
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/70 p-5">
              <h3 className="text-sm font-bold text-teal-600 dark:text-teal-400">
                1. Block Placement
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Drag any of the three polyomino shapes from the open dock onto empty cells on the grid. Blocks cannot be rotated, and the tray only refills after all three pieces have been placed. You earn 1 point per square placed.
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/70 p-5">
              <h3 className="text-sm font-bold text-teal-600 dark:text-teal-400">
                2. Simultaneous Row &amp; Column Clears
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Complete any full horizontal row or vertical column to clear those blocks from the board. Clearing two or more lines in a single drop triggers a multi-line Blast bonus that scales quadratically with the number of lines cleared.
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/70 p-5">
              <h3 className="text-sm font-bold text-teal-600 dark:text-teal-400">
                3. Combo Multipliers &amp; Streak Bonuses
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Clearing lines on consecutive moves builds your Combo multiplier (×2, ×3, and beyond), adding escalating bonus points per line cleared. You have a three-turn grace window between clears to keep your streak alive.
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/70 p-5">
              <h3 className="text-sm font-bold text-teal-600 dark:text-teal-400">
                4. Undo &amp; Second Chance
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Made a misdrop? Use your one-time Undo button in the top bar to revert your last placement. If the board fills up completely, you can activate a one-time Second Chance to clear the center 3×3 region and continue your run.
              </p>
            </div>
          </div>
        </section>

        {/* Game Modes Explained */}
        <section aria-labelledby="modes-heading">
          <h2
            id="modes-heading"
            className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
          >
            Game Modes Explained
          </h2>
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/70 p-5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-50">
                8×8 Classic
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                The signature 64-cell puzzle grid with smart board-aware dealing for balanced, endless high-score runs.
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/70 p-5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-50">
                10×10 Extended
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                A spacious 100-cell board built for longer strategic sessions, larger shape staging, and multi-line combos.
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/70 p-5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-50">
                Daily Challenge
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                A date-seeded 8×8 challenge where every player receives the exact same daily pieces. Hit 1,200 points to earn your daily badge and build a streak.
              </p>
            </div>
          </div>
        </section>

        {/* Pro Strategy Tips (4 Actionable Cards) */}
        <section aria-labelledby="strategy-heading">
          <h2
            id="strategy-heading"
            className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
          >
            Pro Strategy Tips
          </h2>
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {STRATEGY_TIPS.map((tip) => (
              <div
                key={tip.title}
                className="rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/70 p-5"
              >
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-50">
                  {tip.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {tip.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Slot 2: In-Content Display Unit (directly between Strategy Tips and FAQ) */}
        <div className="flex justify-center">
          <AdSlot
            id="adsense-slot-2-in-content"
            label="in-content-display-unit"
            className="w-full max-w-[336px] mx-auto min-h-[250px] items-center justify-center"
          />
        </div>

        {/* FAQ Accordion (6 Questions) */}
        <section aria-labelledby="faq-heading">
          <h2
            id="faq-heading"
            className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
          >
            Frequently Asked Questions
          </h2>
          <div className="mt-5 divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
            {FAQS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded-md"
                  >
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </article>

      {/* Minimal 1-Line Semantic Footer */}
      <footer className="w-full py-6 px-4 border-t border-slate-200/70 dark:border-slate-800/80 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
        <nav aria-label="Footer navigation" className="flex items-center gap-2.5 whitespace-nowrap">
          <button
            type="button"
            onClick={() => onOpenModal('privacy')}
            className="hover:text-slate-800 dark:hover:text-slate-200 hover:underline transition-colors cursor-pointer"
          >
            Privacy
          </button>
          <span aria-hidden="true">•</span>
          <button
            type="button"
            onClick={() => onOpenModal('terms')}
            className="hover:text-slate-800 dark:hover:text-slate-200 hover:underline transition-colors cursor-pointer"
          >
            Terms
          </button>
          <span aria-hidden="true">•</span>
          <button
            type="button"
            onClick={() => onOpenModal('about')}
            className="hover:text-slate-800 dark:hover:text-slate-200 hover:underline transition-colors cursor-pointer"
          >
            About
          </button>
          <span aria-hidden="true">•</span>
          <button
            type="button"
            onClick={() => onOpenModal('contact')}
            className="hover:text-slate-800 dark:hover:text-slate-200 hover:underline transition-colors cursor-pointer"
          >
            Contact
          </button>
        </nav>
      </footer>
    </div>
  );
};
