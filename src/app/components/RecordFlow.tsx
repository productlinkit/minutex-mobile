import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icons } from './Icons';
import { toast } from 'sonner';
import { DeviceFoundSheet } from './DeviceFoundSheet';

type Screen = 'main' | 'device' | 'deviceRecord';
type DeviceState = 'idle' | 'scanning' | 'found' | 'connected';

interface RecordFlowProps {
  isOpen: boolean;
  onClose: () => void;
  /** Called when the user starts recording with the phone microphone. */
  onStartRecording?: () => void;
  /** Called when a recording made with the external device is finished. */
  onFinishRecording?: () => void;
}

const MAX_MB = 90;
const DEVICE_NAME = 'CB08';
const DEVICE_ID = 'D1:A1:C5:00:03:CA';

const formatTime = (seconds: number) => {
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  return `${mm}:${ss}`;
};

/**
 * Mobile recording flow: phone microphone, audio upload, or a paired
 * Bluetooth recorder. Rendered as a full-screen sheet on phones only.
 */
export function RecordFlow({ isOpen, onClose, onStartRecording, onFinishRecording }: RecordFlowProps) {
  const [screen, setScreen] = useState<Screen>('main');
  const [device, setDevice] = useState<DeviceState>('idle');
  const [seconds, setSeconds] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [isDeviceSheetOpen, setIsDeviceSheetOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset whenever the sheet is opened
  useEffect(() => {
    if (!isOpen) return;
    setScreen('main');
    setDevice('idle');
    setSeconds(0);
    setIsRecording(false);
    setIsDeviceSheetOpen(false);
  }, [isOpen]);

  // Scanning finds the device after a moment
  useEffect(() => {
    if (device !== 'scanning') return;
    const timer = window.setTimeout(() => {
      setDevice('found');
      setIsDeviceSheetOpen(true);
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [device]);

  // Recording timer for the external device screen
  useEffect(() => {
    if (!isRecording) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [isRecording]);

  if (!isOpen) return null;

  const megabytes = Math.min(seconds * 0.12, MAX_MB);
  const kilobytes = Math.round(seconds * 120);

  const goBack = () => {
    if (screen === 'deviceRecord') {
      setIsRecording(false);
      setSeconds(0);
      setScreen('device');
      return;
    }
    if (screen === 'device') {
      setScreen('main');
      return;
    }
    onClose();
  };

  const handleUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    toast.success(`Generating notes from ${file.name}`);
    onClose();
  };

  const handleConnectDevice = () => {
    setIsDeviceSheetOpen(false);
    setDevice('connected');
    toast.success('Connected to ' + DEVICE_NAME);
  };

  const handleStopDeviceRecording = () => {
    setIsRecording(false);
    toast.success('Recording saved from ' + DEVICE_NAME);
    onClose();
    onFinishRecording?.();
  };

  const title =
    screen === 'main'
      ? 'Record Meeting'
      : screen === 'device'
      ? 'External Device'
      : 'Record with External Device';

  return createPortal(
    <div className="lg:hidden fixed inset-0 z-[1500] bg-slate-50 flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-200">
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-4 bg-white border-b border-slate-100 shrink-0">
        <button
          onClick={goBack}
          aria-label="Back"
          className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <Icons.ArrowLeft size={20} />
        </button>
        <h2 className="flex-1 text-center text-base font-bold text-slate-800 pr-9 truncate">{title}</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {/* ===== Screen 1: record with the phone ===== */}
        {screen === 'main' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
            <div className="flex flex-col items-center pt-2">
              <div className="w-24 h-24 rounded-full bg-blue-50 flex items-center justify-center mb-5">
                <Icons.Mic size={40} className="text-[#0061FF]" />
              </div>
              <p className="text-4xl font-bold text-slate-800 tracking-tight">{formatTime(0)}</p>
              <p className="text-sm text-slate-400 mt-2">
                <span className="font-bold text-slate-500">0.0 MB</span> / {MAX_MB} MB
              </p>
              <div className="w-full h-1 rounded-full bg-slate-100 mt-4" />
            </div>

            <button
              onClick={() => {
                onClose();
                onStartRecording?.();
              }}
              className="w-full py-3.5 rounded-xl bg-[#0061FF] text-white text-sm font-bold shadow-lg shadow-[#0061FF]/15 hover:bg-[#0052d6] transition-colors"
            >
              Start Recording
            </button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-100" />
              </div>
              <div className="relative flex justify-center">
                <span className="px-3 bg-white text-xs font-bold text-slate-400">OR</span>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center gap-3 p-4 rounded-xl border border-slate-200 text-left hover:border-blue-200 hover:bg-blue-50/40 transition-colors"
              >
                <Icons.Upload size={18} className="text-[#0061FF] shrink-0" />
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-slate-800">Upload Audio File</span>
                  <span className="block text-xs text-slate-400">Upload an audio file</span>
                </span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*,video/*"
                className="hidden"
                onChange={handleUpload}
              />

              <button
                onClick={() => setScreen('device')}
                className="w-full flex items-center gap-3 p-4 rounded-xl border border-slate-200 text-left hover:border-blue-200 hover:bg-blue-50/40 transition-colors"
              >
                <Icons.Bluetooth size={18} className="text-[#0061FF] shrink-0" />
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-slate-800">Record with Bluetooth External Device</span>
                  <span className="block text-xs text-slate-400">Use a paired Bluetooth external device</span>
                </span>
              </button>
            </div>

            <div className="rounded-xl bg-amber-50 border border-amber-100 p-3.5">
              <p className="text-xs text-amber-800 leading-relaxed">
                ⚠️ Keep the app open while recording. If another app grabs the mic, recording will stop automatically and
                the audio captured so far will still upload.
              </p>
            </div>
          </div>
        )}

        {/* ===== Screens 2-4: the external device ===== */}
        {screen === 'device' && (
          <div className="space-y-4">
            {device === 'connected' ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="text-sm font-bold text-slate-800">Connected</span>
                </div>
                <dl className="space-y-2.5 pb-5 border-b border-slate-100">
                  {[
                    ['Device', DEVICE_ID],
                    ['Battery', '—'],
                    ['Storage free', '—'],
                    ['Firmware', '—'],
                  ].map(([label, value]) => (
                    <div key={label} className="flex items-center justify-between gap-3 text-sm">
                      <dt className="text-slate-400">{label}</dt>
                      <dd className="font-medium text-slate-700 truncate">{value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="space-y-3 pt-5">
                  <button
                    onClick={() => {
                      setSeconds(0);
                      setScreen('deviceRecord');
                    }}
                    className="w-full py-3.5 rounded-xl bg-[#0061FF] text-white text-sm font-bold shadow-lg shadow-[#0061FF]/15 hover:bg-[#0052d6] transition-colors"
                  >
                    Record with this device
                  </button>
                  <button
                    onClick={() => toast.success('Recordings synced from ' + DEVICE_NAME)}
                    className="w-full py-3.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-50 transition-colors"
                  >
                    Sync recordings
                  </button>
                  <button
                    onClick={() => {
                      setDevice('found');
                      toast.info('Disconnected from ' + DEVICE_NAME);
                    }}
                    className="w-full py-3.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-50 transition-colors"
                  >
                    Disconnect
                  </button>
                  <button
                    onClick={() => {
                      setDevice('idle');
                      toast.info(DEVICE_NAME + ' forgotten');
                    }}
                    className="w-full py-2 text-sm font-medium text-slate-500 hover:text-slate-700 transition-colors"
                  >
                    Forget device
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="bg-white rounded-2xl border border-slate-200 px-5 py-4 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                  <span className="text-sm font-medium text-slate-600">Not connected</span>
                </div>

                <button
                  onClick={() => setDevice(device === 'scanning' ? 'idle' : 'scanning')}
                  className="w-full py-3.5 rounded-xl bg-[#0061FF] text-white text-sm font-bold shadow-lg shadow-[#0061FF]/15 hover:bg-[#0052d6] transition-colors"
                >
                  {device === 'scanning' ? 'Stop scanning' : 'Scan for devices'}
                </button>

                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 px-1">Nearby devices</p>

                  {device === 'found' ? (
                    <div className="bg-white rounded-2xl border border-slate-200 px-5 py-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-800">{DEVICE_NAME}</p>
                        <p className="text-xs text-slate-400 truncate">{DEVICE_ID}</p>
                      </div>
                      <button
                        onClick={() => setIsDeviceSheetOpen(true)}
                        className="shrink-0 text-sm font-bold text-[#0061FF] hover:text-blue-700 transition-colors"
                      >
                        Connect
                      </button>
                    </div>
                  ) : (
                    <div className="bg-white rounded-2xl border border-slate-200 px-5 py-6 text-center">
                      <p className="text-sm text-slate-400">
                        {device === 'scanning' ? (
                          <span className="inline-flex items-center gap-2">
                            <Icons.RefreshCw size={14} className="animate-spin" />
                            Scanning for devices…
                          </span>
                        ) : (
                          'Tap Scan to find your Bluetooth external device.'
                        )}
                      </p>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* ===== Screen 5: recording with the device ===== */}
        {screen === 'deviceRecord' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col items-center">
              <span
                className={`w-3 h-3 rounded-full mb-4 ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-slate-300'}`}
              />
              <p className="text-5xl font-bold text-slate-800 tracking-tight">{formatTime(seconds)}</p>
              <p className="text-sm text-slate-400 mt-2">{kilobytes} KB</p>
              <p className="text-sm font-bold text-slate-600 mt-3">{isRecording ? 'Recording' : 'Ready'}</p>
            </div>

            <button
              onClick={() => (isRecording ? handleStopDeviceRecording() : setIsRecording(true))}
              className={`w-full py-3.5 rounded-xl text-white text-sm font-bold shadow-lg transition-colors ${
                isRecording
                  ? 'bg-red-500 shadow-red-500/15 hover:bg-red-600'
                  : 'bg-[#0061FF] shadow-[#0061FF]/15 hover:bg-[#0052d6]'
              }`}
            >
              {isRecording ? 'Stop recording' : 'Start recording'}
            </button>

            <p className="text-xs text-slate-400 leading-relaxed text-center px-2">
              The device mirrors the timer on its display. You can also use its physical button to start, pause, and
              stop — the app stays in sync.
            </p>
          </div>
        )}
      </div>

      <DeviceFoundSheet
        isOpen={isDeviceSheetOpen}
        deviceName={DEVICE_NAME}
        deviceId={DEVICE_ID}
        onConnect={handleConnectDevice}
        onClose={() => setIsDeviceSheetOpen(false)}
      />
    </div>,
    document.body
  );
}
