import React, { useEffect, useRef, useState } from 'react';
import { WifiOff } from 'lucide-react';

/**
 * Dev/demo trigger for failure states: true when the URL carries `?simulate=<name>`
 * (comma-separated values and hash-router query strings are supported too).
 */
export function isSimulated(name: string): boolean {
  if (typeof window === 'undefined') return false;
  const { search, hash } = window.location;
  const queries = [search, hash.includes('?') ? hash.slice(hash.indexOf('?')) : ''];
  return queries.some((q) =>
    new URLSearchParams(q)
      .getAll('simulate')
      .some((v) => v.split(',').map((s) => s.trim()).includes(name))
  );
}

/** Current connectivity. `?simulate=offline` forces offline for demos. */
export function getIsOnline(): boolean {
  if (typeof navigator === 'undefined') return true;
  return navigator.onLine && !isSimulated('offline');
}

/** Live connectivity, updated on the window's online/offline events. */
export function useOnlineStatus(): boolean {
  const [online, setOnline] = useState(getIsOnline);
  useEffect(() => {
    const update = () => setOnline(getIsOnline());
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    update();
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);
  return online;
}

/**
 * Slim, polite banner shown while the phone has no connection.
 * Renders nothing visible when online; a screen-reader-only status
 * briefly announces reconnection.
 */
export function OfflineBanner() {
  const online = useOnlineStatus();
  const wasOffline = useRef(!online);
  const [announceBack, setAnnounceBack] = useState(false);

  useEffect(() => {
    if (!online) {
      wasOffline.current = true;
      setAnnounceBack(false);
      return;
    }
    if (!wasOffline.current) return;
    wasOffline.current = false;
    setAnnounceBack(true);
    const timer = window.setTimeout(() => setAnnounceBack(false), 3000);
    return () => window.clearTimeout(timer);
  }, [online]);

  if (online) {
    return announceBack ? (
      <div role="status" className="sr-only">
        Back online
      </div>
    ) : null;
  }

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+0.5rem)] z-[2000] flex justify-center px-4 animate-in fade-in slide-in-from-top-2 duration-200"
    >
      <div className="flex max-w-full items-center gap-2 rounded-full bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-lg">
        <WifiOff size={14} aria-hidden="true" className="shrink-0" />
        <span className="truncate">You're offline. Recordings stay saved on this device.</span>
      </div>
    </div>
  );
}
