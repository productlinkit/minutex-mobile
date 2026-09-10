import React from 'react';
import { Icons } from './Icons';

interface NotificationItem {
  id: string;
  title: string;
  item: string;
  meeting: string;
  time: string;
  unread: boolean;
}

const NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: 'New action item assigned to you',
    item: 'test 2',
    meeting: 'Q4 Product Planning',
    time: '1d ago',
    unread: true,
  },
  {
    id: 'n2',
    title: 'New action item assigned to you',
    item: 'tes',
    meeting: 'Weekly Product Sync',
    time: '1d ago',
    unread: true,
  },
  {
    id: 'n3',
    title: 'New action item assigned to you',
    item: 'Weekly Update',
    meeting: 'Product Meeting',
    time: '2d ago',
    unread: false,
  },
];

export function Notifications() {
  return (
    <div className="flex-1 overflow-y-auto bg-transparent p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-1">Notifications</h2>
        <p className="text-slate-500">You're all caught up</p>
      </div>

      {/* List */}
      <div className="space-y-3">
        {NOTIFICATIONS.map((n) => (
          <div
            key={n.id}
            className="flex items-start gap-4 bg-white/60 backdrop-blur-xl border border-white/60 rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgb(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:border-blue-100 transition-all"
          >
            <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500 shrink-0">
              <Icons.CheckCircle2 size={20} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="font-bold text-slate-800">{n.title}</p>
                {n.unread && <span className="w-2 h-2 rounded-full bg-[#0061FF] shrink-0"></span>}
              </div>
              <p className="text-sm text-slate-500 mt-0.5 truncate">
                {n.item} · from <span className="font-medium text-slate-600">"{n.meeting}"</span>
              </p>
              <p className="text-xs text-slate-400 mt-1">{n.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
