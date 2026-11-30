import React from 'react';
import { Icons } from './Icons';

// Waveform bar heights (px) for the decorative recording visual
const WAVE = [10, 18, 28, 16, 34, 22, 40, 26, 14, 30, 20, 36, 18, 26, 12, 22, 32, 16, 24, 10];

/**
 * Compact branded hero shown above the auth forms on mobile:
 * one-line value prop plus a CSS-only "recording becomes notes" visual.
 * Purely decorative apart from the headline.
 */
export function LoginHero() {
  return (
    <section
      aria-labelledby="login-hero-title"
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0061FF] via-[#1a6dff] to-[#0047c2] px-5 pt-5 pb-4 text-white shadow-[0_12px_30px_-12px_rgba(0,97,255,0.55)]"
    >
      {/* Brand ring shapes, echoing the logo mark */}
      <div aria-hidden className="pointer-events-none absolute -top-14 -right-12 w-44 h-44 rounded-full border-[26px] border-white/10" />
      <div aria-hidden className="pointer-events-none absolute -bottom-16 -left-10 w-32 h-32 rounded-full border-[18px] border-cyan-300/15" />

      <div className="relative">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-xs font-bold tracking-wide text-white">
          <Icons.Sparkles size={13} aria-hidden />
          AI meeting notetaker
        </span>
        <h1 id="login-hero-title" className="mt-2.5 text-xl font-bold leading-snug tracking-tight">
          Transform your meetings into actionable insights.
        </h1>

        {/* Recording → summary visual */}
        <div aria-hidden className="mt-4 flex items-center gap-2.5">
          <div className="flex h-12 flex-1 items-center gap-[3px] rounded-2xl bg-white/10 px-3 ring-1 ring-inset ring-white/15">
            <span className="mr-1.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[#0061FF]">
              <Icons.Mic size={13} />
            </span>
            {WAVE.map((h, i) => (
              <span
                key={i}
                className="w-[3px] shrink-0 rounded-full bg-white/80 motion-safe:animate-pulse"
                style={{ height: Math.round(h * 0.7), animationDelay: `${(i % 5) * 160}ms` }}
              />
            ))}
          </div>
          <Icons.ArrowRight size={16} className="shrink-0 text-white/70" />
          <div className="flex h-12 shrink-0 flex-col justify-center gap-1 rounded-2xl bg-white px-3 shadow-sm">
            <span className="flex items-center gap-1.5">
              <Icons.CheckCircle2 size={12} className="text-emerald-500" />
              <span className="h-1.5 w-12 rounded-full bg-slate-200" />
            </span>
            <span className="flex items-center gap-1.5">
              <Icons.CheckCircle2 size={12} className="text-emerald-500" />
              <span className="h-1.5 w-9 rounded-full bg-slate-200" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
