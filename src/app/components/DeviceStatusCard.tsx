import React, { useEffect, useRef, useState } from 'react';
import { Icons } from './Icons';
import minutexNoteImage from '../../assets/minutex-note/2_minutex_layar_nyala.png';

export interface ConnectedDevice {
  name: string;
  id: string;
  /** Battery level, 0-100 */
  battery: number;
}

export type DeviceStatus = 'connected' | 'connecting' | 'disconnected';

interface DeviceStatusCardProps {
  device: ConnectedDevice;
  status: DeviceStatus;
  onConnect: () => void;
  onDisconnect: () => void;
  onForget: () => void;
  onRecord: () => void;
  /** Recordings on the device that aren't in the app yet */
  pendingCount?: number;
  onSync?: () => void;
}

/** Home-screen card for the paired Minutex recorder, connected or not. */
export function DeviceStatusCard({
  device,
  status,
  onConnect,
  onDisconnect,
  onForget,
  onRecord,
  pendingCount = 0,
  onSync,
}: DeviceStatusCardProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const isConnected = status === 'connected';
  const isConnecting = status === 'connecting';

  // Close the menu on any outside tap
  useEffect(() => {
    if (!isMenuOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setIsMenuOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [isMenuOpen]);

  const batteryColor =
    device.battery <= 15 ? 'text-red-500' : device.battery <= 30 ? 'text-amber-500' : 'text-slate-500';

  const runFromMenu = (action: () => void) => {
    setIsMenuOpen(false);
    action();
  };

  return (
    <div className="mb-6 rounded-2xl bg-white shadow-sm p-3 animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="flex items-center gap-3">
        <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center shrink-0 overflow-hidden">
          <img
            src={minutexNoteImage}
            alt=""
            className={`w-full h-full object-contain scale-125 mix-blend-multiply transition-opacity ${
              isConnected ? '' : 'opacity-50 grayscale'
            }`}
          />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-slate-800 truncate">{device.name}</p>
          <div className="mt-1 flex items-center gap-3 text-xs font-medium" aria-live="polite">
            {isConnected && (
              <>
                <span className="inline-flex items-center gap-1.5 text-emerald-600">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.8)]" />
                  Connected
                </span>
                <span className={`inline-flex items-center gap-1 ${batteryColor}`}>
                  <Icons.BatteryMedium size={14} />
                  {device.battery}%
                </span>
              </>
            )}
            {isConnecting && (
              <span className="inline-flex items-center gap-1.5 text-[#0061FF]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0061FF] animate-pulse" />
                Connecting…
              </span>
            )}
            {status === 'disconnected' && (
              <span className="inline-flex items-center gap-1.5 text-slate-400">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                Not connected
              </span>
            )}
          </div>
        </div>

        <div ref={menuRef} className="relative shrink-0">
          <button
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-label="Device options"
            aria-expanded={isMenuOpen}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <Icons.MoreVertical size={18} />
          </button>

          {isMenuOpen && (
            <div className="absolute right-0 top-full mt-1 z-20 w-44 rounded-xl bg-white border border-slate-100 shadow-xl py-1 animate-in fade-in zoom-in-95 duration-150">
              {isConnected && (
                <button
                  onClick={() => runFromMenu(onDisconnect)}
                  className="w-full flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Icons.Bluetooth size={16} className="text-slate-400" />
                  Disconnect
                </button>
              )}
              <button
                onClick={() => runFromMenu(onForget)}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <Icons.Trash2 size={16} />
                Forget device
              </button>
            </div>
          )}
        </div>
      </div>

      {isConnected && (
        <button
          onClick={onSync}
          className="mt-3 w-full flex items-center gap-3 rounded-xl bg-slate-50 hover:bg-slate-100 px-3 py-2.5 text-left transition-colors"
        >
          <span
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              pendingCount ? 'bg-blue-50 text-[#0061FF]' : 'bg-emerald-50 text-emerald-600'
            }`}
          >
            {pendingCount ? <Icons.RefreshCw size={16} /> : <Icons.Check size={16} />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold text-slate-800">
              {pendingCount
                ? `${pendingCount} new recording${pendingCount > 1 ? 's' : ''} on device`
                : 'All recordings synced'}
            </span>
            <span className="block text-xs text-slate-400">
              {pendingCount ? 'Sync to get transcripts and notes' : 'Nothing new on the device'}
            </span>
          </span>
          {pendingCount > 0 && (
            <span className="shrink-0 px-3 py-1.5 rounded-full bg-[#0061FF] text-white text-xs font-bold">Sync</span>
          )}
        </button>
      )}

      {isConnected ? (
        <button
          onClick={onRecord}
          className="mt-3 w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-red-500 text-white text-sm font-bold shadow-lg shadow-red-500/15 hover:bg-red-600 active:scale-[0.99] transition-all"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-white" />
          Record with {device.name}
        </button>
      ) : (
        <button
          onClick={onConnect}
          disabled={isConnecting}
          className="mt-3 w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0061FF] text-white text-sm font-bold shadow-lg shadow-[#0061FF]/15 hover:bg-[#0052d6] active:scale-[0.99] transition-all disabled:opacity-70 disabled:active:scale-100"
        >
          {isConnecting ? (
            <>
              <Icons.RefreshCw size={16} className="animate-spin" />
              Connecting to {device.name}…
            </>
          ) : (
            <>
              <Icons.Bluetooth size={16} />
              Connect
            </>
          )}
        </button>
      )}

      {status === 'disconnected' && (
        <p className="mt-2 text-center text-[11px] text-slate-400">
          Turn on your {device.name} and keep it nearby.
        </p>
      )}
    </div>
  );
}
