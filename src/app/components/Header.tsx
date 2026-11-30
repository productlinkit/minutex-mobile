import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Icons } from './Icons';
import { ImageWithFallback } from './figma/ImageWithFallback';
import logo from '../../assets/logo.png';

interface HeaderProps {
  onInsertLink: () => void;
  onRecordMeeting: () => void;
  onOpenProfile: () => void;
  onAddDevice?: () => void;
  onLogout?: () => void;
}

export function Header({ onInsertLink, onRecordMeeting, onOpenProfile, onAddDevice, onLogout }: HeaderProps) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const avatarRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  // The menu is portaled to body, so it is positioned against the avatar.
  const [menuPos, setMenuPos] = useState({ top: 0, right: 16 });

  const placeMenu = () => {
    const rect = avatarRef.current?.getBoundingClientRect();
    if (!rect) return;
    setMenuPos({
      top: rect.bottom + 8,
      right: Math.max(16, window.innerWidth - rect.right),
    });
  };

  const toggleProfile = () => {
    if (!isProfileOpen) placeMenu();
    setIsProfileOpen((open) => !open);
  };

  // Close on click outside / Escape, and keep the menu anchored while the
  // page scrolls or resizes.
  useEffect(() => {
    if (!isProfileOpen) return;

    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (menuRef.current?.contains(target) || avatarRef.current?.contains(target)) return;
      setIsProfileOpen(false);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsProfileOpen(false);
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', placeMenu);
    // capture phase so scrolling inside the main content area is caught too
    window.addEventListener('scroll', placeMenu, true);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', placeMenu);
      window.removeEventListener('scroll', placeMenu, true);
    };
  }, [isProfileOpen]);

  const openLogoutConfirm = () => {
    setIsProfileOpen(false);
    setIsLogoutOpen(true);
  };

  const confirmLogout = () => {
    setIsLogoutOpen(false);
    onLogout?.();
  };

  return (
    <div className="h-20 lg:h-24 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 shrink-0 z-10 sticky top-0">
      <img src={logo} alt="Minutex" className="h-7 w-auto shrink-0" />

      <div className="flex items-center gap-2 sm:gap-3 lg:gap-4 lg:ml-6">
        {/* Add device */}
        <button
          data-tour="add-device"
          onClick={onAddDevice}
          className="flex items-center gap-1.5 h-11 pl-3 pr-4 rounded-2xl bg-white border border-transparent text-sm font-bold text-slate-700 shadow-[0_2px_10px_rgb(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:border-blue-100 hover:text-[#0061FF] transition-all duration-300"
        >
          <Icons.Plus size={18} className="text-[#0061FF]" />
          Add Device
        </button>

        <div className="hidden lg:block h-10 w-px bg-slate-200 mx-2"></div>

        {/* Profile Dropdown */}
        <div className="relative">
            <button
                data-tour="profile"
                ref={avatarRef}
                onClick={toggleProfile}
                aria-label="Account menu, Alex Morgan"
                aria-haspopup="menu"
                aria-expanded={isProfileOpen}
                className="w-11 h-11 rounded-2xl bg-white p-1 shadow-[0_2px_10px_rgb(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] cursor-pointer transition-shadow"
            >
               <div className="w-full h-full rounded-xl overflow-hidden border border-white/50">
                 <ImageWithFallback 
                    src="https://images.unsplash.com/photo-1758518731296-20e24e58846f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzbWlsaW5nJTIwbWFuJTIwaW4lMjBzdWl0JTIwb2ZmaWNlfGVufDF8fHx8MTc2ODk3MDM5MHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                    alt=""
                    className="w-full h-full object-cover"
                 />
               </div>
            </button>

            {isProfileOpen && createPortal(
                <div
                    ref={menuRef}
                    role="menu"
                    style={{ top: menuPos.top, right: menuPos.right }}
                    className="fixed w-56 max-w-[calc(100vw-2rem)] bg-white/90 backdrop-blur-xl rounded-2xl shadow-[0_4px_30px_rgba(0,0,0,0.1)] border border-white/50 py-2 z-[1000] animate-in fade-in zoom-in-95 duration-200">
                    <div className="px-4 py-3 border-b border-gray-100 mb-1">
                        <p className="text-sm font-bold text-gray-900">Alex (You)</p>
                        <p className="text-xs text-gray-500 truncate">alex@minutex.ai</p>
                    </div>
                    <button 
                        onClick={() => {
                            onOpenProfile();
                            setIsProfileOpen(false);
                        }}
                        className="w-full text-left px-4 py-2.5 text-sm text-gray-600 hover:bg-blue-50 hover:text-[#0061FF] transition-colors flex items-center gap-3"
                    >
                        <Icons.User size={16} />
                        My Profile
                    </button>
                     <div className="my-1 border-t border-gray-100"></div>
                    <button
                        onClick={openLogoutConfirm}
                        className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-3 rounded-b-xl"
                    >
                        <Icons.LogOut size={16} />
                        Logout
                    </button>
                </div>,
                document.body
            )}
        </div>
      </div>

      {/* Logout Confirmation Modal (portaled to body to avoid stacking context issues) */}
      {isLogoutOpen && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setIsLogoutOpen(false)}
          />
          <div className="relative w-full max-w-sm bg-white rounded-3xl border border-white/60 shadow-2xl p-6 text-center animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
              <div className="w-11 h-11 rounded-full bg-red-100 text-red-500 flex items-center justify-center">
                <Icons.LogOut size={20} />
              </div>
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-1.5">Log out of Minutex?</h3>
            <p className="text-sm text-slate-500 mb-6">
              You'll need to sign in again to access your meetings and account.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setIsLogoutOpen(false)}
                className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-50 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={confirmLogout}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-red-500 text-white text-sm font-bold shadow-lg shadow-red-500/15 hover:bg-red-600 transition-all"
              >
                <Icons.LogOut size={15} />
                Log Out
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
