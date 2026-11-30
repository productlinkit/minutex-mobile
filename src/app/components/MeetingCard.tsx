import React from 'react';
import { Icons } from './Icons';
import { format } from 'date-fns';
import type { MeetingStatus } from '../data/mockData';
import { MindMapThumbnail } from './MindMapThumbnail';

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

/** Meeting category badge; every category uses the same blue style */
export const CATEGORY_BADGE = 'bg-blue-50 text-[#0061FF] border-blue-100';
export const CATEGORY_DOT = 'bg-[#0061FF]';

export const STATUS_CONFIG: Record<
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

  return (
    <article
      className="group relative flex flex-col gap-3 p-4 rounded-2xl bg-white border border-transparent shadow-[0_2px_10px_rgb(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:border-blue-100 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#0061FF] transition-all cursor-pointer"
    >
      {/* Top: project, status, title and meta */}
      <div>
          <div className="flex flex-wrap items-center gap-1.5 mb-2">
            {meeting.projectTitle && (
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-bold border ${CATEGORY_BADGE}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${CATEGORY_DOT}`}></span>
                {meeting.projectTitle}
              </span>
            )}
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border ${cfg.className}`}
            >
              <StatusIcon size={11} className={cfg.pulse ? 'animate-pulse' : ''} />
              {cfg.label}
            </span>
          </div>

          <h4 className="font-bold text-slate-800 group-hover:text-[#0061FF] transition-colors text-base leading-snug">
            {/* The title is the card's real control; its ::after stretches over the whole card */}
            <button
              type="button"
              onClick={onClick}
              className="block w-full truncate text-left focus:outline-none after:absolute after:inset-0 after:rounded-2xl after:content-['']"
            >
              {title}
            </button>
          </h4>

          {/* Meta line: date, time, duration and owner in one row */}
          <div className="flex items-center gap-1.5 mt-1 text-xs text-slate-400 font-medium whitespace-nowrap min-w-0">
            <Icons.Calendar size={12} className="text-slate-300 shrink-0" />
            <span>{format(meeting.date, 'MMM d, yyyy')}</span>
            <span className="text-slate-300">•</span>
            <span>{format(meeting.date, 'h:mm a')}</span>
            <span className="text-slate-300">•</span>
            <span>{meeting.duration}</span>
            {meeting.owner && (
              <>
                <span className="text-slate-300">•</span>
                <span className="truncate min-w-0">{meeting.owner}</span>
              </>
            )}
          </div>
      </div>

      {/* Short description with the mindmap thumbnail beside it */}
      <div className="flex items-start gap-3">
        {status === 'failed' ? (
          <p className="flex-1 min-w-0 text-sm text-red-500 leading-relaxed line-clamp-3">
            We couldn't generate notes for this meeting. Try re-processing the recording.
          </p>
        ) : status === 'processing' ? (
          <p className="flex-1 min-w-0 text-sm text-amber-600 leading-relaxed line-clamp-3">
            AI is transcribing and summarizing this meeting. Notes will be ready shortly…
          </p>
        ) : (
          <p className="flex-1 min-w-0 text-sm text-slate-500 leading-relaxed line-clamp-3">
            {meeting.summary}
          </p>
        )}

        {/* Mindmap thumbnail; a placeholder while notes aren't ready */}
        <div className="shrink-0 w-24 aspect-[4/3] rounded-xl overflow-hidden border border-slate-100 bg-white flex items-center justify-center">
          {status === 'completed' ? (
            <MindMapThumbnail
              seed={meeting.id}
              className="w-full h-full p-1 group-hover:scale-105 transition-transform duration-500"
            />
          ) : status === 'processing' ? (
            <Icons.Sparkles size={20} className="text-amber-400 animate-pulse" />
          ) : (
            <Icons.Network size={20} className="text-slate-300" />
          )}
        </div>
      </div>

      {/* Bottom: participants + info chips */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex -space-x-2">
          {meeting.participants.slice(0, 4).map((p, i) => (
            <div
              key={i}
              className="w-7 h-7 rounded-full bg-slate-200 border-2 border-white flex items-center justify-center text-[10px] font-bold text-slate-600"
              title={p}
            >
              {p.charAt(0)}
            </div>
          ))}
          {meeting.participants.length > 4 && (
            <div className="w-7 h-7 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-slate-500">
              +{meeting.participants.length - 4}
            </div>
          )}
        </div>

        {status === 'completed' && (
          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-50 border border-slate-100 text-xs font-bold text-slate-600"
              title="Action items"
            >
              <Icons.CheckCircle2 size={13} className="text-emerald-500" />
              {meeting.actionItemsCount ?? 0}
            </span>
            <span
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-50 border border-slate-100 text-xs font-bold text-slate-600"
              title="Attached files"
            >
              <Icons.FileText size={13} className="text-[#0061FF]" />
              {meeting.filesCount ?? 0}
            </span>
          </div>
        )}
      </div>
    </article>
  );
}
