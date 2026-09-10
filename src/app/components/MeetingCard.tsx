import React from 'react';
import { Icons } from './Icons';
import { format } from 'date-fns';
import type { MeetingStatus } from '../data/mockData';
import mindmapImage from '../../imports/image-2.png';

interface Meeting {
  id: string;
  title?: string;
  meetingTitle?: string;
  projectTitle?: string;
  date: Date;
  duration: string;
  participants: string[];
  owner?: string;
  summary?: string;
  status?: MeetingStatus;
  actionItemsCount?: number;
  filesCount?: number;
}

interface MeetingCardProps {
  meeting: Meeting;
  onClick: () => void;
}

const PROJECT_CONFIG: Record<string, { className: string; dot: string }> = {
  'Weekly Meeting': { className: 'bg-blue-50 text-blue-700 border-blue-100', dot: 'bg-blue-500' },
  'Minutex Product': { className: 'bg-violet-50 text-violet-700 border-violet-100', dot: 'bg-violet-500' },
  'Lulladream Product': { className: 'bg-teal-50 text-teal-700 border-teal-100', dot: 'bg-teal-500' },
};
const DEFAULT_PROJECT = { className: 'bg-slate-50 text-slate-600 border-slate-100', dot: 'bg-slate-400' };

const STATUS_CONFIG: Record<
  MeetingStatus,
  { label: string; className: string; dot: string; Icon: React.ElementType; pulse?: boolean }
> = {
  completed: {
    label: 'Completed',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    dot: 'bg-emerald-500',
    Icon: Icons.CheckCircle2,
  },
  processing: {
    label: 'Generating Notes',
    className: 'bg-amber-50 text-amber-700 border-amber-100',
    dot: 'bg-amber-500',
    Icon: Icons.Sparkles,
    pulse: true,
  },
  failed: {
    label: 'Failed',
    className: 'bg-red-50 text-red-600 border-red-100',
    dot: 'bg-red-500',
    Icon: Icons.X,
  },
};

export function MeetingCard({ meeting, onClick }: MeetingCardProps) {
  const title = meeting.meetingTitle || meeting.title || 'Untitled Meeting';
  const status = meeting.status || 'completed';
  const cfg = STATUS_CONFIG[status];
  const StatusIcon = cfg.Icon;
  const projectCfg = meeting.projectTitle
    ? PROJECT_CONFIG[meeting.projectTitle] || DEFAULT_PROJECT
    : null;

  return (
    <div
      onClick={onClick}
      className="group flex items-stretch gap-5 p-5 rounded-2xl bg-white border border-transparent shadow-[0_2px_10px_rgb(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:border-blue-100 transition-all cursor-pointer"
    >
      <div className="flex flex-col gap-4 flex-1 min-w-0">
      {/* Top: identity + status */}
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          {projectCfg && (
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 mb-2 rounded-full text-[11px] font-bold border ${projectCfg.className}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${projectCfg.dot}`}></span>
              {meeting.projectTitle}
            </span>
          )}
          <div className="flex items-start justify-between gap-3">
            <h4 className="font-bold text-slate-800 group-hover:text-[#0061FF] transition-colors text-lg leading-snug truncate">
              {title}
            </h4>
            <span
              className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${cfg.className}`}
            >
              <StatusIcon size={12} className={cfg.pulse ? 'animate-pulse' : ''} />
              {cfg.label}
            </span>
          </div>

          {/* Meta line */}
          <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-slate-400 mt-1.5 font-medium">
            <span className="flex items-center gap-1">
              <Icons.Calendar size={12} className="text-slate-300" />
              {format(meeting.date, 'MMM d, yyyy')}
            </span>
            <span className="text-slate-300">•</span>
            <span className="flex items-center gap-1">
              <Icons.Clock size={12} className="text-slate-300" />
              {format(meeting.date, 'h:mm a')}
            </span>
            <span className="text-slate-300">•</span>
            <span>{meeting.duration}</span>
            {meeting.owner && (
              <>
                <span className="text-slate-300">•</span>
                <span className="flex items-center gap-1">
                  <Icons.User size={12} className="text-slate-300" />
                  {meeting.owner}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Summary snippet */}
      {status === 'failed' ? (
        <p className="text-sm text-red-500 leading-relaxed line-clamp-2">
          We couldn't generate notes for this meeting. Try re-processing the recording.
        </p>
      ) : status === 'processing' ? (
        <p className="text-sm text-amber-600 leading-relaxed">
          AI is transcribing and summarizing this meeting. Notes will be ready shortly…
        </p>
      ) : (
        meeting.summary && (
          <p className="text-sm text-slate-500 leading-relaxed line-clamp-2">{meeting.summary}</p>
        )
      )}

      {/* Bottom: participants + info chips */}
      <div className="flex items-center justify-between gap-4 pt-1">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex -space-x-2.5">
            {meeting.participants.slice(0, 4).map((p, i) => (
              <div
                key={i}
                className="w-8 h-8 rounded-full bg-slate-200 border-2 border-white flex items-center justify-center text-[11px] font-bold text-slate-600 shadow-sm"
                title={p}
              >
                {p.charAt(0)}
              </div>
            ))}
            {meeting.participants.length > 4 && (
              <div className="w-8 h-8 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[11px] font-bold text-slate-500 shadow-sm">
                +{meeting.participants.length - 4}
              </div>
            )}
          </div>
          <span className="text-xs text-slate-400 font-medium hidden sm:inline">
            {meeting.participants.length} participants
          </span>
        </div>

        <div className="flex items-center gap-2">
          {status === 'completed' && (
            <>
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-100 text-xs font-bold text-slate-600"
                title="Action items"
              >
                <Icons.CheckCircle2 size={14} className="text-emerald-500" />
                {meeting.actionItemsCount ?? 0}
              </span>
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-100 text-xs font-bold text-slate-600"
                title="Attached files"
              >
                <Icons.FileText size={14} className="text-[#0061FF]" />
                {meeting.filesCount ?? 0}
              </span>
            </>
          )}
        </div>
      </div>
      </div>

      {/* Right: mindmap thumbnail */}
      {status === 'completed' && (
        <div className="hidden sm:block shrink-0 w-44 lg:w-56 self-center aspect-video rounded-xl overflow-hidden border border-slate-100 bg-slate-50">
          <img
            src={mindmapImage}
            alt="Meeting mindmap"
            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
          />
        </div>
      )}
    </div>
  );
}
