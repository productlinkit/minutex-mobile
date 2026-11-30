import React, { useEffect, useId, useRef, useState } from 'react';
import { AlertTriangle, LifeBuoy, ShieldCheck } from 'lucide-react';
import { Icons } from './Icons';

/**
 * What the meeting page shows instead of notes while the AI is still working
 * on a meeting, or after it could not process the recording.
 */

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FF] focus-visible:ring-offset-2';

interface FailedPanelProps {
  /** Why processing failed, shown under "What happened" */
  reason: string;
  /** What is missing, e.g. "notes" or "action items" */
  missing: string;
  onReprocess: () => void;
  onUploadNew: () => void;
  onContactSupport: () => void;
  compact?: boolean;
}

/** Error panel for a failed meeting: what happened, reassurance and how to recover */
export function FailedNotesPanel({ reason, missing, onReprocess, onUploadNew, onContactSupport, compact }: FailedPanelProps) {
  const titleId = useId();
  return (
    <div role="region" aria-labelledby={titleId} className="text-center px-1 py-2">
      <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 text-red-700 flex items-center justify-center mb-4">
        <AlertTriangle size={26} aria-hidden="true" />
      </div>
      <h3 id={titleId} className="text-lg font-bold text-slate-900">
        We couldn't create {missing} for this meeting
      </h3>

      <div className="mt-4 text-left rounded-2xl border border-red-100 bg-red-50/70 p-3.5">
        <p className="text-xs font-bold uppercase tracking-wider text-red-700">What happened</p>
        <p className="mt-1 text-[15px] text-slate-800">{reason}</p>
      </div>

      <p className="mt-3 flex items-start gap-2 text-left text-sm text-slate-600">
        <ShieldCheck size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-emerald-700" />
        <span>
          Your recording is safe. We kept it, and you can still play it above. Re-processing usually fixes this.
        </span>
      </p>

      <div className={`mt-5 flex flex-col gap-2 ${compact ? '' : 'sm:flex-row'}`}>
        <button
          type="button"
          onClick={onReprocess}
          className={`flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0061FF] px-4 text-sm font-bold text-white shadow-md shadow-[#0061FF]/15 hover:bg-blue-700 active:scale-[0.99] ${focusRing}`}
        >
          <Icons.RefreshCw size={18} aria-hidden="true" />
          Re-process recording
        </button>
        <button
          type="button"
          onClick={onUploadNew}
          className={`flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 hover:bg-slate-50 ${focusRing}`}
        >
          <Icons.Upload size={18} aria-hidden="true" />
          Upload a new recording
        </button>
      </div>
      <button
        type="button"
        onClick={onContactSupport}
        className={`mt-2 min-h-[44px] inline-flex items-center gap-1.5 px-3 rounded-xl text-sm font-bold text-[#0061FF] hover:bg-blue-50 ${focusRing}`}
      >
        <LifeBuoy size={16} aria-hidden="true" />
        Contact support
      </button>
    </div>
  );
}

const GENERATING_STEPS = ['Transcribing the audio', 'Writing the summary and minutes', 'Finding action items'];

interface GeneratingPanelProps {
  title?: string;
  description?: string;
  /** Move focus to the heading when shown, e.g. right after "Re-process" */
  autoFocus?: boolean;
}

