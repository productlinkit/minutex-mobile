import React, { useState } from 'react';
import { Icons } from './Icons';
import { AI_PRIVACY_POINTS, LegalDocId } from './legalContent';
import { LegalModal } from './LegalModal';

interface AIPrivacyModalProps {
  isOpen: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

/**
 * Consent dialog shown the first time a user triggers an AI-powered action
 * (recording, joining a meeting, generating a summary). Meeting content is
 * processed by third-party AI providers, so consent is collected up front.
 */
export function AIPrivacyModal({ isOpen, onAccept, onDecline }: AIPrivacyModalProps) {
  const [legalDoc, setLegalDoc] = useState<LegalDocId | null>(null);

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ai-privacy-title"
          className="w-full max-w-lg max-h-[88vh] flex flex-col rounded-3xl bg-white shadow-2xl border border-white/60 animate-in zoom-in-95 duration-200"
        >
          {/* Header */}
          <div className="relative overflow-hidden rounded-t-3xl bg-gradient-to-br from-[#0061FF] via-[#2b6bff] to-indigo-600 px-6 py-7 text-white">
            <div className="absolute -top-10 -right-8 w-40 h-40 bg-white/15 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
                <Icons.Sparkles size={22} />
              </div>
              <div className="min-w-0">
                <h3 id="ai-privacy-title" className="text-lg font-bold">
                  AI processing &amp; your privacy
                </h3>
                <p className="text-blue-100 text-sm">Please review this before we start using AI.</p>
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            <p className="text-sm text-slate-600 leading-relaxed">
              Minutex transcribes and summarises your meetings with the help of{' '}
              <span className="font-bold text-slate-700">third-party AI providers</span>. Your consent is needed before
              any meeting content is sent to them.
            </p>

            {AI_PRIVACY_POINTS.map((point) => {
              const Icon = Icons[point.icon];
              return (
                <div key={point.title} className="flex items-start gap-3">
                  <span className="w-8 h-8 rounded-xl bg-blue-50 text-[#0061FF] flex items-center justify-center shrink-0">
                    <Icon size={16} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800">{point.title}</p>
                    <p className="text-sm text-slate-500 leading-relaxed">{point.text}</p>
                  </div>
                </div>
              );
            })}

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1">
              <button
                type="button"
                onClick={() => setLegalDoc('privacy')}
                className="text-sm font-bold text-[#0061FF] hover:text-blue-600 underline-offset-2 hover:underline"
              >
                Read the Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setLegalDoc('terms')}
                className="text-sm font-bold text-[#0061FF] hover:text-blue-600 underline-offset-2 hover:underline"
              >
                Read the Terms &amp; Conditions
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="px-6 py-5 border-t border-slate-100 flex flex-col-reverse sm:flex-row gap-3">
            <button
              onClick={onDecline}
              className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-50 transition-colors"
            >
              Not now
            </button>
            <button
              onClick={onAccept}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0061FF] text-white text-sm font-bold shadow-lg shadow-[#0061FF]/15 hover:bg-[#0052d6] transition-colors"
            >
              <Icons.Check size={16} />
              Agree &amp; continue
            </button>
          </div>
          <p className="px-6 pb-5 -mt-2 text-[11px] text-slate-400 text-center">
            You can withdraw your consent at any time in AI Configuration.
          </p>
        </div>
      </div>

      <LegalModal docId={legalDoc} onClose={() => setLegalDoc(null)} />
    </>
  );
}
