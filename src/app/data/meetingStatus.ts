import { useSyncExternalStore } from 'react';
import { meetings, type MeetingStatus } from './mockData';

/**
 * Live status of each meeting, shared by the meeting cards and the meeting
 * page, so re-processing a failed meeting in one place updates the other.
 * Seeded from the mock data; there is no backend, so processing is simulated.
 */

/** Why a meeting failed, shown with the Re-process action */
export const FAILURE_REASON = 'The audio was too quiet or noisy to transcribe.';

// Simulated time for the AI to transcribe and summarise
const PROCESSING_MS = 6000;

const statuses = new Map<string, MeetingStatus>(
  meetings.map((m) => [m.id, (m.status ?? 'completed') as MeetingStatus])
);
const listeners = new Set<() => void>();
const timers = new Map<string, number>();
// Bumped on every change so useSyncExternalStore sees a new snapshot
let version = 0;

function emit() {
  version += 1;
  listeners.forEach((l) => l());
}

export function getMeetingStatus(id: string | null | undefined): MeetingStatus {
  if (!id) return 'completed';
  return statuses.get(id) ?? 'completed';
}

function setMeetingStatus(id: string, status: MeetingStatus) {
  statuses.set(id, status);
  // Keep the mock object in sync for anything reading it directly
  const m = meetings.find((x) => x.id === id);
  if (m) m.status = status;
  emit();
}

/** Start re-processing a failed meeting; it becomes "completed" after a short wait */
export function reprocessMeeting(id: string) {
  window.clearTimeout(timers.get(id));
  setMeetingStatus(id, 'processing');
  timers.set(
    id,
    window.setTimeout(() => {
      timers.delete(id);
      setMeetingStatus(id, 'completed');
    }, PROCESSING_MS)
  );
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Current status of one meeting, re-rendering when it changes */
export function useMeetingStatus(id: string | null | undefined): MeetingStatus {
  useSyncExternalStore(subscribe, () => version);
  return getMeetingStatus(id);
}
