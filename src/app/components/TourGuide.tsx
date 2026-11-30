import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icons } from './Icons';

export interface TourStep {
  /** CSS selectors tried in order; the first visible element gets the spotlight. */
  targets?: string[];
  title: string;
  body: string;
  icon: keyof typeof Icons;
  /** Runs when the step becomes active, e.g. to switch a tab into view. */
  onEnter?: () => void;
}

interface TourGuideProps {
  isOpen: boolean;
  steps: TourStep[];
  /** completed is true when the user reached the end instead of skipping. */
  onClose: (completed: boolean) => void;
}

interface Spotlight {
  top: number;
  left: number;
  width: number;
  height: number;
}

const PADDING = 10;
const CARD_WIDTH = 340;
const CARD_ESTIMATED_HEIGHT = 210;
const GAP = 14;

function findTarget(step: TourStep | undefined): HTMLElement | null {
  if (!step?.targets) return null;
  for (const selector of step.targets) {
    const el = document.querySelector<HTMLElement>(selector);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    // skip elements that are hidden at this breakpoint
    if (rect.width > 0 && rect.height > 0) return el;
  }
  return null;
}

/**
 * Guided product tour: dims the page, spotlights a real element, and explains
 * it in a tooltip. Steps whose target is missing (for example the sidebar on
 * mobile) fall back to a centred card.
 */
