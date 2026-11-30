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

// How long the simulated search takes, long enough to show the guides once
const SEARCH_DURATION_MS = 18000;
// Pause on a video's last frame before moving to the next one
const HOLD_LAST_FRAME_MS = 1500;
// Cross-fade between guide videos
const FADE_MS = 400;

type Step = 'choose' | 'searching';

interface GuideInfo {
  video: string;
  body: string;
  /** Play the end of the video slowly from this second on (optional). */
  slowFrom?: number;
  /** Hold the last frame this long before switching. */
  holdMs: number;
}

/**
 * Devices the app can pair with. Add a new model here (photo, short
 * description and its own setup videos) and it shows up in the list.
 */
interface DeviceModel {
  id: string;
  name: string;
  description: string;
  image: string;
  /** Setup videos played in turn while searching */
  guides: GuideInfo[];
  /** Mock values the found device reports */
  mockId: string;
  mockBattery: number;
}

// Short pairing guide under the device list (the search screen has the videos)
const PAIRING_STEPS = [
  'Turn on the device by holding the power button',
  'Keep it close to your phone with Bluetooth on',
  'Pick your device above, then tap Connect',
];

const DEVICE_CATALOG: DeviceModel[] = [
  {
    id: 'minutex-note',
    name: 'Minutex Note',
    description: 'Pocket voice recorder',
    image: minutexNoteImage,
    mockId: 'D1:A1:C5:00:03:CA',
    mockBattery: 82,
    guides: [
      {
        video: turnOnVideo,
        body: 'Press and hold the power button for 3 seconds to turn on the device.',
        holdMs: HOLD_LAST_FRAME_MS,
      },
      {
        video: chargeVideo,
        body: 'Not turning on? Attach the charging cable to the back of the device and charge it for a few minutes.',
        // The cable only plugs in during the last second, so slow that part
        // down and leave the plugged-in frame on screen a little longer.
        slowFrom: 6.3,
        holdMs: HOLD_LAST_FRAME_MS + 1000,
      },
    ],
  },
];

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
  const [model, setModel] = useState<DeviceModel>(DEVICE_CATALOG[0]);
  const [guideIndex, setGuideIndex] = useState(0);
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
    setGuideIndex(0);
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
  }, [step, guideIndex, model]);

  // The search finds the device after a while
  useEffect(() => {
    if (step !== 'searching' || isFoundOpen) return;
    const timer = window.setTimeout(() => setIsFoundOpen(true), SEARCH_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [step, isFoundOpen, searchRound]);

  if (!isOpen) return null;

  const current = model.guides[guideIndex % model.guides.length];

  const goBack = () => {
    if (step === 'searching') {
      setIsFoundOpen(false);
      setStep('choose');
      return;
    }
    onClose();
  };

  const startSearch = (device: DeviceModel) => {
    setModel(device);
    setGuideIndex(0);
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
        setGuideIndex((i) => (i + 1) % model.guides.length);
        setIsFading(false);
      }, current.holdMs + FADE_MS)
    );
  };

  const handleConnect = () => {
    setIsFoundOpen(false);
    toast.success(`${model.name} connected`);
    onConnected?.({ name: model.name, id: model.mockId, battery: model.mockBattery });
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
      className={`fixed inset-0 z-[1500] flex flex-col animate-in fade-in slide-in-from-right-4 duration-200 ${
        step === 'searching' ? 'bg-white' : 'bg-gradient-to-br from-[#eff6ff] via-[#f8fafc] to-[#eff6ff]'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Add device"
    >
      {/* Top bar */}
      <div className="px-3 pt-4 pb-2 shrink-0">
        <button
          onClick={goBack}
          aria-label={step === 'searching' ? 'Stop searching' : 'Back'}
          className="w-11 h-11 flex items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FF]"
        >
          <Icons.ChevronLeft size={26} aria-hidden />
        </button>
      </div>

      {/* ===== Step 1: choose the device (tapping it starts the search) ===== */}
      {step === 'choose' && (
        <>
          <div className="flex-1 overflow-y-auto px-5 pb-6">
            {pairedDevice && (
              <section className="mb-6" aria-labelledby="my-devices-title">
                <h2 id="my-devices-title" className="text-sm font-bold text-slate-600 mb-3">My devices</h2>
                <button
                  onClick={handleReconnect}
                  aria-label={`${pairedDevice.name}, ${
                    pairedStatus === 'connected'
                      ? 'connected'
                      : pairedStatus === 'connecting'
                        ? 'connecting'
                        : 'disconnected. Tap to connect'
                  }`}
                  className="w-full min-h-[72px] flex items-center gap-3 rounded-2xl bg-white shadow-[0_2px_10px_rgb(0,0,0,0.04)] p-3 text-left hover:shadow-md active:scale-[0.99] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FF]"
                >
                  <div className="w-14 h-14 rounded-xl bg-slate-50 overflow-hidden shrink-0">
                    <img
                      src={minutexNoteImage}
                      alt=""
                      className="w-full h-full object-contain scale-125 mix-blend-multiply"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-bold text-slate-900 truncate">{pairedDevice.name}</p>
                    <p className="text-xs text-slate-500 truncate">{pairedDevice.id}</p>
                  </div>
                  {pairedStatus === 'connected' && (
                    <span className="shrink-0 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" aria-hidden />
                      Connected
                    </span>
                  )}
                  {pairedStatus === 'connecting' && (
                    <span className="shrink-0 text-xs font-bold text-[#0061FF]">Connecting…</span>
                  )}
                  {pairedStatus === 'disconnected' && (
                    <span className="shrink-0 inline-flex items-center h-9 px-4 rounded-full bg-[#0061FF] text-white text-sm font-bold">
                      Connect
                    </span>
                  )}
                </button>
              </section>
            )}

            <h1 className="text-2xl font-bold text-slate-900 tracking-tight leading-tight mt-1">
              {pairedDevice ? 'Add a new device' : 'Choose your device'}
            </h1>
            <p className="mt-1 mb-5 text-sm text-slate-600">
              Pick the device you want to pair.
            </p>

            <section aria-label="Available devices">
              <ul className="space-y-3">
                {DEVICE_CATALOG.map((device) => (
                  <li key={device.id}>
                    <button
                      onClick={() => startSearch(device)}
                      aria-label={`${device.name}, ${device.description}. Start pairing`}
                      className="w-full flex items-center gap-4 rounded-2xl bg-white shadow-sm p-3 text-left hover:shadow-md active:scale-[0.99] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FF]"
                    >
                      <span className="w-20 h-20 rounded-xl bg-slate-50 overflow-hidden shrink-0 flex items-center justify-center">
                        <img src={device.image} alt="" className="w-full h-full object-contain scale-125 mix-blend-multiply" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-base font-bold text-slate-900">{device.name}</span>
                        <span className="block mt-0.5 text-sm text-slate-500">{device.description}</span>
                      </span>
                      <Icons.ChevronRight size={20} className="shrink-0 text-slate-400" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            {/* Compact pairing guide */}
            <section aria-labelledby="pairing-title" className="mt-6">
              <h2 id="pairing-title" className="px-1 mb-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                How to pair
              </h2>
              <ol className="rounded-2xl bg-white shadow-sm px-4 py-1 divide-y divide-slate-100">
                {PAIRING_STEPS.map((text, i) => (
                  <li key={text} className="flex items-center gap-3 py-3">
                    <span className="w-6 h-6 shrink-0 rounded-full bg-blue-50 text-[#0061FF] text-xs font-bold flex items-center justify-center">
                      {i + 1}
                    </span>
                    <span className="text-sm text-slate-700">{text}</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <p className="shrink-0 px-5 pb-6 pt-2 text-center text-sm text-slate-600">
            Don't have a Minutex device yet?{' '}
            <a
              href={SHOP_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center min-h-11 font-bold text-[#0061FF] hover:text-blue-700"
            >
              Shop now
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </p>
        </>
      )}

      {/* ===== Step 2: searching, with turn-on / charge guide videos ===== */}
      {step === 'searching' && (
        <div className="flex-1 flex flex-col min-h-0 px-5 pb-8">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-2">Searching for {model.name}…</h1>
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
              aria-hidden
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
        deviceName={model.name}
        deviceId={model.mockId}
        image={model.image}
        onConnect={handleConnect}
        onClose={handleNotNow}
      />
    </div>,
    document.body
  );
}
