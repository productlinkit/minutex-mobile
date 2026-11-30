import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'sonner';
import { Icons } from './Icons';
import type { ConnectedDevice } from './DeviceStatusCard';
import type { RecordingInfo } from './MeetingDetail';
import minutexNoteImage from '../../assets/minutex-note/2_minutex_layar_nyala.png';

// Recording source name when no device is used
const MIC_SOURCE = 'Phone microphone';

// Bars in the live waveform
const BAR_COUNT = 36;
// How long the "starting on device" handshake takes
const STARTING_MS = 1200;
// Simulated transfer of the audio from the device to the app
const TRANSFER_MS = 3200;
// Simulated "generating notes" step before handing over to the meeting page
const GENERATING_MS = 1600;

// starting -> recording <-> paused -> review -> transferring -> generating
type Phase = 'starting' | 'recording' | 'paused' | 'review' | 'transferring' | 'generating';

interface DeviceRecordFlowProps {
  isOpen: boolean;
  /** Recorder to use; without one the phone's own microphone records. */
  device?: ConnectedDevice | null;
  onClose: () => void;
  /** Called after the notes are generated, with what was recorded. */
  onFinished: (recording: RecordingInfo) => void;
}

const formatTime = (total: number) => {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':');
};

const defaultTitle = () => {
  const now = new Date();
  const date = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return `Meeting ${date}, ${time}`;
};

const quietBars = () => Array.from({ length: BAR_COUNT }, () => 0.08);