export function TourGuide({ isOpen, steps, onClose }: TourGuideProps) {
  const [index, setIndex] = useState(0);
  const [spot, setSpot] = useState<Spotlight | null>(null);

  const step = steps[index];
  const isLast = index === steps.length - 1;

  const measure = useCallback(() => {
    const el = findTarget(steps[index]);
    if (!el) {
      setSpot(null);
      return;
    }
    const rect = el.getBoundingClientRect();
    setSpot({
      top: rect.top - PADDING,
      left: rect.left - PADDING,
      width: rect.width + PADDING * 2,
      height: rect.height + PADDING * 2,
    });
  }, [index, steps]);

  const cardRef = useRef<HTMLDivElement>(null);
  const nextButtonRef = useRef<HTMLButtonElement>(null);

  // Restart from the first step every time the tour is opened
  useEffect(() => {
    if (isOpen) setIndex(0);
  }, [isOpen]);

  // Move focus into the dialog while it's open and give it back afterwards
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(() => nextButtonRef.current?.focus(), 50);
    return () => {
      window.clearTimeout(timer);
      // A tap on iOS doesn't focus the button that opened the tour, so fall
      // back to the Tutorial button rather than leaving focus on <body>
      const target =
        previous && previous !== document.body && previous.isConnected
          ? previous
          : document.querySelector<HTMLElement>('[data-tour-trigger]');
      window.requestAnimationFrame(() => target?.focus({ preventScroll: true }));
    };
  }, [isOpen]);

  // Bring the target into view, then keep the spotlight glued to it
  useEffect(() => {
    if (!isOpen) return;

    steps[index]?.onEnter?.();
    findTarget(steps[index])?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    measure();

    // smooth scrolling and layout settle over a few frames
    const timers = [60, 200, 420].map((ms) => window.setTimeout(measure, ms));
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      timers.forEach(window.clearTimeout);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [isOpen, index, measure, steps]);

  const goNext = useCallback(() => {
    if (isLast) {
      onClose(true);
      return;
    }
    setIndex((i) => i + 1);
  }, [isLast, onClose]);

  const goBack = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose(false);
      if (event.key === 'ArrowRight') goNext();
      if (event.key === 'ArrowLeft') goBack();
      // Keep Tab inside the tour card
      if (event.key === 'Tab' && cardRef.current) {
        const focusable = cardRef.current.querySelectorAll<HTMLElement>('button');
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!cardRef.current.contains(document.activeElement)) {
          event.preventDefault();
          first.focus();
        } else if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, goNext, goBack, onClose]);

  if (!isOpen || !step) return null;

  const viewportW = window.innerWidth;
  const viewportH = window.innerHeight;
  const cardWidth = Math.min(CARD_WIDTH, viewportW - 32);

  // Place the card under the spotlight, or above it when there is no room
  let cardStyle: React.CSSProperties;
  if (spot) {
    const below = spot.top + spot.height + GAP;
    const fitsBelow = below + CARD_ESTIMATED_HEIGHT < viewportH;
    const top = fitsBelow ? below : Math.max(16, spot.top - CARD_ESTIMATED_HEIGHT - GAP);
    const left = Math.min(
      Math.max(16, spot.left + spot.width / 2 - cardWidth / 2),
      viewportW - cardWidth - 16
    );
    cardStyle = { top, left, width: cardWidth };
  } else {
    cardStyle = {
      top: Math.max(16, viewportH / 2 - CARD_ESTIMATED_HEIGHT / 2),
      left: Math.max(16, viewportW / 2 - cardWidth / 2),
      width: cardWidth,
    };
  }

  const StepIcon = Icons[step.icon];

  return createPortal(
    <div className="fixed inset-0 z-[2000]" role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-body">
      {/* Blocks interaction with the page underneath */}
      <div className="absolute inset-0" />

      {spot ? (
        <div
          className="absolute rounded-2xl ring-2 ring-white/70 pointer-events-none transition-all duration-300 ease-out"
          style={{
            top: spot.top,
            left: spot.left,
            width: spot.width,
            height: spot.height,
            boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.68)',
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-slate-900/68" />
      )}

      <div
        ref={cardRef}
        style={cardStyle}
        className="absolute rounded-2xl bg-white shadow-2xl border border-white/60 p-5 animate-in fade-in zoom-in-95 duration-200"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0061FF] flex items-center justify-center shrink-0">
            <StepIcon size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <h3 id="tour-title" aria-live="polite" className="text-base font-bold text-slate-800">{step.title}</h3>
            <p id="tour-body" className="text-sm text-slate-500 leading-relaxed mt-1">{step.body}</p>
          </div>
          <button
            onClick={() => onClose(false)}
            aria-label="Skip tour"
            className="p-2.5 -mt-2 -mr-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors shrink-0"
          >
            <Icons.X size={16} />
          </button>
        </div>

        {/* Progress dots */}
        <div className="flex items-center gap-1.5 mt-5">
          {steps.map((s, i) => (
            <span
              key={s.title}
              aria-hidden="true"
              className={`h-1.5 rounded-full transition-all ${
                i === index ? 'w-5 bg-[#0061FF]' : 'w-1.5 bg-slate-200'
              }`}
            />
          ))}
          <span className="ml-auto text-xs font-bold text-slate-500">
            <span className="sr-only">Step </span>
            {index + 1} / {steps.length}
          </span>
        </div>

        <div className="flex items-center gap-2 mt-4">
          <button
            onClick={() => onClose(false)}
            className="py-2 text-sm font-bold text-slate-500 hover:text-slate-700 transition-colors mr-auto"
          >
            Skip
          </button>
          {index > 0 && (
            <button
              onClick={goBack}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-50 transition-colors"
            >
              Back
            </button>
          )}
          <button
            ref={nextButtonRef}
            onClick={goNext}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0061FF] text-white text-sm font-bold shadow-lg shadow-[#0061FF]/15 hover:bg-[#0052d6] transition-colors"
          >
            {isLast ? 'Finish' : 'Next'}
            {!isLast && <Icons.ArrowRight size={15} />}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

type LauncherMode = 'in-person' | 'online' | 'upload';

interface HomeTourOptions {
  /** Switches the meeting launcher so the highlighted tab is the active one. */
  onSelectLauncherMode: (mode: LauncherMode) => void;
}

export function createHomeTourSteps({ onSelectLauncherMode }: HomeTourOptions): TourStep[] {
  return [
    {
      icon: 'Sparkles',
      title: 'Welcome to Minutex',
      body: 'A 30-second tour of your home screen, so you know where to capture your first meeting.',
    },
    {
      targets: ['[data-tour="nav"]'],
      icon: 'LayoutDashboard',
      title: 'Find your way around',
      body: 'Jump between Home, your meetings, and your calendar. Notifications, action items, reports, and team settings are under More.',
    },
    {
      targets: ['[data-tour="new-meeting"]'],
      icon: 'Video',
      title: 'Capture a meeting',
      body: 'Tap the blue sound-wave button to start. Record a meeting in person, let Minutex join an online call, or upload a recording you already have.',
    },
    {
      targets: ['[data-tour="add-device"]'],
      icon: 'Bluetooth',
      title: 'Add your Minutex device',
      body: 'Pair a Minutex Note recorder here.',
    },
    {
      targets: ['[data-tour="profile"]'],
      icon: 'User',
      title: 'Your account',
      body: 'Open your profile, manage security and two-factor authentication, or sign out.',
    },
    {
      targets: ['[data-tour="recent"]'],
      icon: 'FileText',
      title: 'Pick up where you left off',
      body: 'Open any recent meeting to read its transcript, AI summary, and action items. That is the whole tour, enjoy!',
      onEnter: () => onSelectLauncherMode('in-person'),
    },
  ];
}
