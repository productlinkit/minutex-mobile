import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'sonner';
import { Icons } from './Icons';
import { DeviceFoundSheet } from './DeviceFoundSheet';
import type { ConnectedDevice, DeviceStatus } from './DeviceStatusCard';
import minutexNoteImage from '../../assets/minutex-note/2_minutex_layar_nyala.png';
import turnOnVideo from '../../assets/minutex-note/minutex-note-turnon.mp4';
import chargeVideo from '../../assets/minutex-note/minutex-note-charge.mp4';

const SHOP_URL = 'https://minutex.ai/device';
const DEVICE_NAME = 'Minutex Note';
const DEVICE_ID = 'D1:A1:C5:00:03:CA';
// Mock battery level reported by the device
const DEVICE_BATTERY = 82;

// How long the simulated search takes, long enough to show both guides once
const SEARCH_DURATION_MS = 18000;
// Pause on a video's last frame before moving to the next one
const HOLD_LAST_FRAME_MS = 1500;
// Cross-fade between the two guide videos
const FADE_MS = 400;

type Step = 'choose' | 'searching';
// While searching, the "turn on" guide plays first, then "charge", and repeats
type Guide = 'turnOn' | 'charge';

interface GuideInfo {
  video: string;
  body: string;
  /** Play the end of the video slowly from this second on (optional). */
  slowFrom?: number;
  /** Hold the last frame this long before switching. */
  holdMs: number;
}

const GUIDES: Record<Guide, GuideInfo> = {
  turnOn: {
    video: turnOnVideo,
    body: 'Press and hold the power button for 3 seconds to turn on the device.',
    holdMs: HOLD_LAST_FRAME_MS,
  },
  charge: {
    video: chargeVideo,
    body: 'Not turning on? Attach the charging cable to the back of the device and charge it for a few minutes.',
    // The cable only plugs in during the last second, so slow that part down
    // and leave the plugged-in frame on screen a little longer.
    slowFrom: 6.3,
    holdMs: HOLD_LAST_FRAME_MS + 1000,
  },
};

const NEXT_GUIDE: Record<Guide, Guide> = { turnOn: 'charge', charge: 'turnOn' };

interface AddDeviceFlowProps {
  isOpen: boolean;
  onClose: () => void;
  /** Called once the user connects to the found device. */
  onConnected?: (device: ConnectedDevice) => void;
  /** A device paired before, listed under "My devices". */
  pairedDevice?: ConnectedDevice | null;
  pairedStatus?: DeviceStatus;
  /** Reconnect to the paired device without searching again. */
  onReconnect?: () => void;
}

