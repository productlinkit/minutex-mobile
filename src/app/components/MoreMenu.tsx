import React, { useState } from 'react';
import { Icons } from './Icons';
import { PLAN_MAP, PlanId } from './plans';

interface MoreMenuProps {
  onSelect: (tab: string) => void;
  planId?: PlanId;
  notificationCount?: number;
  /** Workspace admin tools are only shown to admins */
  isAdmin?: boolean;
  /** Paired Minutex recorder, if any */
  deviceName?: string | null;
  deviceStatus?: 'connected' | 'connecting' | 'disconnected';
  onAddDevice: () => void;
}

interface MenuItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

/** "More" tab: everything that isn't on the bottom nav. */
export function MoreMenu({
  onSelect,
  planId = 'free',
  notificationCount = 0,
  isAdmin = false,
  deviceName,
  deviceStatus = 'disconnected',
  onAddDevice,
}: MoreMenuProps) {
  const [showWorkspace, setShowWorkspace] = useState(false);
  const plan = PLAN_MAP[planId];
  const isPaid = planId !== 'free';

  const personal: MenuItem[] = [
    { id: 'notifications', label: 'Notifications', icon: <Icons.Bell size={18} />, badge: notificationCount },
    { id: 'action-items', label: 'My Action Items', icon: <Icons.CheckCircle2 size={18} /> },
    { id: 'usage', label: 'Subscription & Usage', icon: <Icons.CreditCard size={18} /> },
    { id: 'apps', label: 'Linked Apps', icon: <Icons.Grid size={18} /> },
  ];

  // Admin tooling most mobile users never need, grouped and collapsed
  const workspace: { title: string; items: MenuItem[] }[] = [
    {
      title: 'Report & Analytics',
      items: [
        { id: 'analytics-dashboard', label: 'Dashboard', icon: <Icons.PieChart size={18} /> },
        { id: 'reports', label: 'Report', icon: <Icons.FileText size={18} /> },
        { id: 'billing', label: 'Billing Analytics', icon: <Icons.BarChart size={18} /> },
      ],
    },
    {
      title: 'Access Control',
      items: [
        { id: 'members', label: 'Member Management', icon: <Icons.Users size={18} /> },
        { id: 'roles', label: 'Role Management', icon: <Icons.Shield size={18} /> },
        { id: 'company', label: 'Company Management', icon: <Icons.Building size={18} /> },
      ],
    },
    {
      title: 'Meeting Governance',
      items: [
        { id: 'meeting-mgmt', label: 'Meeting Management', icon: <Icons.Video size={18} /> },
        { id: 'templates', label: 'Templates', icon: <Icons.LayoutTemplate size={18} /> },
        { id: 'storage', label: 'Recording & Storage', icon: <Icons.HardDrive size={18} /> },
      ],
    },
    {
      title: 'AI Management',
      items: [
        { id: 'ai-config', label: 'AI Configuration', icon: <Icons.Bot size={18} /> },
        { id: 'ai-analytics', label: 'AI Analytics', icon: <Icons.Activity size={18} /> },
      ],
    },
  ];
  const workspaceCount = workspace.reduce((n, g) => n + g.items.length, 0);

  const renderList = (items: MenuItem[]) => (
    <div className="rounded-2xl bg-white shadow-sm divide-y divide-slate-100 overflow-hidden">
      {items.map((item) => (
        <button
          key={item.id}
          onClick={() => onSelect(item.id)}
          className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-slate-50 transition-colors"
        >
          <span className="w-8 h-8 rounded-lg bg-blue-50 text-[#0061FF] flex items-center justify-center shrink-0">
            {item.icon}
          </span>
          <span className="flex-1 text-sm font-bold text-slate-700">{item.label}</span>
          {item.badge ? (
            <span className="min-w-[20px] h-5 px-1.5 flex items-center justify-center rounded-full bg-red-500 text-white text-[11px] font-bold">
              <span className="sr-only">{item.badge} unread</span>
              <span aria-hidden="true">{item.badge > 9 ? '9+' : item.badge}</span>
            </span>
          ) : null}
          <Icons.ChevronRight size={16} className="text-slate-300 shrink-0" aria-hidden="true" />
        </button>
      ))}
    </div>
  );

  // Free plan usage (mock)
  const freeMinutesUsed = 180;
  const freeMinutesTotal = 300;
  const minutesPct = Math.min((freeMinutesUsed / freeMinutesTotal) * 100, 100);

  return (
    <div className="flex-1 overflow-y-auto px-4 pt-2 pb-8">
      <h2 className="text-2xl font-bold text-slate-800 mb-4">More</h2>

      {/* Plan + usage */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-[#0b1e4d] p-4 shadow-lg border border-slate-700/60 mb-6">
        <div className="absolute -top-8 -right-8 w-24 h-24 bg-[#0061FF]/30 rounded-full blur-2xl pointer-events-none" />
        <div className="relative">
          <div className="flex items-center justify-between mb-3">
            <span className="px-2 py-0.5 rounded-md bg-white/10 text-[10px] font-bold text-slate-200 uppercase tracking-wider">
              {plan.name} Plan
            </span>
            <Icons.Sparkles className="text-amber-400" size={16} />
          </div>

          {isPaid ? (
            <p className="mb-4 text-sm font-bold text-white">Unlimited minutes</p>
          ) : (
            <>
              <div className="mb-1 flex items-end justify-between">
                <span className="text-xs font-medium text-slate-300">Meeting minutes</span>
                <span className="text-xs font-bold text-white">
                  {freeMinutesUsed} <span className="text-slate-300 font-medium">/ {freeMinutesTotal}</span>
                </span>
              </div>
              <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden mb-1">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#0061FF] to-[#60A5FA]"
                  style={{ width: `${minutesPct}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-300 mb-4">
                {freeMinutesTotal - freeMinutesUsed} minutes left this month
              </p>
            </>
          )}

          <button
            onClick={() => onSelect(isPaid ? 'usage' : 'upgrade')}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-[#0061FF] to-[#3B82F6] text-white text-sm font-bold"
          >
            <Icons.Zap className="text-amber-300" size={16} />
            {isPaid ? 'Manage Plan' : 'Upgrade to Pro'}
          </button>
        </div>
      </div>

      <section className="mb-5">
        <h3 className="px-1 mb-2 text-xs font-bold text-slate-500 uppercase tracking-wider">Device</h3>
        <button
          onClick={onAddDevice}
          className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-white shadow-sm text-left hover:bg-slate-50 transition-colors"
        >
          <span className="w-8 h-8 rounded-lg bg-blue-50 text-[#0061FF] flex items-center justify-center shrink-0">
            <Icons.Bluetooth size={18} />
          </span>
          <span className="flex-1 min-w-0">
            <span className="block text-sm font-bold text-slate-700">Add device</span>
            <span className="block text-xs text-slate-500 truncate">
              {deviceName
                ? `${deviceName} · ${
                    deviceStatus === 'connected' ? 'Connected' : deviceStatus === 'connecting' ? 'Connecting…' : 'Not connected'
                  }`
                : 'Pair a Minutex recorder'}
            </span>
          </span>
          <Icons.ChevronRight size={16} className="text-slate-300 shrink-0" aria-hidden="true" />
        </button>
      </section>

      <section className="mb-5">
        <h3 className="px-1 mb-2 text-xs font-bold text-slate-500 uppercase tracking-wider">Personal</h3>
        {renderList(personal)}
      </section>

      {isAdmin && (
        <section className="mb-5">
          <h3 className="px-1 mb-2 text-xs font-bold text-slate-500 uppercase tracking-wider">Workspace</h3>
          <button
            onClick={() => setShowWorkspace((v) => !v)}
            aria-expanded={showWorkspace}
            aria-controls="workspace-tools"
            className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-white shadow-sm text-left hover:bg-slate-50 transition-colors"
          >
            <span className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
              <Icons.Building size={18} />
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-sm font-bold text-slate-700">Admin tools</span>
              <span className="block text-xs text-slate-500">Analytics, members, governance, AI · {workspaceCount} items</span>
            </span>
            <Icons.ChevronDown
              size={16}
              aria-hidden="true"
              className={`text-slate-400 shrink-0 transition-transform ${showWorkspace ? 'rotate-180' : ''}`}
            />
          </button>

          {showWorkspace && (
            <div id="workspace-tools" className="mt-4 space-y-4 animate-in fade-in slide-in-from-top-1 duration-200">
              {workspace.map((group) => (
                <div key={group.title}>
                  <h4 className="px-1 mb-2 text-[11px] font-bold text-slate-500 uppercase tracking-wider">{group.title}</h4>
                  {renderList(group.items)}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
