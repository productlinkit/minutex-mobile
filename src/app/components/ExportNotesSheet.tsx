import React, { useEffect, useRef } from 'react';
import { Copy, FileDown, Send } from 'lucide-react';
import { Icons } from './Icons';

interface ExportNotesSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onExportPdf: () => void;
  onCopyLink: () => void;
  onShare: () => void;
  /** Minutes only exist once the meeting is processed */
  minutesAvailable: boolean;
}

/** Bottom sheet behind the "Download notes" button: export, copy link, share */
export function ExportNotesSheet({ isOpen, onClose, onExportPdf, onCopyLink, onShare, minutesAvailable }: ExportNotesSheetProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  // Focus the first option when the sheet opens
  useEffect(() => {
    if (!isOpen) return;
    const first = panelRef.current?.querySelector<HTMLButtonElement>('button[data-option]:not([disabled])');
    first?.focus();
  }, [isOpen]);

  if (!isOpen) return null;

  // Esc closes; Tab stays inside the sheet
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== 'Tab' || !panelRef.current) return;
    const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>('button:not([disabled])'));
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const options = [
    {
      id: 'pdf',
      Icon: FileDown,
      label: 'Export Minutes as PDF',
      hint: minutesAvailable ? 'Opens a print view. Choose "Save as PDF".' : 'Available once the notes are ready',
      onClick: onExportPdf,
      disabled: !minutesAvailable,
    },
    { id: 'link', Icon: Copy, label: 'Copy Notes link', hint: 'Anyone in your workspace can open it', onClick: onCopyLink },
    { id: 'share', Icon: Send, label: 'Share via…', hint: 'Mail, chat or another app', onClick: onShare },
  ];

  return (
    <div
      className="fixed inset-0 z-[1400] flex items-end sm:items-center sm:justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-notes-title"
      onKeyDown={onKeyDown}
    >
      <button
        type="button"
        aria-label="Close"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/40 animate-in fade-in duration-200"
      />
      <div
        ref={panelRef}
        className="relative w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white px-4 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-lg animate-in slide-in-from-bottom duration-300"
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-200 sm:hidden" aria-hidden="true" />
        <div className="flex items-center justify-between mb-2 px-1">
          <h2 id="export-notes-title" className="text-lg font-bold text-slate-900">
            Export and share notes
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-11 h-11 -mr-2 rounded-full flex items-center justify-center text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FF]"
          >
            <Icons.X size={18} aria-hidden="true" />
          </button>
        </div>
        <ul className="space-y-1">
          {options.map(({ id, Icon, label, hint, onClick, disabled }) => (
            <li key={id}>
              <button
                type="button"
                data-option
                onClick={onClick}
                disabled={disabled}
                className="w-full min-h-[56px] flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left hover:bg-slate-50 disabled:opacity-60 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FF]"
              >
                <span className="w-10 h-10 shrink-0 rounded-xl bg-blue-50 text-[#0061FF] flex items-center justify-center" aria-hidden="true">
                  <Icon size={20} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[15px] font-bold text-slate-900">{label}</span>
                  <span className="block text-sm text-slate-600">{hint}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
