import React from 'react';
import { Icons } from './Icons';
import { PLAN_MAP, PlanId } from './plans';
import logo from '../../assets/logo.png';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
  planId?: PlanId;
  notificationCount?: number;
}

export function Sidebar({ activeTab, setActiveTab, isMobileOpen = false, onCloseMobile, planId = 'free', notificationCount = 0 }: SidebarProps) {
  const plan = PLAN_MAP[planId];
  const isPaid = planId !== 'free';
  
  const menuGroups = [
    {
      title: null,
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: <Icons.LayoutDashboard size={20} /> },
        { id: 'notifications', label: 'Notifications', icon: <Icons.Bell size={20} />, badge: notificationCount },
        { id: 'meetings', label: 'My Meetings', icon: <Icons.MessageSquare size={20} /> },
        { id: 'calendar', label: 'My Calendar', icon: <Icons.Calendar size={20} /> },
        { id: 'action-items', label: 'My Action Items', icon: <Icons.CheckCircle2 size={20} /> },
        { id: 'usage', label: 'Subscription & Usage', icon: <Icons.CreditCard size={20} /> },
        { id: 'apps', label: 'Linked Apps', icon: <Icons.Grid size={20} /> },
      ]
    },
    {
      title: 'Report & Analytics',
      items: [
        { id: 'analytics-dashboard', label: 'Dashboard', icon: <Icons.PieChart size={20} /> },
        { id: 'reports', label: 'Report', icon: <Icons.FileText size={20} /> },
        { id: 'billing', label: 'Billing Analytics', icon: <Icons.BarChart size={20} /> },
      ]
    },
    {
      title: 'Access Control',
      items: [
        { id: 'members', label: 'Member Management', icon: <Icons.Users size={20} /> },
        { id: 'roles', label: 'Role Management', icon: <Icons.Shield size={20} /> },
        { id: 'company', label: 'Company Management', icon: <Icons.Building size={20} /> },
      ]
    },
    {
      title: 'Meeting Governance',
      items: [
        { id: 'meeting-mgmt', label: 'Meeting Management', icon: <Icons.Video size={20} /> },
        { id: 'templates', label: 'Templates', icon: <Icons.LayoutTemplate size={20} /> },
        { id: 'storage', label: 'Recording & Storage', icon: <Icons.HardDrive size={20} /> },
      ]
    },
    {
      title: 'AI Management',
      items: [
        { id: 'ai-config', label: 'AI Configuration', icon: <Icons.Bot size={20} /> },
        { id: 'ai-analytics', label: 'AI Analytics', icon: <Icons.Activity size={20} /> },
      ]
    }
  ];

  // Free plan usage
  const freeMinutesUsed = 180;
  const freeMinutesTotal = 300;
  const minutesPct = Math.min((freeMinutesUsed / freeMinutesTotal) * 100, 100);

  const handleSelect = (id: string) => {
    setActiveTab(id);
    onCloseMobile?.();
  };

  return (
    <>
      {/* Mobile overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm z-30 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <div
        data-tour="nav"
        className={`
          fixed lg:static top-0 left-0 h-full w-64 bg-white/80 backdrop-blur-xl border-r border-white/50
          flex flex-col shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-40
          transition-transform duration-300
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0
        `}
      >
      <div className="p-6 flex items-center justify-between gap-3 flex-shrink-0">
        <div className="flex items-center h-10">
          <img src={logo} alt="Minutex" className="h-8 w-auto" />
        </div>
        <button
          onClick={onCloseMobile}
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100"
          aria-label="Close menu"
        >
          <Icons.X size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
        {menuGroups.map((group, groupIndex) => (
          <div key={groupIndex}>
            {group.title && (
              <h3 className="px-4 mb-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
                {group.title}
              </h3>
            )}
            <div className="space-y-2">
              {group.items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-bold transition-all duration-300 ${
                    activeTab === item.id
                        ? 'bg-gradient-to-r from-[#0061FF] to-[#3B82F6] text-white shadow-lg shadow-[#0061FF]/15 scale-[1.02]'
                        : 'text-slate-500 hover:bg-white hover:text-[#0061FF] hover:shadow-md hover:shadow-[#0061FF]/15'
                  }`}
                >
                  <div className={activeTab === item.id ? 'text-white' : ''}>
                     {item.icon}
                  </div>
                  <span className="flex-1 text-left">{item.label}</span>
                  {'badge' in item && item.badge ? (
                    <span
                      className={`min-w-[20px] h-5 px-1.5 flex items-center justify-center rounded-full text-[11px] font-bold ${
                        activeTab === item.id ? 'bg-white text-[#0061FF]' : 'bg-red-500 text-white'
                      }`}
                    >
                      {item.badge > 9 ? '9+' : item.badge}
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Pinned bottom: usage + upgrade CTA */}
      <div className="flex-shrink-0 p-4 pt-3 border-t border-white/50">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-[#0b1e4d] p-4 shadow-lg border border-slate-700/60">
          {/* Decorative glow */}
          <div className="absolute -top-8 -right-8 w-24 h-24 bg-[#0061FF]/30 rounded-full blur-2xl pointer-events-none"></div>

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-white/10 text-[10px] font-bold text-slate-200 uppercase tracking-wider">
                  {plan.name} Plan
                </span>
              </div>
              <Icons.Sparkles className="text-amber-400" size={16} />
            </div>

            {isPaid ? (
              /* Unlimited state — no progress bar */
              <div className="mb-4 flex items-center gap-2.5 rounded-xl bg-white/5 border border-white/10 px-3 py-2.5">
                <span className="w-8 h-8 rounded-lg bg-emerald-400/20 text-emerald-300 flex items-center justify-center shrink-0">
                  <Icons.Zap size={16} />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white leading-tight">Unlimited minutes</p>
                  <p className="text-[11px] text-slate-400 leading-tight">No limits on your plan</p>
                </div>
              </div>
            ) : (
              <>
                {/* Minutes usage */}
                <div className="mb-1 flex items-end justify-between">
                  <span className="text-xs font-medium text-slate-300">Meeting minutes</span>
                  <span className="text-xs font-bold text-white">
                    {freeMinutesUsed} <span className="text-slate-400 font-medium">/ {freeMinutesTotal}</span>
                  </span>
                </div>
                <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden mb-1">
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ease-out ${
                      minutesPct > 90 ? 'bg-red-400' : minutesPct > 75 ? 'bg-amber-400' : 'bg-gradient-to-r from-[#0061FF] to-[#60A5FA]'
                    }`}
                    style={{ width: `${minutesPct}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-400 mb-4">
                  {freeMinutesTotal - freeMinutesUsed} minutes left this month
                </p>
              </>
            )}

            <button
              onClick={() => handleSelect('usage')}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-[#0061FF] to-[#3B82F6] text-white rounded-xl text-sm font-bold hover:shadow-lg hover:shadow-[#0061FF]/15 hover:-translate-y-0.5 transition-all group"
            >
              <Icons.Zap className="text-amber-300 group-hover:scale-110 transition-transform" size={16} />
              <span>{isPaid ? 'Manage Plan' : 'Upgrade to Pro'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
