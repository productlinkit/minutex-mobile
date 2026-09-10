import React, { useState, useRef } from 'react';
import { Icons } from './Icons';
import { toast } from 'sonner';

import zoomLogo from 'figma:asset/20aa6967cbda174133eb518975bcb9c1e7962b7d.png';
import meetLogo from 'figma:asset/eccf8695fdb4f6b6b39eeea85cacef6799c81b2f.png';
import teamsLogo from 'figma:asset/b623d1cc7648145b1c22dffab3fbf867d9b22212.png';

type Mode = 'in-person' | 'online' | 'upload';

interface MeetingLauncherProps {
  onStartInPerson?: () => void;
  onStartOnline?: (url: string) => void;
}

// Real brand logos, side by side (not stacked)
function BrandMarks() {
  return (
    <div className="flex items-center gap-1.5">
      <img src={zoomLogo} alt="Zoom" className="w-5 h-5 object-contain" />
      <img src={meetLogo} alt="Google Meet" className="w-5 h-5 object-contain" />
      <img src={teamsLogo} alt="Microsoft Teams" className="w-5 h-5 object-contain" />
    </div>
  );
}

export function MeetingLauncher({ onStartInPerson, onStartOnline }: MeetingLauncherProps) {
  const [mode, setMode] = useState<Mode>('in-person');
  const [microphone, setMicrophone] = useState('Default microphone');
  const [url, setUrl] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const tabs: { id: Mode; label: string; icon: React.ReactNode }[] = [
    { id: 'in-person', label: 'In-person', icon: <Icons.Users size={18} /> },
    { id: 'online', label: 'Online', icon: <BrandMarks /> },
    { id: 'upload', label: 'Upload', icon: <Icons.Upload size={18} /> },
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

  return (
    <div className="relative overflow-hidden mb-10 bg-gradient-to-br from-[#0061FF] via-[#2563eb] to-[#1e40af] rounded-3xl shadow-xl shadow-blue-200/60 p-5 sm:p-7">
      {/* Ornament shapes */}
      <div className="absolute -top-16 -right-10 w-56 h-56 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
      <div className="absolute -bottom-20 -left-12 w-64 h-64 bg-[#60A5FA]/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute top-6 right-24 w-24 h-24 border-2 border-white/10 rounded-3xl rotate-12 pointer-events-none"></div>
      <div className="absolute -bottom-6 right-1/3 w-16 h-16 bg-white/5 rounded-2xl -rotate-12 pointer-events-none"></div>
      <div className="absolute top-1/2 left-8 w-3 h-3 bg-white/30 rounded-full pointer-events-none"></div>

      <div className="relative z-10">
      {/* Segmented tabs */}
      <div className="flex justify-center mb-6">
        <div className="inline-flex items-center gap-1 p-1.5 bg-white/15 backdrop-blur-sm rounded-2xl border border-white/20">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setMode(tab.id)}
              className={`flex items-center gap-2.5 px-4 sm:px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                mode === tab.id
                  ? 'bg-white text-[#0061FF] shadow-sm'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              {tab.icon}
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Control bar */}
      <div className="flex flex-col lg:flex-row items-stretch gap-3 bg-slate-50 border-2 border-slate-200 rounded-2xl p-3">
        {/* Middle: contextual input */}
        <div className="flex-1 flex items-center min-w-0">
          {mode === 'in-person' && (
            <div className="flex items-center gap-3 px-3 py-2 w-full">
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
          onClick={handleAction}
          className="shrink-0 px-6 py-3 bg-gradient-to-r from-[#0061FF] to-[#3B82F6] text-white rounded-xl text-sm font-bold hover:shadow-lg hover:shadow-blue-200 hover:-translate-y-0.5 transition-all"
        >
          {mode === 'upload' ? 'Generate notes' : 'Start note-taking'}
        </button>
      </div>
      </div>
    </div>
  );
}
