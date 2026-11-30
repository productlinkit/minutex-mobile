import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'sonner';
import { Icons } from './Icons';
import type { ConnectedDevice } from './DeviceStatusCard';
import minutexNoteImage from '../../assets/minutex-note/2_minutex_layar_nyala.png';

/** A recording stored on the device that hasn't been copied to the app yet. */
export interface DeviceRecording {
  id: string;
  title: string;
  date: Date;
  seconds: number;
  sizeMb: number;
}

// Simulated transfer speed (MB per second) and progress tick
const TRANSFER_MB_PER_SEC = 0.9;
const TICK_MS = 100;

// list -> syncing -> done
type Phase = 'list' | 'syncing' | 'done';

interface DeviceSyncFlowProps {
  isOpen: boolean;
  device: ConnectedDevice;
  /** Recordings still on the device */
  recordings: DeviceRecording[];
  onClose: () => void;
  /** Called as each recording finishes copying, so a stopped sync keeps what it already got. */
  onSynced: (recording: DeviceRecording) => void;
  /** Open a synced recording's notes */
  onOpenRecording: (recording: DeviceRecording) => void;
}

const formatDuration = (total: number) => {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
};

const formatDate = (date: Date) =>
  date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) +
  ' · ' +
  date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

/** Full-screen flow that copies recordings from the Minutex recorder into the app. */
export function DeviceSyncFlow({ isOpen, device, recordings, onClose, onSynced, onOpenRecording }: DeviceSyncFlowProps) {
  const [phase, setPhase] = useState<Phase>('list');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  // The batch being synced, frozen when sync starts
  const [queue, setQueue] = useState<DeviceRecording[]>([]);
  const [doneIds, setDoneIds] = useState<string[]>([]);
  const [currentPct, setCurrentPct] = useState(0);
  const callbacks = useRef({ onSynced });
  callbacks.current = { onSynced };

  // Every open starts on the list with everything selected
  useEffect(() => {
    if (!isOpen) return;
    setPhase('list');
    setSelected(new Set(recordings.map((r) => r.id)));
    setQueue([]);
    setDoneIds([]);
    setCurrentPct(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const current = phase === 'syncing' ? queue[doneIds.length] : undefined;

  // Copy the queue one recording at a time
  useEffect(() => {
    if (!current) return;
    const step = (100 / (current.sizeMb / TRANSFER_MB_PER_SEC)) * (TICK_MS / 1000);
    let pct = 0;
    setCurrentPct(0);
    const id = window.setInterval(() => {
      pct = Math.min(pct + step, 100);
      setCurrentPct(pct);
      if (pct >= 100) {
        window.clearInterval(id);
        callbacks.current.onSynced(current);
        setDoneIds((ids) => [...ids, current.id]);
      }
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [current]);

  // Whole batch copied
  useEffect(() => {
    if (phase === 'syncing' && queue.length && doneIds.length === queue.length) setPhase('done');
  }, [phase, doneIds.length, queue.length]);

  if (!isOpen) return null;

  const rows = phase === 'list' ? recordings : queue;
  const selectedCount = recordings.filter((r) => selected.has(r.id)).length;
  const selectedMb = recordings.filter((r) => selected.has(r.id)).reduce((sum, r) => sum + r.sizeMb, 0);
  const allSelected = recordings.length > 0 && selectedCount === recordings.length;
  const overallPct = queue.length ? ((doneIds.length + currentPct / 100) / queue.length) * 100 : 0;

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(recordings.map((r) => r.id)));

  const startSync = () => {
    const batch = recordings.filter((r) => selected.has(r.id));
    if (!batch.length) return;
    setQueue(batch);
    setDoneIds([]);
    setPhase('syncing');
  };

  // Stopping keeps the recordings already copied
  const stopSync = () => {
    toast.info(
      doneIds.length
        ? `Sync stopped. ${doneIds.length} of ${queue.length} recordings synced.`
        : 'Sync stopped'
    );
    setPhase(doneIds.length ? 'done' : 'list');
    if (!doneIds.length) setQueue([]);
  };

  const finish = () => {
    if (phase === 'done' && doneIds.length) {
      toast.success(`${doneIds.length} recording${doneIds.length > 1 ? 's' : ''} synced from ${device.name}`);
    }
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[1500] bg-white flex flex-col animate-in fade-in slide-in-from-right-4 duration-200"
      role="dialog"
      aria-modal="true"
      aria-label="Sync recordings"
    >
      {/* Top bar */}
      <div className="flex items-center gap-2 px-3 pt-4 pb-2 shrink-0">
        <button
          onClick={phase === 'syncing' ? stopSync : finish}
          aria-label="Back"
          className="p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <Icons.ChevronLeft size={26} />
        </button>
        <div className="flex-1" />
        <span className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full bg-slate-100 text-xs font-bold text-slate-600">
          <img src={minutexNoteImage} alt="" className="w-6 h-6 object-contain mix-blend-multiply scale-125" />
          {device.name}
          <span className="inline-flex items-center gap-0.5 font-medium text-slate-400">
            <Icons.BatteryMedium size={13} />
            {device.battery}%
          </span>
        </span>
      </div>

      <div className="px-5 shrink-0">
        <h1 className="text-[28px] font-bold text-slate-900 tracking-tight mt-2">
          {phase === 'list' ? 'Sync recordings' : phase === 'syncing' ? 'Syncing…' : 'Sync complete'}
        </h1>
        <p className="mt-1 text-sm text-slate-500" aria-live="polite">
          {phase === 'list' &&
            (recordings.length
              ? `${recordings.length} recording${recordings.length > 1 ? 's' : ''} on your ${device.name} not in the app yet.`
              : `Everything on your ${device.name} is already in the app.`)}
          {phase === 'syncing' &&
            `Copying ${Math.min(doneIds.length + 1, queue.length)} of ${queue.length}. Keep the device nearby.`}
          {phase === 'done' &&
            `${doneIds.length} recording${doneIds.length > 1 ? 's' : ''} copied. Notes are ready to view.`}
        </p>

        {phase === 'syncing' && (
          <div className="mt-4 h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0061FF] transition-[width] duration-100"
              style={{ width: `${overallPct}%` }}
            />
          </div>
        )}

        {phase === 'list' && recordings.length > 0 && (
          <button
            onClick={toggleAll}
            className="mt-4 text-sm font-bold text-[#0061FF]"
          >
            {allSelected ? 'Deselect all' : 'Select all'}
          </button>
        )}
      </div>

      {/* Recordings */}
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {phase === 'list' && recordings.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center pb-16">
            <span className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <Icons.CheckCircle2 size={30} />
            </span>
            <p className="font-bold text-slate-800">All caught up</p>
            <p className="text-sm text-slate-500 mt-1 max-w-[16rem]">
              New recordings made on the device will show up here.
            </p>
          </div>
        )}

        <ul className="space-y-2.5">
          {rows.map((rec) => {
            const isDone = doneIds.includes(rec.id);
            const isCurrent = current?.id === rec.id;
            const isChecked = selected.has(rec.id);
            const meta = (
              <p className="text-xs text-slate-400 mt-0.5">
                {formatDate(rec.date)} · {formatDuration(rec.seconds)} · {rec.sizeMb.toFixed(1)} MB
              </p>
            );

            if (phase === 'list') {
              return (
                <li key={rec.id}>
                  <label className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3.5 cursor-pointer has-[:checked]:border-[#0061FF] has-[:checked]:bg-blue-50/40 transition-colors">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggle(rec.id)}
                      className="w-5 h-5 accent-[#0061FF] shrink-0"
                    />
                    <span className="w-10 h-10 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
                      <Icons.FileAudio size={18} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold text-slate-800 truncate">{rec.title}</span>
                      {meta}
                    </span>
                  </label>
                </li>
              );
            }

            return (
              <li key={rec.id} className="rounded-2xl border border-slate-200 p-3.5">
                <div className="flex items-center gap-3">
                  <span
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isDone ? 'bg-emerald-50 text-emerald-600' : isCurrent ? 'bg-blue-50 text-[#0061FF]' : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {isDone ? (
                      <Icons.Check size={18} />
                    ) : isCurrent ? (
                      <span className="w-4 h-4 border-2 border-blue-200 border-t-[#0061FF] rounded-full animate-spin" />
                    ) : (
                      <Icons.FileAudio size={18} />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-800 truncate">{rec.title}</p>
                    {meta}
                  </div>
                  {isDone && phase === 'done' && (
                    <button
                      onClick={() => onOpenRecording(rec)}
                      className="shrink-0 px-3 py-1.5 rounded-full bg-blue-50 text-[#0061FF] text-xs font-bold"
                    >
                      View notes
                    </button>
                  )}
                  {isDone && phase === 'syncing' && (
                    <span className="shrink-0 text-xs font-bold text-emerald-600">Synced</span>
                  )}
                  {isCurrent && (
                    <span className="shrink-0 text-xs font-bold text-[#0061FF] tabular-nums">
                      {Math.floor(currentPct)}%
                    </span>
                  )}
                  {!isDone && !isCurrent && phase === 'syncing' && (
                    <span className="shrink-0 text-xs font-medium text-slate-400">Waiting</span>
                  )}
                  {!isDone && phase === 'done' && (
                    <span className="shrink-0 text-xs font-medium text-slate-400">Not synced</span>
                  )}
                </div>
                {isCurrent && (
                  <div className="mt-3 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full bg-[#0061FF]" style={{ width: `${currentPct}%` }} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Actions */}
      <div className="shrink-0 px-5 pt-3 pb-6 border-t border-slate-100">
        {phase === 'list' && recordings.length > 0 && (
          <>
            <button
              onClick={startSync}
              disabled={!selectedCount}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#0061FF] text-white text-sm font-bold shadow-lg shadow-[#0061FF]/15 hover:bg-[#0052d6] disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none transition-colors"
            >
              <Icons.RefreshCw size={16} />
              {selectedCount
                ? `Sync ${selectedCount} recording${selectedCount > 1 ? 's' : ''} · ${selectedMb.toFixed(1)} MB`
                : 'Select recordings to sync'}
            </button>
            <p className="mt-2 text-center text-[11px] text-slate-400">
              Recordings stay on the device after syncing.
            </p>
          </>
        )}
        {phase === 'list' && recordings.length === 0 && (
          <button onClick={finish} className="w-full py-3.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-bold">
            Back to home
          </button>
        )}
        {phase === 'syncing' && (
          <button
            onClick={stopSync}
            className="w-full py-3.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-50"
          >
            Stop sync
          </button>
        )}
        {phase === 'done' && (
          <button
            onClick={finish}
            className="w-full py-3.5 rounded-xl bg-[#0061FF] text-white text-sm font-bold shadow-lg shadow-[#0061FF]/15 hover:bg-[#0052d6]"
          >
            Done
          </button>
        )}
      </div>
    </div>,
    document.body
  );
}
