import React, { useEffect, useRef, useState } from 'react';
import { Icons } from './Icons';

interface RenameSpeakerSheetProps {
  isOpen: boolean;
  /** Current label, e.g. "Speaker 0" */
  currentName: string;
  /** Names already used by the other speakers in this meeting */
  takenNames: string[];
  /** People who could be this speaker (invitees, team members) */
  suggestions: string[];
  /** How much changes, shown so the user knows the rename is global */
  lineCount: number;
  actionCount: number;
  onSave: (name: string) => void;
  onClose: () => void;
}

const UNNAMED = /^Speaker \d+$/i;

/** Bottom sheet to name a speaker; the new name is applied everywhere in the meeting. */
export function RenameSpeakerSheet({
  isOpen,
  currentName,
  takenNames,
  suggestions,
  lineCount,
  actionCount,
  onSave,
  onClose,
}: RenameSpeakerSheetProps) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    // Unnamed speakers start empty so the user can type straight away
    setValue(UNNAMED.test(currentName) ? '' : currentName);
    setError(null);
    const t = window.setTimeout(() => inputRef.current?.select(), 50);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, currentName, onClose]);

  if (!isOpen) return null;

  const taken = takenNames.map((n) => n.toLowerCase());
  const query = value.trim().toLowerCase();
  const options = suggestions
    .filter((n) => !taken.includes(n.toLowerCase()) && n !== currentName)
    .filter((n) => !query || n.toLowerCase().includes(query))
    .slice(0, 6);

  const submit = (name: string) => {
    const trimmed = name.trim().replace(/\s+/g, ' ');
    if (!trimmed) {
      setError('Enter a name for this speaker.');
      inputRef.current?.focus();
      return;
    }
    if (taken.includes(trimmed.toLowerCase())) {
      setError(`${trimmed} is already another speaker in this meeting.`);
      inputRef.current?.focus();
      return;
    }
    onSave(trimmed);
  };

  const impact = [
    `${lineCount} transcript line${lineCount === 1 ? '' : 's'}`,
    actionCount ? `${actionCount} action item${actionCount === 1 ? '' : 's'}` : null,
    'summary, minutes and mind map',
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="fixed inset-0 z-[1400] flex items-end" role="dialog" aria-modal="true" aria-labelledby="rename-speaker-title">
      <button aria-label="Close" onClick={onClose} className="absolute inset-0 bg-slate-900/40 animate-in fade-in duration-200" />

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit(value);
        }}
        className="relative w-full rounded-t-3xl bg-white px-4 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-lg animate-in slide-in-from-bottom duration-300"
      >
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-200" />

        <div className="flex items-start justify-between gap-3 mb-4 px-1">
          <div className="min-w-0">
            <h2 id="rename-speaker-title" className="text-lg font-bold text-slate-800">
              {UNNAMED.test(currentName) ? `Who is ${currentName}?` : `Rename ${currentName}`}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Updates {impact}.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-11 h-11 -mr-2 -mt-2 shrink-0 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100"
          >
            <Icons.X size={18} />
          </button>
        </div>

        <label htmlFor="speaker-name" className="block px-1 mb-1.5 text-xs font-bold text-slate-500 uppercase tracking-wider">
          Speaker name
        </label>
        <input
          ref={inputRef}
          id="speaker-name"
          type="text"
          autoComplete="off"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError(null);
          }}
          placeholder="Type a name or pick one below"
          aria-invalid={!!error}
          aria-describedby={error ? 'speaker-name-error' : undefined}
          className={`w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 ${
            error ? 'border-red-300' : 'border-slate-200'
          }`}
        />
        {error && (
          <p id="speaker-name-error" role="alert" className="mt-1.5 px-1 text-xs font-medium text-red-600">
            {error}
          </p>
        )}

        {options.length > 0 && (
          <div className="mt-3">
            <p className="px-1 mb-1.5 text-xs font-bold text-slate-500">Suggestions</p>
            <div className="flex flex-wrap gap-2">
              {options.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => submit(name)}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:border-blue-200 hover:bg-blue-50"
                >
                  <Icons.User size={14} className="text-slate-400" aria-hidden="true" />
                  {name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-12 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-12 rounded-xl bg-[#0061FF] text-sm font-bold text-white hover:bg-[#0052d6]"
          >
            Save name
          </button>
        </div>
      </form>
    </div>
  );
}
