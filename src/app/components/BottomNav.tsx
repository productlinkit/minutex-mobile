import React from 'react';
import { Icons } from './Icons';

export type BottomNavTab = 'dashboard' | 'meetings' | 'calendar' | 'more';

type NavItem = { id: BottomNavTab; label: string; icon: React.ComponentType<{ size?: number; strokeWidth?: number }> };

const LEFT: NavItem[] = [
  { id: 'dashboard', label: 'Home', icon: Icons.Home },
  { id: 'meetings', label: 'My Meetings', icon: Icons.MessageSquare },
];
const RIGHT: NavItem[] = [
  { id: 'calendar', label: 'Calendar', icon: Icons.Calendar },
  { id: 'more', label: 'More', icon: Icons.MoreHorizontal },
];

interface BottomNavProps {
  /** Highlighted tab, or null when the current page isn't one of them */
  active: BottomNavTab | null;
  onSelect: (tab: BottomNavTab) => void;
  /** Center button: start a new meeting */
  onNewMeeting: () => void;
  /** Shows a dot on More, where notifications live */
  hasUnread?: boolean;
}

/** Fixed tab bar at the bottom of the phone screen, with a raised "new meeting" button in the middle. */
export function BottomNav({ active, onSelect, onNewMeeting, hasUnread = false }: BottomNavProps) {
  const renderItem = ({ id, label, icon: Icon }: NavItem) => {
    const isActive = active === id;
    return (
      <li key={id}>
        <button
          onClick={() => onSelect(id)}
          aria-current={isActive ? 'page' : undefined}
          aria-label={id === 'more' && hasUnread ? 'More, unread notifications' : label}
          className={`w-full flex flex-col items-center gap-1 pt-2.5 pb-2 text-[11px] font-bold transition-colors ${
            isActive ? 'text-[#0061FF]' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <span className="relative">
            <Icon size={22} strokeWidth={isActive ? 2.4 : 2} />
            {id === 'more' && hasUnread && (
              <span className="absolute -top-0.5 -right-1 w-2.5 h-2.5 rounded-full bg-red-500 border-2 border-white" />
            )}
          </span>
          <span className="whitespace-nowrap">{label}</span>
        </button>
      </li>
    );
  };

  return (
    <nav
      data-tour="nav"
      aria-label="Main"
      className="relative shrink-0 border-t border-slate-200/70 bg-white/90 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="grid grid-cols-5 items-end">
        {LEFT.map(renderItem)}
        <li className="relative self-stretch">
          <div className="absolute left-1/2 -top-9 -translate-x-1/2">
          <button
            data-tour="new-meeting"
            onClick={onNewMeeting}
            aria-label="New meeting"
            className="group relative block w-16 h-16 rounded-full motion-safe:animate-[fab-float_3s_ease-in-out_infinite]"
          >
            {/* Soft pulsing halo behind the button */}
            <span className="absolute inset-0 rounded-full bg-[#0061FF]/30 motion-safe:animate-[fab-pulse_2.4s_ease-out_infinite]" />
            <span className="absolute inset-0 rounded-full bg-[#0061FF]/20 motion-safe:animate-[fab-pulse_2.4s_ease-out_1.2s_infinite]" />
            <span className="relative w-full h-full rounded-full bg-gradient-to-br from-[#0061FF] to-[#3B82F6] text-white flex items-center justify-center shadow-xl shadow-[#0061FF]/40 ring-4 ring-white group-hover:brightness-110 group-active:scale-90 transition-all duration-200">
              <Icons.Plus
                size={28}
                strokeWidth={2.5}
                className="transition-transform duration-300 group-hover:rotate-90 group-active:rotate-90"
              />
            </span>
          </button>
          </div>
        </li>
        {RIGHT.map(renderItem)}
      </ul>
    </nav>
  );
}
