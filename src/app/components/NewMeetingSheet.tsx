import React, { useEffect, useRef, useState } from 'react';
import { CloudOff, FileX } from 'lucide-react';
import { Icons } from './Icons';
import { getIsOnline, useOnlineStatus } from './OfflineBanner';
import minutexNoteImage from '../../assets/minutex-note/2_minutex_layar_nyala.png';

interface NewMeetingSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onInPerson: () => void;
  onOnline: (url: string) => void;
  onUpload: (file: File) => void;
  /** Paired Minutex recorder, if any */
  deviceName?: string | null;
  deviceStatus?: 'connected' | 'connecting' | 'disconnected';
  onRecordWithDevice: () => void;
  /** Opens Add Device, to pair a recorder or reconnect the paired one */
  onAddDevice: () => void;
}

type Step = 'choose' | 'in-person' | 'online';

// Largest file the upload accepts
const MAX_UPLOAD_MB = 500;
// Fallback when the browser reports no MIME type
const MEDIA_EXTENSIONS = /\.(mp3|m4a|wav|aac|ogg|oga|opus|flac|webm|weba|amr|aiff?|wma|3gp|mp4|m4v|mov|mkv|avi)$/i;

const formatMb = (bytes: number) => {
  const mb = bytes / (1024 * 1024);
  return mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${Math.round(mb)} MB`;
};

/** Friendly reason a file can't be uploaded, or null when it's fine. */
const uploadProblem = (file: File): string | null => {
  const isMedia = /^(audio|video)\//.test(file.type) || (!file.type && MEDIA_EXTENSIONS.test(file.name));
  if (!isMedia) {
    return `"${file.name}" isn't an audio or video file. Choose a recording like MP3, M4A, WAV, or MP4.`;
  }
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
    return `"${file.name}" is ${formatMb(file.size)}. Files can be up to ${MAX_UPLOAD_MB} MB, so trim it or split it into parts.`;
  }
  return null;
};

const MEETING_URL = /^(https?:\/\/)?([\w-]+\.)*(zoom\.us|meet\.google\.com|teams\.microsoft\.com|teams\.live\.com)\/\S+/i;

