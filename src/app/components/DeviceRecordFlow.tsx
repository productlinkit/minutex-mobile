import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'sonner';
import { CloudOff, Hourglass, MicOff, TriangleAlert } from 'lucide-react';
import { Icons } from './Icons';
import { getIsOnline, isSimulated, useOnlineStatus } from './OfflineBanner';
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
// `?simulate=upload-failed`: the first upload attempt stops at this percentage
const SIM_UPLOAD_FAIL_PCT = 42;
// `?simulate=ai-timeout`: how long "Generating" runs before the timeout screen
const SIM_AI_TIMEOUT_MS = 3500;

// starting -> recording <-> paused -> review -> transferring -> generating
// with failure branches: starting -> mic-denied, transferring -> upload-failed, generating -> ai-timeout
type Phase =
  | 'starting'
  | 'mic-denied'
  | 'recording'
  | 'paused'
  | 'review'
  | 'transferring'
  | 'upload-failed'
  | 'generating'
  | 'ai-timeout';

type MicIssue = 'denied' | 'unavailable' | 'not-found' | 'busy';
type UploadIssue = 'offline' | 'error';

/**
 * Asks for the microphone once so a blocked permission surfaces before recording starts.
 * The stream is stopped straight away; the recording itself is simulated.
 */
async function checkMicrophone(): Promise<MicIssue | null> {
  if (isSimulated('mic-denied')) return 'denied';
  // Automated browsers can't answer the permission prompt; keep their happy path intact
  if (navigator.webdriver) return null;
  const media = navigator.mediaDevices;
  if (!media?.getUserMedia) return 'unavailable';
  try {
    const stream = await media.getUserMedia({ audio: true });
    stream.getTracks().forEach((track) => track.stop());
    return null;
  } catch (err) {
    const name = (err as { name?: string } | null)?.name;
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError') return 'not-found';
    if (name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError') return 'busy';
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') return 'denied';
    return 'unavailable';
  }
}

const isIOS = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const MIC_COPY: Record<MicIssue, { title: string; body: string }> = {
  denied: {
    title: 'Microphone access is off',
    body: 'Minutex needs your microphone to record this meeting. Turn it on in your browser settings, then try again.',
  },
  unavailable: {
    title: 'Microphone access is off',
    body: "This browser isn't letting Minutex use the microphone. Open Minutex in Safari or Chrome on a secure (https) link, then try again.",
  },
  'not-found': {
    title: 'No microphone found',
    body: "We couldn't find a microphone on this device. Connect one, or record with a Minutex Note recorder instead.",
  },
  busy: {
    title: 'Microphone is busy',
    body: 'Another app is using the microphone, like a call or a voice memo. Close it, then try again.',
  },
};

const micSteps = () =>
  isIOS()
    ? ['Tap aA in the address bar, then Website Settings.', 'Set Microphone to Allow.', 'Come back here and tap Try again.']
    : [
        'Tap the icon to the left of the web address.',
        'Open Permissions and turn Microphone on.',
        'Come back here and tap Try again.',
      ];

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
  const [micIssue, setMicIssue] = useState<MicIssue>('denied');
  const [uploadIssue, setUploadIssue] = useState<UploadIssue>('error');
  // "Keep waiting" after a slow generation gives it longer before finishing
  const [waitingLonger, setWaitingLonger] = useState(false);
  const online = useOnlineStatus();
  const secondsRef = useRef(0);
  // Upload resumes from where it stopped
  const transferPctRef = useRef(0);
  // Simulated failures happen once per session so the retry path succeeds
  const simulatedUploadFail = useRef(false);
  const simulatedAiTimeout = useRef(false);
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
    transferPctRef.current = 0;
    setWaitingLonger(false);
    simulatedUploadFail.current = false;
    simulatedAiTimeout.current = false;
  }, [isOpen]);

  // The device takes a moment to start recording; the phone checks microphone permission meanwhile
  useEffect(() => {
    if (!isOpen || phase !== 'starting') return;
    let cancelled = false;
    let timer = 0;
    const minDelay = new Promise<void>((resolve) => {
      timer = window.setTimeout(resolve, STARTING_MS);
    });
    const check = device ? Promise.resolve(null) : checkMicrophone();
    Promise.all([check, minDelay]).then(([issue]) => {
      if (cancelled) return;
      if (issue) {
        setMicIssue(issue);
        setPhase('mic-denied');
      } else {
        setPhase('recording');
      }
    });
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  // Transfer from the device, then generate notes. Stops (keeping progress) if the connection drops.
  useEffect(() => {
    if (phase !== 'transferring') return;
    const startPct = transferPctRef.current;
    const started = performance.now();
    const id = window.setInterval(() => {
      if (!getIsOnline()) {
        window.clearInterval(id);
        setUploadIssue('offline');
        setPhase('upload-failed');
        return;
      }
      const pct = Math.min(100, Math.round(startPct + ((performance.now() - started) / TRANSFER_MS) * 100));
      transferPctRef.current = pct;
      setTransferPct(pct);
      if (isSimulated('upload-failed') && !simulatedUploadFail.current && pct >= SIM_UPLOAD_FAIL_PCT) {
        simulatedUploadFail.current = true;
        window.clearInterval(id);
        setUploadIssue('error');
        setPhase('upload-failed');
        return;
      }
      if (pct >= 100) {
        window.clearInterval(id);
        setPhase('generating');
      }
    }, 80);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'generating') return;
    if (isSimulated('ai-timeout') && !simulatedAiTimeout.current) {
      const slow = window.setTimeout(() => {
        simulatedAiTimeout.current = true;
        setPhase('ai-timeout');
      }, SIM_AI_TIMEOUT_MS);
      return () => window.clearTimeout(slow);
    }
    const timer = window.setTimeout(() => {
      callbacks.current.onClose();
      callbacks.current.onFinished({
        title: title.trim() || defaultTitle(),
        seconds,
        source: sourceName,
        date: new Date(),
      });
    }, waitingLonger ? GENERATING_MS * 2 : GENERATING_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  if (!isOpen) return null;

  const isLive = phase === 'recording' || phase === 'paused';
  const isBusy = phase === 'transferring' || phase === 'generating';
  const isFailure = phase === 'upload-failed' || phase === 'ai-timeout';
  const keptOn = device ? `your ${device.name}` : 'this phone';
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
    if (!getIsOnline()) return;
    if (!title.trim()) setTitle(defaultTitle());
    setPhase('transferring');
  };

  // Keep the recording locally and leave; nothing needs the network
  const saveForLater = () => {
    toast.success('Recording saved on ' + keptOn, {
      description: "It'll upload and turn into notes once you're back online.",
    });
    onClose();
  };

  const retryUpload = () => {
    if (!getIsOnline()) return;
    setPhase('transferring');
  };

  const retryMic = () => setPhase('starting');

  const keepWaiting = () => {
    setWaitingLonger(true);
    setPhase('generating');
  };

  const retryNotes = () => {
    if (!getIsOnline()) return;
    setWaitingLonger(false);
    setPhase('generating');
  };

  // Back: while live it asks what to do with the recording; never loses it silently
  const goBack = () => {
    if (phase === 'starting' || phase === 'mic-denied') {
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
          disabled={isBusy || isFailure || phase === 'review'}
          aria-label={phase === 'mic-denied' ? 'Cancel' : 'Back'}
          className="min-w-11 min-h-11 flex items-center justify-center p-2 rounded-xl text-slate-700 hover:bg-slate-100 disabled:invisible transition-colors"
        >
          <Icons.ChevronLeft size={26} />
        </button>
        <div className="flex-1" />
        <span className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full bg-slate-100 text-xs font-bold text-slate-600">
          {device ? (
            <>
              <img src={minutexNoteImage} alt="" className="w-6 h-6 object-contain mix-blend-multiply scale-125" />
              {device.name}
              <span className="inline-flex items-center gap-0.5 font-medium text-slate-500">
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
            <p className="text-sm text-slate-500 mt-2 tabular-nums">{sizeMb} MB {device ? 'saved on device' : 'recorded'}</p>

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
            <div className="flex justify-between px-1 mt-2 text-[11px] font-medium text-slate-500">
              <span className="w-[4.5rem] text-center">{phase === 'paused' ? 'Resume' : 'Pause'}</span>
              <span className="w-[4.5rem] text-center">Stop</span>
              <span className="w-[4.5rem] text-center">Highlight</span>
            </div>

            <p className="mt-6 text-xs text-slate-500 text-center leading-relaxed px-4">
              {phase === 'starting' && !device
                ? 'If your browser asks, tap Allow so Minutex can hear the meeting.'
                : device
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

            {!online && (
              <div className="mt-5 flex gap-3 rounded-xl bg-amber-50 p-3.5 text-left" role="alert">
                <CloudOff size={18} className="mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
                <p id="save-offline-note" className="text-xs leading-relaxed text-amber-900">
                  <span className="font-bold">You're offline.</span> Generating notes needs a connection. Save the
                  recording on {keptOn} now and generate notes when you're back online.
                </p>
              </div>
            )}

            <button
              onClick={save}
              disabled={!online}
              aria-describedby={!online ? 'save-offline-note' : undefined}
              className="w-full mt-5 py-3.5 rounded-xl bg-[#0061FF] text-white text-sm font-bold shadow-lg shadow-[#0061FF]/15 hover:bg-[#0052d6] disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none transition-colors"
            >
              Save &amp; generate notes
            </button>
            {!online && (
              <button
                onClick={saveForLater}
                className="w-full mt-2 py-3 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 transition-colors"
              >
                Save for later
              </button>
            )}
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

          <div aria-live="polite">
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
              : waitingLonger
              ? 'Still working on it. Your recording is saved, so you can keep this screen open.'
              : 'Transcribing the audio and writing a summary with action items.'}
          </p>
          </div>

          <div className="w-full max-w-xs mt-8">
            <div
              className="h-2 rounded-full bg-slate-100 overflow-hidden"
              role="progressbar"
              aria-label={phase === 'transferring' ? 'Upload progress' : 'Generating notes'}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={phase === 'transferring' ? transferPct : undefined}
            >
              <div
                className={`h-full rounded-full bg-gradient-to-r from-[#0061FF] to-[#60A5FA] transition-[width] duration-100 ${
                  phase === 'generating' ? 'animate-pulse' : ''
                }`}
                style={{ width: `${phase === 'generating' ? 100 : transferPct}%` }}
              />
            </div>
            <p className="text-xs font-bold text-slate-500 mt-2 tabular-nums">
              {phase === 'transferring' ? `${transferPct}%` : 'Almost done…'}
            </p>
          </div>
        </div>
      )}

      {/* ===== Microphone blocked ===== */}
      {phase === 'mic-denied' && (
        <div className="flex-1 flex flex-col min-h-0 px-6 overflow-y-auto animate-in fade-in duration-300">
          <div className="flex-1 flex flex-col items-center justify-center text-center py-6">
            <span className="w-20 h-20 rounded-3xl bg-red-50 text-red-600 flex items-center justify-center mb-6">
              <MicOff size={34} aria-hidden="true" />
            </span>
            <div role="alert">
              <h2 className="text-xl font-bold text-slate-900">{MIC_COPY[micIssue].title}</h2>
              <p className="text-sm text-slate-600 mt-2 max-w-xs mx-auto leading-relaxed">{MIC_COPY[micIssue].body}</p>
            </div>

            {micIssue === 'denied' && (
              <ol className="mt-7 w-full max-w-sm rounded-2xl bg-slate-50 p-4 space-y-3 text-left">
                {micSteps().map((step, i) => (
                  <li key={step} className="flex items-start gap-3 text-sm text-slate-700">
                    <span className="w-6 h-6 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#0061FF] flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    <span className="pt-0.5 leading-snug">{step}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="shrink-0 pt-4 pb-8">
            <button
              onClick={retryMic}
              className="w-full min-h-12 py-3.5 rounded-xl bg-[#0061FF] text-white text-sm font-bold shadow-lg shadow-[#0061FF]/15 hover:bg-[#0052d6] transition-colors"
            >
              Try again
            </button>
            <button
              onClick={onClose}
              className="w-full min-h-11 mt-2 py-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* ===== Upload paused / failed ===== */}
      {phase === 'upload-failed' && (
        <div className="flex-1 flex flex-col min-h-0 px-6 overflow-y-auto animate-in fade-in duration-300">
          <div className="flex-1 flex flex-col items-center justify-center text-center py-6">
            <span
              className={`w-20 h-20 rounded-3xl flex items-center justify-center mb-6 ${
                uploadIssue === 'offline' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-600'
              }`}
            >
              {uploadIssue === 'offline' ? (
                <CloudOff size={34} aria-hidden="true" />
              ) : (
                <TriangleAlert size={34} aria-hidden="true" />
              )}
            </span>
            <div role="alert">
              <h2 className="text-xl font-bold text-slate-900">
                {uploadIssue === 'offline' ? 'Upload paused' : 'Upload failed'}
              </h2>
              <p className="text-sm text-slate-600 mt-2 max-w-xs mx-auto leading-relaxed">
                {uploadIssue === 'offline'
                  ? online
                    ? "You're back online. Retry to finish the upload from where it stopped."
                    : "You lost your connection. The upload will pick up where it stopped once you're back online."
                  : "We couldn't reach Minutex to finish the upload. This is usually a brief network hiccup."}
              </p>
            </div>

            {/* The recording is safe */}
            <div className="mt-7 w-full max-w-sm rounded-2xl border border-slate-200 p-4 text-left">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                  <Icons.FileAudio size={18} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-slate-800 truncate">{title.trim() || defaultTitle()}</p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {formatTime(seconds)} · {sizeMb} MB
                  </p>
                </div>
              </div>
              <div className="mt-3 h-1.5 rounded-full bg-slate-100 overflow-hidden" aria-hidden="true">
                <div className="h-full rounded-full bg-slate-400" style={{ width: `${transferPct}%` }} />
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                <Icons.ShieldCheck size={14} aria-hidden="true" />
                Saved safely on {keptOn} · {transferPct}% uploaded
              </p>
            </div>
          </div>

          <div className="shrink-0 pt-4 pb-8">
            <button
              onClick={retryUpload}
              disabled={!online}
              aria-describedby={!online ? 'retry-offline-note' : undefined}
              className="w-full min-h-12 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#0061FF] text-white text-sm font-bold shadow-lg shadow-[#0061FF]/15 hover:bg-[#0052d6] disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none transition-colors"
            >
              <Icons.RefreshCw size={16} aria-hidden="true" />
              Retry upload
            </button>
            {!online && (
              <p id="retry-offline-note" className="mt-2 text-center text-xs text-slate-600">
                Connect to Wi-Fi or mobile data to retry.
              </p>
            )}
            <button
              onClick={saveForLater}
              className="w-full min-h-11 mt-2 py-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Save for later
            </button>
          </div>
        </div>
      )}

      {/* ===== Notes taking too long ===== */}
      {phase === 'ai-timeout' && (
        <div className="flex-1 flex flex-col min-h-0 px-6 overflow-y-auto animate-in fade-in duration-300">
          <div className="flex-1 flex flex-col items-center justify-center text-center py-6">
            <span className="w-20 h-20 rounded-3xl bg-amber-50 text-amber-700 flex items-center justify-center mb-6">
              <Hourglass size={34} aria-hidden="true" />
            </span>
            <div role="alert">
              <h2 className="text-xl font-bold text-slate-900">Notes are taking longer than usual</h2>
              <p className="text-sm text-slate-600 mt-2 max-w-xs mx-auto leading-relaxed">
                Long or noisy recordings can take a few extra minutes. You can keep waiting, or start the notes again.
              </p>
            </div>

            <div className="mt-7 w-full max-w-sm flex items-start gap-3 rounded-2xl bg-emerald-50 p-4 text-left">
              <Icons.ShieldCheck size={18} className="mt-0.5 shrink-0 text-emerald-700" aria-hidden="true" />
              <p className="text-sm text-emerald-900 leading-snug">
                <span className="font-bold">Your recording is saved.</span> Trying again won't lose any audio or
                highlights.
              </p>
            </div>
          </div>

          <div className="shrink-0 pt-4 pb-8">
            <button
              onClick={keepWaiting}
              className="w-full min-h-12 py-3.5 rounded-xl bg-[#0061FF] text-white text-sm font-bold shadow-lg shadow-[#0061FF]/15 hover:bg-[#0052d6] transition-colors"
            >
              Keep waiting
            </button>
            <button
              onClick={retryNotes}
              disabled={!online}
              aria-describedby={!online ? 'notes-offline-note' : undefined}
              className="w-full min-h-11 mt-2 flex items-center justify-center gap-2 py-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:text-slate-500 disabled:bg-slate-50 transition-colors"
            >
              <Icons.RefreshCw size={16} aria-hidden="true" />
              Try again
            </button>
            {!online && (
              <p id="notes-offline-note" className="mt-2 text-center text-xs text-slate-600">
                You're offline. Try again once you're connected.
              </p>
            )}
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}