/** Full-screen recording, on a connected Minutex recorder or the phone's microphone. */
export function DeviceRecordFlow({ isOpen, device, onClose, onFinished }: DeviceRecordFlowProps) {
  const [phase, setPhase] = useState<Phase>('starting');
  // Short label for the meeting page's Source field
  const sourceName = device?.name ?? 'Microphone';
  const [seconds, setSeconds] = useState(0);
  const [bars, setBars] = useState<number[]>(quietBars);
  const [highlights, setHighlights] = useState<number[]>([]);
  const [title, setTitle] = useState('');
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [transferPct, setTransferPct] = useState(0);
  const secondsRef = useRef(0);
  // Latest callbacks, so parent re-renders don't restart the timers below
  const callbacks = useRef({ onClose, onFinished });
  callbacks.current = { onClose, onFinished };

  // Fresh session every time the flow opens
  useEffect(() => {
    if (!isOpen) return;
    setPhase('starting');
    setSeconds(0);
    secondsRef.current = 0;
    setBars(quietBars());
    setHighlights([]);
    setTitle(defaultTitle());
    setConfirmDiscard(false);
    setTransferPct(0);
  }, [isOpen]);

  // The device takes a moment to start recording
  useEffect(() => {
    if (!isOpen || phase !== 'starting') return;
    const timer = window.setTimeout(() => setPhase('recording'), STARTING_MS);
    return () => window.clearTimeout(timer);
  }, [isOpen, phase]);

  // Timer
  useEffect(() => {
    if (phase !== 'recording') return;
    const id = window.setInterval(() => {
      secondsRef.current += 1;
      setSeconds(secondsRef.current);
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  // Live waveform: new bar on the right, older bars scroll left
  useEffect(() => {
    if (phase !== 'recording') return;
    const id = window.setInterval(() => {
      setBars((prev) => {
        const speaking = Math.random() > 0.25;
        const level = speaking ? 0.25 + Math.random() * 0.75 : 0.08 + Math.random() * 0.12;
        return [...prev.slice(1), level];
      });
    }, 120);
    return () => window.clearInterval(id);
  }, [phase]);

  // Transfer from the device, then generate notes
  useEffect(() => {
    if (phase !== 'transferring') return;
    const started = performance.now();
    const id = window.setInterval(() => {
      const pct = Math.min(100, Math.round(((performance.now() - started) / TRANSFER_MS) * 100));
      setTransferPct(pct);
      if (pct >= 100) {
        window.clearInterval(id);
        setPhase('generating');
      }
    }, 80);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'generating') return;
    const timer = window.setTimeout(() => {
      callbacks.current.onClose();
      callbacks.current.onFinished({
        title: title.trim() || defaultTitle(),
        seconds,
        source: sourceName,
        date: new Date(),
      });
    }, GENERATING_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  if (!isOpen) return null;

  const isLive = phase === 'recording' || phase === 'paused';
  const isBusy = phase === 'transferring' || phase === 'generating';
  const sizeMb = (seconds * 0.06).toFixed(1);

  const stop = () => {
    setConfirmDiscard(false);
    setPhase('review');
  };

  const addHighlight = () => {
    const at = secondsRef.current;
    if (highlights.includes(at)) return;
    setHighlights((h) => [...h, at]);
    toast.success(`Highlight added at ${formatTime(at)}`);
  };

  const discard = () => {
    if (!confirmDiscard) {
      setConfirmDiscard(true);
      return;
    }
    toast.info('Recording discarded');
    onClose();
  };

  const save = () => {
    if (!title.trim()) setTitle(defaultTitle());
    setPhase('transferring');
  };

  // Back: while live it asks what to do with the recording; never loses it silently
  const goBack = () => {
    if (phase === 'starting') {
      onClose();
      return;
    }
    if (isLive) stop();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[1500] bg-white flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-200"
      role="dialog"
      aria-modal="true"
      aria-label={device ? 'Record with device' : 'Record in person'}
    >
      {/* Top bar */}
      <div className="flex items-center gap-2 px-3 pt-4 pb-2 shrink-0">
        <button
          onClick={goBack}
          disabled={isBusy || phase === 'review'}
          aria-label="Back"
          className="p-2 rounded-xl text-slate-700 hover:bg-slate-100 disabled:invisible transition-colors"
        >
          <Icons.ChevronLeft size={26} />
        </button>
        <div className="flex-1" />
        <span className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full bg-slate-100 text-xs font-bold text-slate-600">
          {device ? (
            <>
              <img src={minutexNoteImage} alt="" className="w-6 h-6 object-contain mix-blend-multiply scale-125" />
              {device.name}
              <span className="inline-flex items-center gap-0.5 font-medium text-slate-400">
                <Icons.BatteryMedium size={13} />
                {device.battery}%
              </span>
            </>
          ) : (
            <>
              <span className="w-6 h-6 rounded-full bg-white text-[#0061FF] flex items-center justify-center">
                <Icons.Mic size={13} />
              </span>
              {MIC_SOURCE}
            </>
          )}
        </span>
      </div>

      {/* ===== Recording ===== */}
      {(phase === 'starting' || isLive || phase === 'review') && (
        <div className="flex-1 flex flex-col min-h-0 px-5">
          <div className="flex-1 flex flex-col items-center justify-center">
            <span
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-6 ${
                phase === 'recording'
                  ? 'bg-red-50 text-red-600'
                  : phase === 'starting'
                  ? 'bg-blue-50 text-[#0061FF]'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              {phase === 'starting' ? (
                <span className="w-3 h-3 border-2 border-blue-200 border-t-[#0061FF] rounded-full animate-spin" />
              ) : (
                <span
                  className={`w-2 h-2 rounded-full ${phase === 'recording' ? 'bg-red-500 animate-pulse' : 'bg-slate-400'}`}
                />
              )}
              {phase === 'starting'
                ? device
                  ? 'Starting on device…'
                  : 'Starting microphone…'
                : phase === 'recording'
                ? 'Recording'
                : phase === 'paused'
                ? 'Paused'
                : 'Stopped'}
            </span>

            <p className="text-6xl font-bold text-slate-900 tracking-tight tabular-nums">{formatTime(seconds)}</p>
            <p className="text-sm text-slate-400 mt-2 tabular-nums">{sizeMb} MB {device ? 'saved on device' : 'recorded'}</p>

            {/* Live waveform */}
            <div className="mt-10 h-24 w-full flex items-center justify-between gap-[3px]" aria-hidden="true">
              {bars.map((level, i) => (
                <span
                  key={i}
                  className={`flex-1 rounded-full transition-[height] duration-100 ${
                    phase === 'recording' ? 'bg-[#0061FF]' : 'bg-slate-300'
                  }`}
                  style={{ height: `${Math.max(6, level * 100)}%`, opacity: 0.35 + (i / BAR_COUNT) * 0.65 }}
                />
              ))}
            </div>

            {highlights.length > 0 && (
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {highlights.map((at) => (
                  <span
                    key={at}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold tabular-nums"
                  >
                    <Icons.Flag size={11} />
                    {formatTime(at)}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="shrink-0 pb-8 pt-4">
            <div className="flex items-center justify-between px-4">
              <button
                onClick={() => setPhase(phase === 'paused' ? 'recording' : 'paused')}
                disabled={!isLive}
                aria-label={phase === 'paused' ? 'Resume' : 'Pause'}
                className="w-14 h-14 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center hover:bg-slate-200 disabled:opacity-40 transition-colors"
              >
                {phase === 'paused' ? <Icons.Play size={22} /> : <Icons.Pause size={22} />}
              </button>

              <button
                onClick={stop}
                disabled={!isLive}
                aria-label="Stop recording"
                className="w-20 h-20 rounded-full bg-red-500 text-white flex items-center justify-center shadow-xl shadow-red-500/15 hover:bg-red-600 disabled:opacity-40 active:scale-95 transition-all"
              >
                <Icons.Square size={26} fill="currentColor" />
              </button>

              <button
                onClick={addHighlight}
                disabled={!isLive}
                aria-label="Add highlight"
                className="w-14 h-14 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center hover:bg-amber-50 hover:text-amber-600 disabled:opacity-40 transition-colors"
              >
                <Icons.Flag size={20} />
              </button>
            </div>
            <div className="flex justify-between px-1 mt-2 text-[11px] font-medium text-slate-400">
              <span className="w-[4.5rem] text-center">{phase === 'paused' ? 'Resume' : 'Pause'}</span>
              <span className="w-[4.5rem] text-center">Stop</span>
              <span className="w-[4.5rem] text-center">Highlight</span>
            </div>

            <p className="mt-6 text-xs text-slate-400 text-center leading-relaxed px-4">
              {device
                ? `Audio is saved on your ${device.name}, so you can lock your phone. Press the button on the device to pause or stop.`
                : 'Keep this screen open and your phone close to the speakers while recording.'}
            </p>
          </div>
        </div>
      )}

      {/* ===== Save sheet ===== */}
      {phase === 'review' && (
        <div className="absolute inset-0 z-10 flex items-end">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200" />
          <div className="relative w-full rounded-t-3xl bg-white shadow-2xl px-5 pt-3 pb-6 animate-in slide-in-from-bottom duration-300">
            <div className="mx-auto mb-5 h-1.5 w-10 rounded-full bg-slate-200" />
            <h3 className="text-lg font-bold text-slate-900">Save recording</h3>
            <p className="text-sm text-slate-500 mt-1 tabular-nums">
              {formatTime(seconds)} · {sizeMb} MB
              {highlights.length > 0 && ` · ${highlights.length} highlight${highlights.length > 1 ? 's' : ''}`}
            </p>

            <label htmlFor="recording-title" className="block text-xs font-bold text-slate-500 mt-5 mb-1.5">
              Title
            </label>
            <input
              id="recording-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 focus:outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-300"
            />

            <button
              onClick={save}
              className="w-full mt-5 py-3.5 rounded-xl bg-[#0061FF] text-white text-sm font-bold shadow-lg shadow-[#0061FF]/15 hover:bg-[#0052d6] transition-colors"
            >
              Save &amp; generate notes
            </button>
            <button
              onClick={() => {
                setConfirmDiscard(false);
                setPhase('recording');
              }}
              className="w-full mt-2 py-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Continue recording
            </button>
            <button
              onClick={discard}
              className={`w-full mt-2 py-3 text-sm font-bold transition-colors ${
                confirmDiscard ? 'text-white bg-red-500 rounded-xl hover:bg-red-600' : 'text-red-500 hover:text-red-600'
              }`}
            >
              {confirmDiscard ? 'Tap again to discard' : 'Discard recording'}
            </button>
          </div>
        </div>
      )}

      {/* ===== Transfer + generate ===== */}
      {isBusy && (
        <div className="flex-1 flex flex-col items-center justify-center px-8 text-center animate-in fade-in duration-300">
          <div className="relative w-40 h-40 mb-8">
            {device ? (
              <img src={minutexNoteImage} alt="" className="w-full h-full object-contain" />
            ) : (
              <span className="w-full h-full rounded-full bg-blue-50 text-[#0061FF] flex items-center justify-center">
                <Icons.Mic size={56} />
              </span>
            )}
            {phase === 'generating' && (
              <span className="absolute -bottom-1 -right-1 w-11 h-11 rounded-full bg-[#0061FF] text-white flex items-center justify-center shadow-lg shadow-[#0061FF]/15 animate-in zoom-in duration-300">
                <Icons.Sparkles size={20} />
              </span>
            )}
          </div>

          <h2 className="text-xl font-bold text-slate-900">
            {phase === 'transferring'
              ? device
                ? `Transferring from ${device.name}`
                : 'Uploading recording'
              : 'Generating your notes'}
          </h2>
          <p className="text-sm text-slate-500 mt-2 max-w-xs">
            {phase === 'transferring'
              ? device
                ? 'Keep your phone close to the device until the transfer finishes.'
                : 'Keep the app open until the upload finishes.'
              : 'Transcribing the audio and writing a summary with action items.'}
          </p>

          <div className="w-full max-w-xs mt-8">
            <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full bg-gradient-to-r from-[#0061FF] to-[#60A5FA] transition-[width] duration-100 ${
                  phase === 'generating' ? 'animate-pulse' : ''
                }`}
                style={{ width: `${phase === 'generating' ? 100 : transferPct}%` }}
              />
            </div>
            <p className="text-xs font-bold text-slate-400 mt-2 tabular-nums">
              {phase === 'transferring' ? `${transferPct}%` : 'Almost done…'}
            </p>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}
