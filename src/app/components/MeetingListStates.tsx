import React from 'react';
import { Icons } from './Icons';

/**
 * Shared visual states for the meeting lists: the "Generating notes" shimmer
 * shown on processing cards and the empty state for a brand-new account.
 */

// Keyframes for the shimmer sweep; only used behind motion-safe: classes
const SHIMMER_CSS = `@keyframes mx-shimmer{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}`;

function ShimmerLine({ className = '' }: { className?: string }) {
  return (
    <span className={`relative block h-2.5 rounded-full bg-blue-100/70 overflow-hidden ${className}`}>
      <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/80 to-transparent motion-safe:animate-[mx-shimmer_1.6s_ease-in-out_infinite]" />
    </span>
  );
}

/** Placeholder summary while AI writes the notes: label + shimmering skeleton lines */
export function GeneratingSummary() {
  return (
    <div className="flex-1 min-w-0">
      <style>{SHIMMER_CSS}</style>
      <p className="flex items-center gap-1.5 text-sm font-medium text-amber-700 leading-relaxed">
        <Icons.Sparkles size={14} className="shrink-0 motion-safe:animate-pulse" aria-hidden="true" />
        AI is writing your notes…
      </p>
      <span className="mt-2 flex flex-col gap-1.5" aria-hidden="true">
        <ShimmerLine className="w-full" />
        <ShimmerLine className="w-11/12" />
        <ShimmerLine className="w-2/3" />
      </span>
    </div>
  );
}

/** Mind-map thumbnail placeholder: nodes that light up in turn around a sparkle */
export function GeneratingThumbnail() {
  const nodes = [
    'top-2 left-3',
    'top-2 right-3',
    'bottom-2 left-3',
    'bottom-2 right-3',
  ];
  return (
    <span className="relative block w-full h-full bg-gradient-to-br from-blue-50 to-white" aria-hidden="true">
      <svg viewBox="0 0 96 72" className="absolute inset-0 w-full h-full text-blue-200">
        <path d="M48 36 L18 13 M48 36 L78 13 M48 36 L18 59 M48 36 L78 59" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" fill="none" />
      </svg>
      {nodes.map((pos, i) => (
        <span
          key={pos}
          className={`absolute ${pos} w-3 h-3 rounded-full bg-[#0061FF]/30 motion-safe:animate-pulse`}
          style={{ animationDelay: `${i * 250}ms` }}
        />
      ))}
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="w-7 h-7 rounded-full bg-[#0061FF] text-white flex items-center justify-center shadow-sm shadow-[#0061FF]/30">
          <Icons.Sparkles size={14} className="motion-safe:animate-pulse" />
        </span>
      </span>
    </span>
  );
}

interface EmptyMeetingsProps {
  /** Starts a recording; the button is hidden when absent */
  onRecord?: () => void;
  className?: string;
}

/** Friendly first-run state when the account has no meetings yet */
export function EmptyMeetings({ onRecord, className = '' }: EmptyMeetingsProps) {
  return (
    <div className={`flex flex-col items-center text-center rounded-2xl bg-white shadow-[0_2px_10px_rgb(0,0,0,0.02)] px-6 py-8 ${className}`}>
      {/* Illustration: a mic in a brand-blue badge with notes and sparkles orbiting it */}
      <div className="relative w-28 h-24 mb-5" aria-hidden="true">
        <span className="absolute inset-x-4 inset-y-1 rounded-full bg-blue-50" />
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-2xl bg-[#0061FF] text-white flex items-center justify-center shadow-lg shadow-[#0061FF]/25 rotate-[-6deg]">
          <Icons.Mic size={26} />
        </span>
        <span className="absolute right-0 top-1 w-9 h-9 rounded-xl bg-white border border-blue-100 text-[#0061FF] flex items-center justify-center shadow-sm rotate-[8deg]">
          <Icons.FileText size={16} />
        </span>
        <span className="absolute left-0 bottom-1 w-8 h-8 rounded-full bg-white border border-blue-100 text-amber-500 flex items-center justify-center shadow-sm">
          <Icons.Sparkles size={14} />
        </span>
      </div>
      <h4 className="text-base font-bold text-slate-800">No meetings yet</h4>
      <p className="mt-1 text-sm text-slate-500 max-w-[260px]">
        Record a meeting and Minutex will turn it into notes, action items and a mind map.
      </p>
      {onRecord && (
        <button
          type="button"
          onClick={onRecord}
          className="mt-5 inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#0061FF] text-white text-sm font-bold shadow-sm shadow-[#0061FF]/20 hover:bg-blue-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 transition-colors"
        >
          <Icons.Mic size={16} aria-hidden="true" />
          Record your first meeting
        </button>
      )}
    </div>
  );
}
