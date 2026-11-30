import React, { useState, useRef } from 'react';
import { Icons } from './Icons';
import { toast } from 'sonner';

import zoomLogo from 'figma:asset/20aa6967cbda174133eb518975bcb9c1e7962b7d.png';
import meetLogo from 'figma:asset/eccf8695fdb4f6b6b39eeea85cacef6799c81b2f.png';
import teamsLogo from 'figma:asset/b623d1cc7648145b1c22dffab3fbf867d9b22212.png';

export type LauncherMode = 'in-person' | 'online' | 'upload';

interface MeetingLauncherProps {
  onStartInPerson?: () => void;
  onStartOnline?: (url: string) => void;
  /** On phones, in-person recording opens the full record flow instead. */
  onRecordMobile?: () => void;
  /** Controlled mode, used by the home tour to walk through the three options. */
  mode?: LauncherMode;
  onModeChange?: (mode: LauncherMode) => void;
}

// Real brand logos, side by side (not stacked). They take too much room on a
// phone, so a single icon stands in below the sm breakpoint.
function BrandMarks() {
  return (
    <>
      <Icons.Link size={18} className="sm:hidden" />
      <div className="hidden sm:flex items-center gap-1.5">
        <img src={zoomLogo} alt="Zoom" className="w-5 h-5 object-contain" />
        <img src={meetLogo} alt="Google Meet" className="w-5 h-5 object-contain" />
        <img src={teamsLogo} alt="Microsoft Teams" className="w-5 h-5 object-contain" />
      </div>
    </>
  );
}

