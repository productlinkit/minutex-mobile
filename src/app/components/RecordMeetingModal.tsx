import React, { useState, useEffect } from 'react';
import { Icons } from './Icons';
import { motion, AnimatePresence } from 'motion/react';

interface RecordMeetingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFinish: () => void;
}

type ModalMode = 'select' | 'record' | 'upload';

export function RecordMeetingModal({ isOpen, onClose, onFinish }: RecordMeetingModalProps) {
  const [mode, setMode] = useState<ModalMode>('select');
  const [projectTitle, setProjectTitle] = useState('');
  const [meetingTitle, setMeetingTitle] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [duration, setDuration] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isOpen && isRecording) {
      interval = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isOpen, isRecording]);

  useEffect(() => {
    if (!isOpen) {
      // Reset state when closed
      setTimeout(() => {
        setMode('select');
        setProjectTitle('');
        setMeetingTitle('');
        setIsRecording(false);
        setDuration(0);
        setUploadProgress(0);
        setIsUploading(false);
      }, 200);
    }
  }, [isOpen]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartRecording = () => {
    setIsRecording(true);
  };

  const handleStopRecording = () => {
    setIsRecording(false);
    onFinish();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      // Simulate upload progress
      let progress = 0;
      const interval = setInterval(() => {
        progress += 10;
        setUploadProgress(progress);
        if (progress >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsUploading(false);
            onFinish();
          }, 500);
        }
      }, 200);
    }
  };

  if (!isOpen) return null;

  const renderContent = () => {
    switch (mode) {
      case 'select':
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-2xl font-bold text-slate-800">Add New Meeting</h2>
              <button 
                onClick={onClose}
                className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-2 rounded-full transition-colors"
              >
                <Icons.X size={22} />
              </button>
            </div>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              Fill in the meeting details to organize your recordings.
            </p>

            {/* Project Title Input */}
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

            {/* Meeting Title Input */}
            <div className="mb-6">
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

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setMode('record')}
                className="flex flex-col items-center justify-center p-6 border-2 border-slate-100 rounded-2xl hover:border-blue-100 hover:bg-blue-50/50 transition-all group"
              >
                <div className="w-16 h-16 bg-blue-100 text-[#0061FF] rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Icons.Mic size={32} />
                </div>
                <span className="font-bold text-slate-700 group-hover:text-[#0061FF]">Record Audio</span>
                <span className="text-xs text-slate-400 mt-2">Start live recording</span>
              </button>

              <button
                onClick={() => setMode('upload')}
                className="flex flex-col items-center justify-center p-6 border-2 border-slate-100 rounded-2xl hover:border-blue-100 hover:bg-blue-50/50 transition-all group"
              >
                <div className="w-16 h-16 bg-violet-100 text-violet-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Icons.Upload size={32} />
                </div>
                <span className="font-bold text-slate-700 group-hover:text-violet-600">Upload Audio</span>
                <span className="text-xs text-slate-400 mt-2">MP3, WAV, or M4A</span>
              </button>
            </div>
          </div>
        );

      case 'record':
        return (
          <div className="flex flex-col items-center text-center">
            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-6 relative">
              <AnimatePresence>
                {isRecording && (
                  <>
                    <motion.div 
                        initial={{ scale: 1, opacity: 0.5 }}
                        animate={{ scale: 1.5, opacity: 0 }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: "easeOut" }}
                        className="absolute inset-0 bg-blue-400 rounded-full"
                    />
                     <motion.div 
                        initial={{ scale: 1, opacity: 0.5 }}
                        animate={{ scale: 1.25, opacity: 0 }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: "easeOut", delay: 0.5 }}
                        className="absolute inset-0 bg-blue-400 rounded-full"
                    />
                  </>
                )}
              </AnimatePresence>
              <Icons.Mic size={32} className={`text-[#0061FF] relative z-10 ${isRecording ? 'animate-pulse' : ''}`} />
            </div>
            
            <h2 className="text-2xl font-bold text-slate-800 mb-2">
              {isRecording ? 'Recording in Progress' : 'Record Meeting'}
            </h2>
            <p className="text-slate-500 mb-8">
              {isRecording 
                ? 'Minutex is listening and transcribing...' 
                : 'Click the button below to start recording your meeting audio directly.'}
            </p>

            {isRecording && (
              <div className="mb-8 font-mono text-4xl font-bold text-slate-800 tracking-wider">
                {formatTime(duration)}
              </div>
            )}

            {!isRecording ? (
               <button
                onClick={handleStartRecording}
                className="w-full py-4 bg-[#0061FF] hover:bg-blue-600 text-white rounded-2xl font-bold text-lg shadow-lg shadow-[#0061FF]/15 transition-all hover:-translate-y-0.5"
              >
                Start Recording
              </button>
            ) : (
              <button
                onClick={handleStopRecording}
                className="w-full py-4 bg-red-500 hover:bg-red-600 text-white rounded-2xl font-bold text-lg shadow-lg shadow-red-500/15 transition-all hover:-translate-y-0.5"
              >
                Stop & Save
              </button>
            )}
            
            <button 
              onClick={() => setMode('select')}
              className="mt-4 text-slate-400 font-medium hover:text-slate-600 transition-colors"
            >
              Back to options
            </button>
          </div>
        );

      case 'upload':
        return (
          <div className="flex flex-col items-center text-center w-full">
            <div className="w-20 h-20 bg-violet-50 rounded-full flex items-center justify-center mb-6">
              <Icons.Upload size={32} className="text-violet-600" />
            </div>
            
            <h2 className="text-2xl font-bold text-slate-800 mb-2">
              Upload Audio File
            </h2>
            <p className="text-slate-500 mb-8 max-w-xs">
              Select an audio file from your computer to generate a summary.
            </p>

            {isUploading ? (
              <div className="w-full mb-8">
                 <div className="flex justify-between text-sm font-bold text-slate-700 mb-2">
                    <span>Uploading...</span>
                    <span>{uploadProgress}%</span>
                 </div>
                 <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                    <div 
                      className="bg-violet-600 h-full transition-all duration-200 ease-out"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                 </div>
              </div>
            ) : (
              <div className="w-full relative">
                <input 
                  type="file" 
                  accept="audio/*" 
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className="w-full py-4 bg-white border-2 border-dashed border-violet-200 text-violet-600 rounded-2xl font-bold text-lg hover:bg-violet-50 transition-all flex items-center justify-center gap-2">
                  <Icons.FileAudio size={24} />
                  Choose File
                </div>
              </div>
            )}

            <button 
              onClick={() => setMode('select')}
              className="mt-6 text-slate-400 font-medium hover:text-slate-600 transition-colors"
              disabled={isUploading}
            >
              Back to options
            </button>
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-8">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}