/** Bottom sheet opened from the center nav button: pick how to capture a meeting. */
export function NewMeetingSheet({
  isOpen,
  onClose,
  onInPerson,
  onOnline,
  onUpload,
  deviceName,
  deviceStatus = 'disconnected',
  onRecordWithDevice,
  onAddDevice,
}: NewMeetingSheetProps) {
  const [step, setStep] = useState<Step>('choose');
  const [url, setUrl] = useState('');
  const [touched, setTouched] = useState(false);
  // Inline problem shown under the options (offline, or a rejected file)
  const [notice, setNotice] = useState<{ kind: 'offline' | 'file'; text: string } | null>(null);
  const online = useOnlineStatus();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Start fresh every time the sheet opens
  useEffect(() => {
    if (isOpen) {
      setStep('choose');
      setUrl('');
      setTouched(false);
      setNotice(null);
    }
  }, [isOpen]);

  // Clear the offline notice once the connection is back
  useEffect(() => {
    if (online && notice?.kind === 'offline') setNotice(null);
  }, [online, notice]);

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
      hint: 'Record a meeting in the same room, with your phone or a Minutex device',
      icon: <Icons.Users size={20} />,
      tone: 'bg-blue-50 text-[#0061FF]',
      onClick: () => {
        setNotice(null);
        setStep('in-person');
      },
    },
    {
      id: 'online',
      label: 'Online',
      hint: online ? 'Minutex joins your Zoom, Google Meet, or Teams call' : 'Needs an internet connection',
      icon: <Icons.Video size={20} />,
      tone: 'bg-violet-50 text-violet-600',
      onClick: () => {
        if (!getIsOnline()) {
          setNotice({
            kind: 'offline',
            text: "You're offline. Minutex needs a connection to join an online call. Reconnect and try again, or record in person instead.",
          });
          return;
        }
        setNotice(null);
        setStep('online');
      },
    },
    {
      id: 'upload',
      label: 'Upload',
      hint: 'Turn an audio or video file into notes',
      icon: <Icons.Upload size={20} />,
      tone: 'bg-emerald-50 text-emerald-600',
      onClick: () => {
        setNotice(null);
        fileInputRef.current?.click();
      },
    },
  ];

  const isDeviceReady = !!deviceName && deviceStatus === 'connected';
  const deviceHint = !deviceName
    ? 'No device paired yet. Tap to add your Minutex recorder'
    : deviceStatus === 'connected'
      ? `Record with ${deviceName}`
      : deviceStatus === 'connecting'
        ? `Connecting to ${deviceName}…`
        : `${deviceName} isn't connected. Tap to connect it`;

  const inPersonOptions = [
    {
      id: 'phone',
      label: 'Phone microphone',
      hint: 'Record with this phone',
      icon: <Icons.Smartphone size={20} />,
      tone: 'bg-blue-50 text-[#0061FF]',
      status: null as string | null,
      onClick: () => {
        onClose();
        onInPerson();
      },
    },
    {
      id: 'device',
      label: 'Minutex device',
      hint: deviceHint,
      icon: (
        <img src={minutexNoteImage} alt="" className="w-full h-full object-contain scale-125 mix-blend-multiply" />
      ),
      tone: 'bg-slate-100 overflow-hidden',
      status: isDeviceReady ? 'Connected' : null,
      onClick: () => {
        onClose();
        if (isDeviceReady) onRecordWithDevice();
        else onAddDevice();
      },
    },
  ];

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const problem = uploadProblem(file);
    if (problem) {
      setNotice({ kind: 'file', text: problem });
      return;
    }
    setNotice(null);
    onClose();
    onUpload(file);
  };

  const submitOnline = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!isValidUrl || !getIsOnline()) return;
    onClose();
    onOnline(url.trim());
  };

  return (
    <div className="fixed inset-0 z-[1400] flex items-end" role="dialog" aria-modal="true" aria-labelledby="new-meeting-title">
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
              <h2 id="new-meeting-title" className="text-lg font-bold text-slate-800">Record your meeting</h2>
              <button
                onClick={onClose}
                aria-label="Close"
                className="w-11 h-11 -mr-2 flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-700"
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
                    <span
                      className={`block text-xs leading-snug ${
                        opt.id === 'online' && !online ? 'text-amber-700 font-semibold' : 'text-slate-500'
                      }`}
                    >
                      {opt.hint}
                    </span>
                  </span>
                  <Icons.ChevronRight size={16} className="text-slate-300 shrink-0" />
                </button>
              ))}
            </div>

            {notice && (
              <div
                role="alert"
                className={`mt-3 flex items-start gap-3 rounded-2xl p-3.5 ${
                  notice.kind === 'offline' ? 'bg-amber-50' : 'bg-red-50'
                }`}
              >
                {notice.kind === 'offline' ? (
                  <CloudOff size={18} className="mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
                ) : (
                  <FileX size={18} className="mt-0.5 shrink-0 text-red-600" aria-hidden="true" />
                )}
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-xs leading-relaxed break-words ${
                      notice.kind === 'offline' ? 'text-amber-900' : 'text-red-800'
                    }`}
                  >
                    {notice.text}
                  </p>
                  {notice.kind === 'file' && (
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-1 -ml-2 min-h-11 px-2 text-xs font-bold text-red-700 underline underline-offset-2"
                    >
                      Choose another file
                    </button>
                  )}
                </div>
              </div>
            )}

            <input ref={fileInputRef} type="file" accept="audio/*,video/*" className="hidden" onChange={handleFile} />
          </>
        ) : step === 'in-person' ? (
          <>
            <div className="mb-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setStep('choose')}
                aria-label="Back"
                className="w-11 h-11 -ml-2 flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
              >
                <Icons.ArrowLeft size={18} />
              </button>
              <h2 id="new-meeting-title" className="text-lg font-bold text-slate-800">Record in person</h2>
            </div>

            <div className="space-y-2">
              {inPersonOptions.map((opt) => (
                <button
                  key={opt.id}
                  onClick={opt.onClick}
                  className="w-full flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3.5 text-left hover:border-blue-100 hover:bg-slate-50 active:scale-[0.99] transition-all"
                >
                  <span className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${opt.tone}`}>
                    {opt.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-800">{opt.label}</span>
                      {opt.status && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                          {opt.status}
                        </span>
                      )}
                    </span>
                    <span className="block text-xs leading-snug text-slate-500">{opt.hint}</span>
                  </span>
                  <Icons.ChevronRight size={16} className="text-slate-300 shrink-0" />
                </button>
              ))}
            </div>
          </>
        ) : (
          <form onSubmit={submitOnline}>
            <div className="mb-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setStep('choose')}
                aria-label="Back"
                className="w-11 h-11 -ml-2 flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
              >
                <Icons.ArrowLeft size={18} />
              </button>
              <h2 id="new-meeting-title" className="text-lg font-bold text-slate-800">Join an online meeting</h2>
            </div>

            <label htmlFor="meeting-url" className="block px-1 mb-1.5 text-xs font-bold text-slate-500 uppercase tracking-wider">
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
              aria-describedby="meeting-url-hint"
              className={`w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm font-medium text-slate-800 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all ${
                touched && url && !isValidUrl ? 'border-red-300' : 'border-slate-200'
              }`}
            />
            <p
              id="meeting-url-hint"
              role={touched && url && !isValidUrl ? 'alert' : undefined}
              className={`mt-1.5 px-1 text-xs ${touched && url && !isValidUrl ? 'text-red-600' : 'text-slate-500'}`}
            >
              {touched && url && !isValidUrl
                ? 'Use a Zoom, Google Meet, or Microsoft Teams link.'
                : 'Paste a Zoom, Google Meet, or Microsoft Teams link.'}
            </p>

            {!online && (
              <div role="alert" className="mt-3 flex items-start gap-3 rounded-2xl bg-amber-50 p-3.5">
                <CloudOff size={18} className="mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
                <p className="text-xs leading-relaxed text-amber-900">
                  You're offline. Minutex can join the call once you're connected again.
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={!url.trim() || !online}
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
