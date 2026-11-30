import React, { useEffect, useRef, useState } from 'react';
import { Icons } from './Icons';

interface NewMeetingSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onInPerson: () => void;
  onOnline: (url: string) => void;
  onUpload: (file: File) => void;
}

type Step = 'choose' | 'online';

const MEETING_URL = /^(https?:\/\/)?([\w-]+\.)*(zoom\.us|meet\.google\.com|teams\.microsoft\.com|teams\.live\.com)\/\S+/i;

/** Bottom sheet opened from the center nav button: pick how to capture a meeting. */
export function NewMeetingSheet({ isOpen, onClose, onInPerson, onOnline, onUpload }: NewMeetingSheetProps) {
  const [step, setStep] = useState<Step>('choose');
  const [url, setUrl] = useState('');
  const [touched, setTouched] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Start fresh every time the sheet opens
  useEffect(() => {
    if (isOpen) {
      setStep('choose');
      setUrl('');
      setTouched(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isValidUrl = MEETING_URL.test(url.trim());

  const options = [
    {
      id: 'in-person',
      label: 'In person',
      hint: 'Record a meeting in the same room with your microphone',
      icon: <Icons.Users size={20} />,
      tone: 'bg-blue-50 text-[#0061FF]',
      onClick: () => {
        onClose();
        onInPerson();
      },
    },
    {
      id: 'online',
      label: 'Online',
      hint: 'Minutex joins your Zoom, Google Meet, or Teams call',
      icon: <Icons.Video size={20} />,
      tone: 'bg-violet-50 text-violet-600',
      onClick: () => setStep('online'),
    },
    {
      id: 'upload',
      label: 'Upload',
      hint: 'Turn an audio or video file into notes',
      icon: <Icons.Upload size={20} />,
      tone: 'bg-emerald-50 text-emerald-600',
      onClick: () => fileInputRef.current?.click(),
    },
  ];

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    onClose();
    onUpload(file);
  };

  const submitOnline = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!isValidUrl) return;
    onClose();
    onOnline(url.trim());
  };

  return (
    <div className="fixed inset-0 z-[1400] flex items-end" role="dialog" aria-modal="true" aria-label="New meeting">
      <button
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/40 animate-in fade-in duration-200"
      />

      <div className="relative w-full rounded-t-3xl bg-white px-4 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-lg animate-in slide-in-from-bottom duration-300">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-200" />

        {step === 'choose' ? (
          <>
            <div className="mb-4 flex items-center justify-between px-1">
              <h2 className="text-lg font-bold text-slate-800">New meeting</h2>
              <button
                onClick={onClose}
                aria-label="Close"
                className="p-2 -mr-2 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <Icons.X size={18} />
              </button>
            </div>

            <div className="space-y-2">
              {options.map((opt) => (
                <button
                  key={opt.id}
                  onClick={opt.onClick}
                  className="w-full flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3.5 text-left hover:border-blue-100 hover:bg-slate-50 active:scale-[0.99] transition-all"
                >
                  <span className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${opt.tone}`}>
                    {opt.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-slate-800">{opt.label}</span>
                    <span className="block text-xs text-slate-400 leading-snug">{opt.hint}</span>
                  </span>
                  <Icons.ChevronRight size={16} className="text-slate-300 shrink-0" />
                </button>
              ))}
            </div>

            <input ref={fileInputRef} type="file" accept="audio/*,video/*" className="hidden" onChange={handleFile} />
          </>
        ) : (
          <form onSubmit={submitOnline}>
            <div className="mb-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setStep('choose')}
                aria-label="Back"
                className="p-2 -ml-2 rounded-full text-slate-500 hover:bg-slate-100"
              >
                <Icons.ArrowLeft size={18} />
              </button>
              <h2 className="text-lg font-bold text-slate-800">Join an online meeting</h2>
            </div>

            <label htmlFor="meeting-url" className="block px-1 mb-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider">
              Meeting link
            </label>
            <input
              id="meeting-url"
              type="url"
              inputMode="url"
              autoFocus
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onBlur={() => setTouched(true)}
              placeholder="https://zoom.us/j/…"
              aria-invalid={touched && !isValidUrl}
              className={`w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all ${
                touched && url && !isValidUrl ? 'border-red-300' : 'border-slate-200'
              }`}
            />
            <p className={`mt-1.5 px-1 text-xs ${touched && url && !isValidUrl ? 'text-red-500' : 'text-slate-400'}`}>
              {touched && url && !isValidUrl
                ? 'Use a Zoom, Google Meet, or Microsoft Teams link.'
                : 'Paste a Zoom, Google Meet, or Microsoft Teams link.'}
            </p>

            <button
              type="submit"
              disabled={!url.trim()}
              className="mt-4 w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#0061FF] text-white text-sm font-bold shadow-lg shadow-[#0061FF]/15 hover:bg-[#0052d6] disabled:opacity-50 transition-all"
            >
              <Icons.Sparkles size={16} />
              Start note-taking
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
