import React from 'react';
import { Icons } from './Icons';
import { meetings } from '../data/mockData';
import { AnimatedBot } from './AnimatedBot';
import { MeetingLauncher } from './MeetingLauncher';
import { MeetingCard } from './MeetingCard';

interface DashboardProps {
  onSelectMeeting: (meetingId: string) => void;
  activeMeeting?: {
    status: 'joining' | 'recording';
    url: string;
  } | null;
  onOpenTranscript?: () => void;
  onStopRecording?: () => void;
  onStartInPerson?: () => void;
  onStartOnline?: (url: string) => void;
}

export function Dashboard({ onSelectMeeting, activeMeeting, onOpenTranscript, onStopRecording, onStartInPerson, onStartOnline }: DashboardProps) {
  return (
    <div className="flex-1 overflow-y-auto bg-transparent p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Good morning, Alex</h2>
        <p className="text-slate-500">Here's what's happening with your team today.</p>
      </div>

      {activeMeeting && (
        <div className="mb-10 bg-gradient-to-r from-[#0061FF] to-[#3B82F6] rounded-3xl p-5 sm:p-8 text-white shadow-xl shadow-blue-200 animate-in slide-in-from-top-4 duration-500 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl group-hover:scale-110 transition-transform duration-700"></div>

          <div className="relative z-10 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6">
            <div className="w-full md:w-6/12 md:pr-4">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3 bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-sm border border-white/10 w-fit">
                  <div className="w-2.5 h-2.5 bg-red-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(248,113,113,0.8)]"></div>
                  <span className="font-bold text-white uppercase tracking-wider text-[10px]">
                    {activeMeeting.status === 'joining' ? 'Connecting...' : 'Live Recording'}
                  </span>
                </div>
              </div>
              
              <h3 className="text-2xl font-bold mb-2 tracking-tight">Ongoing Session</h3>
              <div className="flex items-center gap-2 text-blue-100 text-sm mb-8 font-medium w-full">
                <div className="p-1.5 bg-white/20 rounded-lg shrink-0 backdrop-blur-sm">
                  <Icons.Link size={14} />
                </div>
                <span className="truncate opacity-80 hover:opacity-100 transition-opacity cursor-default" title={activeMeeting.url}>
                  {activeMeeting.url}
                </span>
              </div>
              
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={onOpenTranscript}
                  className="px-6 py-3 bg-white text-[#0061FF] rounded-xl text-sm font-bold hover:bg-blue-50 transition-all shadow-lg shadow-black/5 hover:-translate-y-0.5"
                >
                  Open Transcript
                </button>
                <button 
                  onClick={onStopRecording}
                  className="px-6 py-3 bg-white/20 text-white rounded-xl text-sm font-bold hover:bg-white/30 backdrop-blur-sm border border-white/10 transition-all hover:shadow-lg hover:-translate-y-0.5"
                >
                  Stop Recording
                </button>
              </div>
            </div>

            {/* Right side bot animation */}
            <div className="w-full md:w-6/12 flex flex-col items-center md:items-end gap-4">
              <span className="text-xs font-mono bg-black/20 px-3 py-1.5 rounded-lg text-white/90 border border-white/5 mb-2">
                00:00:00
              </span>
              <AnimatedBot />
            </div>
          </div>
        </div>
      )}

      {!activeMeeting && (
        <MeetingLauncher onStartInPerson={onStartInPerson} onStartOnline={onStartOnline} />
      )}

      <div>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-slate-800">Recent Meetings</h3>
          <button className="text-sm font-bold text-[#0061FF] hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg transition-colors">View All</button>
        </div>

        <div className="space-y-4">
          {meetings.slice(0, 3).map((meeting) => (
            <MeetingCard
              key={meeting.id}
              meeting={meeting}
              onClick={() => onSelectMeeting(meeting.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
