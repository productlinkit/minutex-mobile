import React, { useState } from 'react';
import { format } from 'date-fns';
import { Icons } from './Icons';
import { meetings } from '../data/mockData';
import { AnimatedBot } from './AnimatedBot';
import { MeetingLauncher, LauncherMode } from './MeetingLauncher';
import { MeetingCard } from './MeetingCard';
import { DeviceStatusCard, ConnectedDevice, DeviceStatus } from './DeviceStatusCard';
import { EmptyMeetings } from './MeetingListStates';
import { isSimulated } from './OfflineBanner';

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
  onStartTour?: () => void;
  onOpenRecordFlow?: () => void;
  launcherMode?: LauncherMode;
  onLauncherModeChange?: (mode: LauncherMode) => void;
  /** The paired recorder, shown on home whether or not it is connected. */
  pairedDevice?: ConnectedDevice | null;
  deviceStatus?: DeviceStatus;
  onConnectDevice?: () => void;
  onForgetDevice?: () => void;
  onDisconnectDevice?: () => void;
  onRecordWithDevice?: () => void;
  /** Recordings waiting on the device */
  devicePendingCount?: number;
  onSyncDevice?: () => void;
  /** Opens My Meetings, optionally with a search query */
  onViewAll?: (query?: string) => void;
  /** Last meeting the user opened, shown under "Last viewed" */
  lastOpenedMeetingId?: string | null;
  /** Starts the first recording from the empty state; the button is hidden when absent */
  onRecordFirstMeeting?: () => void;
}

export function Dashboard({ onSelectMeeting, activeMeeting, onOpenTranscript, onStopRecording, onStartInPerson, onStartOnline, onStartTour, onOpenRecordFlow, launcherMode, onLauncherModeChange, pairedDevice, deviceStatus = 'disconnected', onConnectDevice, onForgetDevice, onDisconnectDevice, onRecordWithDevice, devicePendingCount = 0, onSyncDevice, onViewAll, lastOpenedMeetingId, onRecordFirstMeeting }: DashboardProps) {
  const [query, setQuery] = useState('');
  // ?simulate=new-account previews a brand-new account with no meetings
  const [allMeetings] = useState(() => (isSimulated('new-account') ? [] : meetings));
  const isNewAccount = allMeetings.length === 0;
  const lastMeeting = lastOpenedMeetingId ? allMeetings.find((m) => m.id === lastOpenedMeetingId) : undefined;

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onViewAll?.(query.trim());
  };

  return (
    <div className="flex-1 overflow-y-auto bg-transparent p-4 sm:p-6 lg:p-8">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Good morning, Alex</h2>
          <p className="text-slate-500">Here's what's happening with your team today.</p>
        </div>
        {onStartTour && (
          <button
            onClick={onStartTour}
            data-tour-trigger
            className="shrink-0 inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-transparent text-sm font-bold text-slate-600 shadow-sm hover:text-[#0061FF] hover:border-blue-200 transition-colors"
          >
            <Icons.BookOpen size={16} aria-hidden="true" />
            Tutorial
          </button>
        )}
      </div>

      {pairedDevice && (
        <DeviceStatusCard
          device={pairedDevice}
          status={deviceStatus}
          onConnect={() => onConnectDevice?.()}
          onForget={() => onForgetDevice?.()}
          onDisconnect={() => onDisconnectDevice?.()}
          onRecord={() => onRecordWithDevice?.()}
          pendingCount={devicePendingCount}
          onSync={() => onSyncDevice?.()}
        />
      )}

      {activeMeeting && (
        <div className="mb-10 bg-gradient-to-r from-[#0061FF] to-[#3B82F6] rounded-3xl p-5 sm:p-8 text-white shadow-lg shadow-[#0061FF]/15 animate-in slide-in-from-top-4 duration-500 relative overflow-hidden group">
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

      {/* Hidden for now: meetings start from the + button in the bottom nav */}
      {false && !activeMeeting && (
        <MeetingLauncher
          onStartInPerson={onStartInPerson}
          onStartOnline={onStartOnline}
          onRecordMobile={onOpenRecordFlow}
          mode={launcherMode}
          onModeChange={onLauncherModeChange}
        />
      )}

      {/* Search jumps to My Meetings with the query applied */}
      <form role="search" onSubmit={submitSearch} className="relative mb-6">
        <Icons.Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search all meetings"
          placeholder="Search meetings, people, topics…"
          enterKeyHint="search"
          className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 shadow-sm rounded-xl text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-100/50 focus:border-blue-300 transition-all"
        />
      </form>

      {lastMeeting && (
        <section aria-labelledby="continue-heading" className="mb-8">
          <h3 id="continue-heading" className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2 px-1">
            Last viewed
          </h3>
          <button
            onClick={() => onSelectMeeting(lastMeeting.id)}
            className="w-full flex items-center gap-3 p-3.5 rounded-2xl bg-white shadow-sm text-left hover:shadow-md transition-shadow"
          >
            <span className="w-11 h-11 rounded-xl bg-blue-50 text-[#0061FF] flex items-center justify-center shrink-0">
              <Icons.FileText size={20} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-slate-800 truncate">{lastMeeting.meetingTitle}</span>
              <span className="block text-xs text-slate-500 truncate">
                {format(lastMeeting.date, 'MMM d')} · {lastMeeting.duration} · {lastMeeting.owner}
              </span>
            </span>
            <span className="shrink-0 text-xs font-bold text-[#0061FF]">View</span>
          </button>
        </section>
      )}

      <div data-tour="recent">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-slate-800">Recent Meetings</h3>
          {!isNewAccount && (
            <button onClick={() => onViewAll?.()} className="min-h-[44px] text-sm font-bold text-[#0061FF] hover:text-blue-700 bg-blue-50 px-3 py-2.5 rounded-lg transition-colors">View All</button>
          )}
        </div>

        {isNewAccount ? (
          <EmptyMeetings onRecord={onRecordFirstMeeting} />
        ) : (
          <div className="space-y-4">
            {allMeetings.slice(0, 3).map((meeting) => (
              <MeetingCard
                key={meeting.id}
                meeting={meeting}
                onClick={() => onSelectMeeting(meeting.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
