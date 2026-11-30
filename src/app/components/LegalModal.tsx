import React from 'react';
import { Icons } from './Icons';
import { LEGAL_DOCS, LegalDocId } from './legalContent';

interface LegalModalProps {
  /** Which document to show, or null to close the reader. */
  docId: LegalDocId | null;
  onClose: () => void;
}

/** Reader for the Terms & Conditions and the Privacy Policy. */
export function LegalModal({ docId, onClose }: LegalModalProps) {
  if (!docId) return null;

  const doc = LEGAL_DOCS[docId];
  const HeaderIcon = docId === 'terms' ? Icons.FileText : Icons.Shield;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-doc-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-3xl bg-white shadow-2xl border border-white/60 animate-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 p-6 border-b border-slate-100">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-blue-50 text-[#0061FF] flex items-center justify-center shrink-0">
              <HeaderIcon size={20} />
            </div>
            <div className="min-w-0">
              <h3 id="legal-doc-title" className="text-lg font-bold text-slate-800 truncate">
                {doc.title}
              </h3>
              <p className="text-xs text-slate-400">
                {doc.subtitle} · Last updated {doc.updated}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label={`Close ${doc.title}`}
            className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors shrink-0"
          >
            <Icons.X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="rounded-2xl bg-blue-50/70 border border-blue-100 p-4 mb-6">
            <p className="text-sm text-slate-600 leading-relaxed">{doc.highlight}</p>
          </div>

          <div className="space-y-6">
            {doc.sections.map((section, index) => (
              <section key={section.title}>
                <h4 className="text-sm font-bold text-slate-800 mb-2">
                  <span className="text-[#0061FF]">{index + 1}.</span> {section.title}
                </h4>
                {section.body && <p className="text-sm text-slate-500 leading-relaxed">{section.body}</p>}
                {section.bullets && (
                  <ul className={`space-y-2 ${section.body ? 'mt-3' : ''}`}>
                    {section.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2.5 text-sm text-slate-500 leading-relaxed">
                        <span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-[#0061FF]/50 shrink-0" />
                        {bullet}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-100">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-[#0061FF] text-white text-sm font-bold shadow-lg shadow-[#0061FF]/15 hover:bg-[#0052d6] transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