/** Full-screen flow for pairing a Minutex recorder. */
export function AddDeviceFlow({
  isOpen,
  onClose,
  onConnected,
  pairedDevice,
  pairedStatus = 'disconnected',
  onReconnect,
}: AddDeviceFlowProps) {
  const [step, setStep] = useState<Step>('choose');
  const [guide, setGuide] = useState<Guide>('turnOn');
  const [isFading, setIsFading] = useState(false);
  const [isFoundOpen, setIsFoundOpen] = useState(false);
  // Bumped to restart the search after "Not now"
  const [searchRound, setSearchRound] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const transitionTimers = useRef<number[]>([]);

  const clearTransition = () => {
    transitionTimers.current.forEach((t) => window.clearTimeout(t));
    transitionTimers.current = [];
  };

  // Start from the device list every time the flow opens
  useEffect(() => {
    if (!isOpen) return;
    setStep('choose');
    setGuide('turnOn');
    setIsFading(false);
    setIsFoundOpen(false);
  }, [isOpen]);

  // Stop any pending video switch when leaving the search screen
  useEffect(() => {
    if (step !== 'searching') clearTransition();
    return clearTransition;
  }, [step]);

  // Play the current guide video silently from the start
  useEffect(() => {
    const video = videoRef.current;
    if (!video || step !== 'searching') return;
    video.muted = true;
    video.playbackRate = 1;
    video.currentTime = 0;
    video.play().catch(() => {
      // autoplay blocked - the first frame stays visible
    });
  }, [step, guide]);

  // The search finds the device after a while
  useEffect(() => {
    if (step !== 'searching' || isFoundOpen) return;
    const timer = window.setTimeout(() => setIsFoundOpen(true), SEARCH_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [step, isFoundOpen, searchRound]);

  if (!isOpen) return null;

  const current = GUIDES[guide];

  const goBack = () => {
    if (step === 'searching') {
      setIsFoundOpen(false);
      setStep('choose');
      return;
    }
    onClose();
  };

  const startSearch = () => {
    setGuide('turnOn');
    setIsFading(false);
    setStep('searching');
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (video && current.slowFrom !== undefined && video.currentTime >= current.slowFrom) {
      video.playbackRate = 0.5;
    }
  };

  // Hold the last frame, fade out, swap the video, fade back in
  const handleVideoEnded = () => {
    clearTransition();
    transitionTimers.current.push(
      window.setTimeout(() => setIsFading(true), current.holdMs),
      window.setTimeout(() => {
        setGuide(NEXT_GUIDE[guide]);
        setIsFading(false);
      }, current.holdMs + FADE_MS)
    );
  };

  const handleConnect = () => {
    setIsFoundOpen(false);
    toast.success(`${DEVICE_NAME} connected`);
    onConnected?.({ name: DEVICE_NAME, id: DEVICE_ID, battery: DEVICE_BATTERY });
    onClose();
  };

  // Known device: reconnect in the background and go back home to watch it
  const handleReconnect = () => {
    if (pairedStatus === 'disconnected') onReconnect?.();
    onClose();
  };

  const handleNotNow = () => {
    setIsFoundOpen(false);
    setSearchRound((r) => r + 1);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[1500] bg-gradient-to-br from-[#eff6ff] via-[#f8fafc] to-[#eff6ff] flex flex-col animate-in fade-in slide-in-from-right-4 duration-200"
      role="dialog"
      aria-modal="true"
      aria-label="Add device"
    >
      {/* Top bar */}
      <div className="px-3 pt-4 pb-2 shrink-0">
        <button
          onClick={goBack}
          aria-label="Back"
          className="p-2 rounded-xl text-slate-700 hover:bg-white transition-colors"
        >
          <Icons.ChevronLeft size={26} />
        </button>
      </div>

      {/* ===== Step 1: choose the device (tapping it starts the search) ===== */}
      {step === 'choose' && (
        <>
          <div className="flex-1 overflow-y-auto px-5 pb-6">
            {pairedDevice && (
              <section className="mb-8">
                <h2 className="text-sm font-bold text-slate-500 mb-3">My devices</h2>
                <button
                  onClick={handleReconnect}
                  className="w-full flex items-center gap-3 rounded-2xl bg-white shadow-sm p-3 text-left hover:shadow-md active:scale-[0.99] transition-all"
                >
                  <div className="w-14 h-14 rounded-xl bg-slate-100 overflow-hidden shrink-0">
                    <img
                      src={minutexNoteImage}
                      alt=""
                      className="w-full h-full object-contain scale-125 mix-blend-multiply"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-bold text-slate-900 truncate">{pairedDevice.name}</p>
                    <p className="text-xs text-slate-400 truncate">{pairedDevice.id}</p>
                  </div>
                  {pairedStatus === 'connected' && (
                    <span className="shrink-0 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Connected
                    </span>
                  )}
                  {pairedStatus === 'connecting' && (
                    <span className="shrink-0 text-xs font-bold text-[#0061FF]">Connecting…</span>
                  )}
                  {pairedStatus === 'disconnected' && (
                    <span className="shrink-0 px-3 py-1.5 rounded-full bg-[#0061FF] text-white text-xs font-bold">
                      Connect
                    </span>
                  )}
                </button>
              </section>
            )}

            <h1 className="text-[28px] font-bold text-slate-900 tracking-tight mt-2 mb-6">
              {pairedDevice ? 'Add a new device' : 'Choose your device'}
            </h1>

            <button
              onClick={startSearch}
              className="w-full flex items-center justify-between gap-3 rounded-3xl bg-white shadow-sm pl-6 pr-3 py-4 text-left hover:shadow-md active:scale-[0.99] transition-all"
            >
              <div className="min-w-0">
                <span className="block text-sm font-bold text-[#0061FF] mb-0.5">New</span>
                <span className="block text-2xl font-medium text-slate-900 leading-tight">
                  Minutex Note
                </span>
              </div>
              <img
                src={minutexNoteImage}
                alt="Minutex Note"
                className="w-36 h-36 object-contain mix-blend-multiply shrink-0"
              />
            </button>
          </div>

          <div className="shrink-0 px-5 py-5 border-t border-slate-200/70 text-sm text-slate-500">
            Don't have a Minutex device yet?{' '}
            <a
              href={SHOP_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-bold text-[#0061FF] hover:text-blue-500"
            >
              Shop now
              <Icons.ArrowUpRight size={16} />
            </a>
          </div>
        </>
      )}

      {/* ===== Step 2: searching, with turn-on / charge guide videos ===== */}
      {step === 'searching' && (
        <div className="flex-1 flex flex-col min-h-0 px-5 pb-8">
          <h1 className="text-[28px] font-bold text-slate-900 tracking-tight mt-2">Searching…</h1>
          <p
            aria-live="polite"
            className="mt-2 text-base leading-relaxed text-slate-500 min-h-[3.25rem] transition-opacity ease-out"
            style={{ opacity: isFading ? 0 : 1, transitionDuration: `${FADE_MS}ms` }}
          >
            {current.body}
          </p>

          <div className="flex-1 min-h-0 flex items-center justify-center">
            <video
              ref={videoRef}
              src={current.video}
              muted
              autoPlay
              playsInline
              preload="auto"
              disablePictureInPicture
              onTimeUpdate={handleTimeUpdate}
              onEnded={handleVideoEnded}
              className="w-full max-h-full aspect-square object-contain pointer-events-none transition-opacity ease-out"
              style={{ opacity: isFading ? 0 : 1, transitionDuration: `${FADE_MS}ms` }}
            />
          </div>
        </div>
      )}

      <DeviceFoundSheet
        isOpen={isFoundOpen}
        deviceName={DEVICE_NAME}
        deviceId={DEVICE_ID}
        onConnect={handleConnect}
        onClose={handleNotNow}
      />
    </div>,
    document.body
  );
}
