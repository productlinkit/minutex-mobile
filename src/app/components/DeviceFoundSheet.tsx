import React from 'react';
import { createPortal } from 'react-dom';
import { Icons } from './Icons';
import minutexNoteImage from '../../assets/minutex-note/2_minutex_layar_nyala.png';

interface DeviceFoundSheetProps {
  isOpen: boolean;
  deviceName: string;
  deviceId: string;
  /** Photo of the found model; defaults to the Minutex Note */
  image?: string;
  onConnect: () => void;
  onClose: () => void;
}

/** Bottom sheet shown when a device is found while scanning. */
export function DeviceFoundSheet({ isOpen, deviceName, deviceId, image = minutexNoteImage, onConnect, onClose }: DeviceFoundSheetProps) {
  if (!isOpen) return null;

  return createPortal(
    <div className="lg:hidden fixed inset-0 z-[1600] flex items-end" role="dialog" aria-modal="true">
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      />

      <div className="relative w-full rounded-t-3xl bg-white shadow-2xl pb-6 pt-3 px-5 animate-in slide-in-from-bottom duration-300">
        {/* Grab handle */}
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-200" />

        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[11px] font-bold uppercase tracking-wider mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Device found
            </span>
            <h3 className="text-lg font-bold text-slate-800 truncate">{deviceName}</h3>
            <p className="text-xs text-slate-400 truncate">{deviceId}</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors shrink-0"
          >
            <Icons.X size={18} />
          </button>
        </div>

        {/* Device preview */}
        <div className="h-56 flex items-center justify-center mb-5">
          <img
            src={image}
            alt={deviceName}
            className="h-full w-auto object-contain animate-in fade-in zoom-in-95 duration-500"
          />
        </div>

        <button
          onClick={onConnect}
          className="w-full py-3.5 rounded-xl bg-[#0061FF] text-white text-sm font-bold shadow-lg shadow-[#0061FF]/15 hover:bg-[#0052d6] transition-colors"
        >
          Connect
        </button>
        <button
          onClick={onClose}
          className="w-full mt-2 py-3 text-sm font-medium text-slate-500 hover:text-slate-700 transition-colors"
        >
          Not now
        </button>
      </div>
    </div>,
    document.body
  );
}