/** Shown while the AI is still producing notes; announced politely to screen readers */
export function GeneratingNotesPanel({
  title = 'Generating your notes',
  description = 'This usually takes about a minute. You can leave this page; we will let you know when your notes are ready.',
  autoFocus,
}: GeneratingPanelProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (autoFocus) headingRef.current?.focus();
  }, [autoFocus]);

  // Simulated progress: advance through the steps, then wait on the last one
  useEffect(() => {
    if (step >= GENERATING_STEPS.length - 1) return;
    const t = window.setTimeout(() => setStep((s) => s + 1), 2000);
    return () => window.clearTimeout(t);
  }, [step]);

  return (
    <div role="status" aria-live="polite" aria-busy="true" className="px-1 py-2">
      <style>{`
        @keyframes mx-shimmer { 0% { background-position: 100% 0; } 100% { background-position: -100% 0; } }
        .mx-shimmer {
          background: linear-gradient(90deg, #eef2f7 0%, #eef2f7 35%, #dbe7ff 50%, #eef2f7 65%, #eef2f7 100%);
          background-size: 200% 100%;
          animation: mx-shimmer 1.6s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) { .mx-shimmer { animation: none; } }
      `}</style>

      <div className="flex items-center gap-3">
        <div className="relative w-12 h-12 shrink-0 rounded-2xl bg-gradient-to-br from-[#0061FF] to-[#3B82F6] text-white flex items-center justify-center shadow-lg shadow-[#0061FF]/15">
          <Icons.Sparkles size={22} aria-hidden="true" className="motion-safe:animate-pulse" />
        </div>
        <div className="min-w-0">
          <h3 ref={headingRef} tabIndex={-1} className="text-lg font-bold text-slate-900 focus:outline-none">
            {title}
          </h3>
          <p className="text-sm text-slate-600">{description}</p>
        </div>
      </div>

      {/* Indeterminate progress bar */}
      <div className="mt-5 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden" aria-hidden="true">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#0061FF] to-[#3B82F6] transition-all duration-700 ease-out"
          style={{ width: `${((step + 1) / (GENERATING_STEPS.length + 1)) * 100}%` }}
        />
      </div>

      <ol className="mt-4 space-y-2.5">
        {GENERATING_STEPS.map((label, i) => {
          const state = i < step ? 'done' : i === step ? 'active' : 'pending';
          return (
            <li key={label} className="flex items-center gap-2.5 text-sm">
              <span
                aria-hidden="true"
                className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center ${
                  state === 'done'
                    ? 'bg-emerald-50 text-emerald-700'
                    : state === 'active'
                    ? 'bg-blue-50 text-[#0061FF]'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {state === 'done' ? (
                  <Icons.Check size={14} />
                ) : state === 'active' ? (
                  <span className="w-3 h-3 rounded-full border-2 border-[#0061FF]/30 border-t-[#0061FF] motion-safe:animate-spin" />
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                )}
              </span>
              <span className={state === 'pending' ? 'text-slate-500' : 'font-semibold text-slate-800'}>
                {label}
                <span className="sr-only">{state === 'done' ? ', done' : state === 'active' ? ', in progress' : ''}</span>
              </span>
            </li>
          );
        })}
      </ol>

      {/* Placeholder for the notes that are on their way */}
      <div className="mt-6 space-y-2.5" aria-hidden="true">
        <div className="mx-shimmer h-4 rounded-md w-1/3" />
        <div className="mx-shimmer h-3.5 rounded-md" />
        <div className="mx-shimmer h-3.5 rounded-md w-11/12" />
        <div className="mx-shimmer h-3.5 rounded-md w-4/5" />
        <div className="mx-shimmer h-3.5 rounded-md w-2/3" />
      </div>
    </div>
  );
}

/** Transcript tab of a failed meeting */
export function NoTranscriptState({ onReprocess }: { onReprocess: () => void }) {
  return (
    <div className="flex flex-col items-center text-center px-2 py-6">
      <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 text-slate-500 flex items-center justify-center mb-4">
        <Icons.FileText size={24} aria-hidden="true" />
      </div>
      <h3 className="text-base font-bold text-slate-900">No transcript yet</h3>
      <p className="mt-1 max-w-[18rem] text-sm text-slate-600">
        We couldn't transcribe this recording, so there is nothing to show here. Re-process it to try again; your audio
        is still saved.
      </p>
      <button
        type="button"
        onClick={onReprocess}
        className={`mt-4 min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-blue-50 px-4 text-sm font-bold text-[#0061FF] hover:bg-blue-100 ${focusRing}`}
      >
        <Icons.RefreshCw size={16} aria-hidden="true" />
        Re-process recording
      </button>
    </div>
  );
}