export function MeetingLauncher({ onStartInPerson, onStartOnline, onRecordMobile, mode: controlledMode, onModeChange }: MeetingLauncherProps) {
  const [ownMode, setOwnMode] = useState<LauncherMode>('in-person');
  const mode = controlledMode ?? ownMode;

  const setMode = (next: LauncherMode) => {
    setOwnMode(next);
    onModeChange?.(next);
  };
  const [microphone, setMicrophone] = useState('Default microphone');
  const [url, setUrl] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [details, setDetails] = useState({ title: '', project: '', team: '' });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const tabs: { id: LauncherMode; label: string; hint: string; icon: React.ReactNode }[] = [
    {
      id: 'in-person',
      label: 'In-person',
      hint: 'Meeting in the same room? Pick a microphone and Minutex records and transcribes it live.',
      icon: <Icons.Users size={18} />,
    },
    {
      id: 'online',
      label: 'Online',
      hint: 'Paste a Zoom, Google Meet, or Microsoft Teams link and Minutex joins the call to take notes for you.',
      icon: <BrandMarks />,
    },
    {
      id: 'upload',
      label: 'Upload',
      hint: 'Already have an audio or video recording? Upload the file and we turn it into a transcript and summary.',
      icon: <Icons.Upload size={18} />,
    },
  ];


  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setFileName(file.name);
  };

  const handleAction = () => {
    if (mode === 'in-person') {
      onStartInPerson ? onStartInPerson() : toast.success('Started note-taking');
    } else if (mode === 'online') {
      onStartOnline ? onStartOnline(url.trim()) : toast.success('Joining meeting...');
    } else {
      // Upload: open the file picker directly if nothing is selected yet
      if (!fileName) {
        fileInputRef.current?.click();
        return;
      }
      toast.success('Generating notes from ' + fileName);
    }
  };

  // Phones get the dedicated record flow (microphone, upload, Bluetooth device)
  const handlePrimaryAction = () => {
    const isPhone = typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches;
    if (mode === 'in-person' && onRecordMobile && isPhone) {
      onRecordMobile();
      return;
    }
    handleAction();
  };

  return (
    <div data-tour="launcher" className="relative overflow-hidden mb-10 bg-gradient-to-br from-[#0061FF] via-[#2563eb] to-[#1e40af] rounded-3xl shadow-lg shadow-[#0061FF]/15 p-5 sm:p-7">
      {/* Ornament shapes */}
      <div className="absolute -top-16 -right-10 w-56 h-56 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
      <div className="absolute -bottom-20 -left-12 w-64 h-64 bg-[#60A5FA]/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute top-6 right-24 w-24 h-24 border-2 border-white/10 rounded-3xl rotate-12 pointer-events-none"></div>
      <div className="absolute -bottom-6 right-1/3 w-16 h-16 bg-white/5 rounded-2xl -rotate-12 pointer-events-none"></div>
      <div className="absolute top-1/2 left-8 w-3 h-3 bg-white/30 rounded-full pointer-events-none"></div>

      <div className="relative z-10">
      {/* Segmented tabs */}
      <div className="flex justify-center mb-6">
        <div className="flex w-full sm:w-auto items-center gap-1 p-1.5 bg-white/15 backdrop-blur-sm rounded-2xl border border-white/20">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              data-tour={`mode-${tab.id}`}
              onClick={() => setMode(tab.id)}
              aria-label={tab.label}
              title={tab.hint}
              className={`flex flex-1 sm:flex-none items-center justify-center gap-2 px-3 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                mode === tab.id
                  ? 'bg-white text-[#0061FF] shadow-sm'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Control bar */}
      <div className="flex flex-col lg:flex-row items-stretch gap-3 bg-slate-50 border-2 border-slate-200 rounded-2xl p-3">
        {/* Middle: contextual input */}
        <div className="flex-1 flex items-center min-w-0">
          {mode === 'in-person' && (
            <>
              {/* Phone / tablet: tapping the box opens the microphone list */}
              <div className="lg:hidden relative w-full">
                <div className="flex items-center justify-center gap-2 px-4 py-3.5 border-2 border-dashed border-slate-200 rounded-xl text-sm font-medium text-slate-600">
                  <Icons.Users size={16} className="text-slate-500 shrink-0" />
                  Record with your microphone
                </div>
                <select
                  value={microphone}
                  onChange={(e) => setMicrophone(e.target.value)}
                  aria-label="Microphone"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                >
                  <option>Default microphone</option>
                  <option>Built-in microphone</option>
                  <option>External microphone</option>
                </select>
              </div>

              {/* Desktop: the picker sits inline in the control bar */}
              <div className="hidden lg:flex items-center gap-3 px-3 py-2 w-full">
                <div className="text-slate-400 shrink-0">
                  <Icons.Mic size={16} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Microphone</span>
                  <select
                    value={microphone}
                    onChange={(e) => setMicrophone(e.target.value)}
                    className="bg-transparent text-sm font-bold text-slate-800 focus:outline-none cursor-pointer -ml-0.5"
                  >
                    <option>Default microphone</option>
                    <option>Built-in microphone</option>
                    <option>External microphone</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {mode === 'online' && (
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste Google Meet, Zoom, or Microsoft Teams URL here"
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all"
            />
          )}

          {mode === 'upload' && (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-blue-200 rounded-xl text-sm font-medium text-slate-500 hover:border-[#0061FF] hover:bg-blue-50/50 transition-all"
            >
              <Icons.Upload size={16} className="text-[#0061FF]" />
              {fileName ? (
                <span className="font-bold text-slate-700 truncate">{fileName}</span>
              ) : (
                <span>Drop a recording or <span className="font-bold text-[#0061FF]">browse</span></span>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*,video/*"
                className="hidden"
                onChange={handleFile}
              />
            </button>
          )}
        </div>

        {/* Action button */}
        <button
          onClick={handlePrimaryAction}
          className="shrink-0 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-[#0061FF] to-[#3B82F6] text-white rounded-xl text-sm font-bold hover:shadow-lg hover:shadow-[#0061FF]/15 hover:-translate-y-0.5 transition-all"
        >
          {mode === 'in-person' && <Icons.Play size={15} />}
          {mode === 'in-person' ? 'Record in person' : mode === 'upload' ? 'Generate notes' : 'Start note-taking'}
        </button>
      </div>

      {/* Optional meeting details */}
      <button
        onClick={() => setShowMoreOptions((open) => !open)}
        aria-expanded={showMoreOptions}
        className="mx-auto mt-4 block text-sm font-medium text-white/90 underline underline-offset-4 hover:text-white transition-colors"
      >
        More options (title, project, team)
      </button>

      {showMoreOptions && (
        <div className="mt-3 grid gap-3 sm:grid-cols-3 bg-white/10 border border-white/20 backdrop-blur-sm rounded-2xl p-3 animate-in fade-in slide-in-from-top-2 duration-200">
          {([
            { key: 'title', placeholder: 'Meeting title' },
            { key: 'project', placeholder: 'Project' },
            { key: 'team', placeholder: 'Team' },
          ] as const).map((field) => (
            <input
              key={field.key}
              type="text"
              value={details[field.key]}
              onChange={(e) => setDetails({ ...details, [field.key]: e.target.value })}
              placeholder={field.placeholder}
              aria-label={field.placeholder}
              className="w-full px-3.5 py-2.5 bg-white/90 border border-white/40 rounded-xl text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-white/60 transition-all"
            />
          ))}
        </div>
      )}
      </div>
    </div>
  );
}
