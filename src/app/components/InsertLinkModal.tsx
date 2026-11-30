import React, { useState } from 'react';
import { Icons } from './Icons';
import { toast } from 'sonner';

interface InsertLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (url: string) => void;
}

export function InsertLinkModal({ isOpen, onClose, onSubmit }: InsertLinkModalProps) {
  const [url, setUrl] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [meetingTitle, setMeetingTitle] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [transcriptLanguage, setTranscriptLanguage] = useState('en');
  const [enableTranslation, setEnableTranslation] = useState(false);
  const [targetLanguage, setTargetLanguage] = useState('id');

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'id', name: 'Bahasa Indonesia' },
    { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' },
    { code: 'de', name: 'German' },
    { code: 'ja', name: 'Japanese' },
    { code: 'ko', name: 'Korean' },
    { code: 'zh', name: 'Chinese' },
  ];

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setIsValidating(true);
    
    // Simulate validation delay
    setTimeout(() => {
      setIsValidating(false);
      onSubmit(url);
      setUrl('');
      setProjectTitle('');
      setMeetingTitle('');
      setTranscriptLanguage('en');
      setEnableTranslation(false);
      setTargetLanguage('id');
      toast.success("AI Assistant is joining the meeting...");
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/20 backdrop-blur-sm">
      <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] w-full max-w-md max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-white/20 flex flex-col">
        <div className="p-6 border-b border-blue-50/50 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-blue-100 to-white rounded-xl text-[#0061FF] shadow-sm">
              <Icons.Link size={20} />
            </div>
            <h3 className="text-xl font-bold text-slate-800">Insert Meeting Link</h3>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 hover:bg-blue-50 p-2 rounded-full transition-colors"
          >
            <Icons.Plus className="rotate-45" size={22} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          <p className="text-sm text-slate-500 mb-6 leading-relaxed">
            Paste your meeting link below. Our AI bot will join as a participant to record and transcribe the session.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="mb-5">
              <label htmlFor="project-title" className="block text-sm font-bold text-slate-700 mb-2">
                Project Title
              </label>
              <div className="relative group">
                <Icons.Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#0061FF] transition-colors" size={18} />
                <input
                  id="project-title"
                  type="text"
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  placeholder="Enter project name..."
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100/50 focus:border-blue-300 transition-all font-medium text-slate-800"
                />
              </div>
            </div>

            <div className="mb-5">
              <label htmlFor="meeting-title" className="block text-sm font-bold text-slate-700 mb-2">
                Meeting Title
              </label>
              <div className="relative group">
                <Icons.Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#0061FF] transition-colors" size={18} />
                <input
                  id="meeting-title"
                  type="text"
                  value={meetingTitle}
                  onChange={(e) => setMeetingTitle(e.target.value)}
                  placeholder="Enter meeting title..."
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100/50 focus:border-blue-300 transition-all font-medium text-slate-800"
                />
              </div>
            </div>

            <div className="mb-5">
              <label htmlFor="meeting-url" className="block text-sm font-bold text-slate-700 mb-2">
                Meeting URL
              </label>
              <div className="relative group">
                <Icons.Link className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#0061FF] transition-colors" size={18} />
                <input
                  id="meeting-url"
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="Paste meeting link here..."
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100/50 focus:border-blue-300 transition-all font-medium text-slate-800"
                  autoFocus
                />
              </div>
            </div>

            <div className="mb-5">
              <label htmlFor="transcript-lang" className="block text-sm font-bold text-slate-700 mb-2">
                Transcript Language
              </label>
              <div className="relative group">
                <Icons.Languages className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#0061FF] transition-colors" size={18} />
                <select
                  id="transcript-lang"
                  value={transcriptLanguage}
                  onChange={(e) => setTranscriptLanguage(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100/50 focus:border-blue-300 transition-all font-medium text-slate-800 appearance-none cursor-pointer"
                >
                  {languages.map(lang => (
                    <option key={lang.code} value={lang.code}>{lang.name}</option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </div>
              <p className="text-xs text-slate-400 mt-2 ml-1">
                The language that will be used for the transcript
              </p>
            </div>

            <div className="mb-8">
              <div className="flex items-center justify-between mb-3">
                <label htmlFor="enable-translate" className="flex items-center gap-3 cursor-pointer group">
                  <div className={`w-11 h-6 rounded-full p-1 transition-colors duration-300 ease-in-out ${enableTranslation ? 'bg-[#0061FF]' : 'bg-slate-200'}`}>
                    <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-300 ease-in-out ${enableTranslation ? 'translate-x-5' : 'translate-x-0'}`} />
                  </div>
                  <span className="text-sm font-bold text-slate-700 group-hover:text-slate-900 transition-colors">Enable Translate</span>
                  <input 
                    type="checkbox" 
                    id="enable-translate" 
                    className="hidden" 
                    checked={enableTranslation}
                    onChange={(e) => setEnableTranslation(e.target.checked)}
                  />
                </label>
              </div>

              <div className={`overflow-hidden transition-all duration-300 ease-in-out ${enableTranslation ? 'max-h-24 opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="relative group">
                  <Icons.Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#0061FF] transition-colors" size={18} />
                  <select
                    value={targetLanguage}
                    onChange={(e) => setTargetLanguage(e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 bg-blue-50/50 border border-blue-100 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100/50 focus:border-blue-300 transition-all font-medium text-slate-800 appearance-none cursor-pointer"
                  >
                     {languages.filter(l => l.code !== transcriptLanguage).map(lang => (
                      <option key={lang.code} value={lang.code}>{lang.name}</option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                    <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                </div>
                <p className="text-xs text-slate-400 mt-2 ml-1 font-medium">
                  If enabled, the transcript will be translated into the target language
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={!url || isValidating}
              className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold transition-all duration-300 ${
                url && !isValidating
                  ? 'bg-gradient-to-r from-[#0061FF] to-[#3B82F6] text-white hover:shadow-lg hover:shadow-[#0061FF]/15 hover:-translate-y-0.5' 
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              {isValidating ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Connecting...
                </>
              ) : (
                <>
                  Connect Bot
                  <Icons.Play size={18} />
                </>
              )}
            </button>
          </form>
        </div>
        
        <div className="px-6 py-4 bg-slate-50/50 border-t border-blue-50/50 text-xs text-center text-slate-400 font-medium shrink-0">
          The bot will announce itself upon joining appropriately.
        </div>
      </div>
    </div>
  );
}