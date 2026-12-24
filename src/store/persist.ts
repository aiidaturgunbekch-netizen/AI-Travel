import { useEffect, useRef, useState } from 'react';

/**
 * Tiny localStorage persistence. Everything stays on the user's device:
 * nothing is sent to a server.
 */
const PREFIX = 'ai_travel_kyrgyzstan_';

export const KEYS = {
  trips: 'trips_v2',
  currentTripId: 'current_trip_v2',
  bookmarks: 'bookmarks_v2',
  theme: 'theme',
  profile: 'profile_v2',
} as const;

export function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStored<T>(key: string, value: T) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Storage full or disabled (private mode): the app keeps working in memory.
  }
}

/** useState that survives reloads and stays in sync between open tabs. */
export function usePersistentState<T>(key: string, fallback: T | (() => T)) {
  const [value, setValue] = useState<T>(() => {
    const stored = readStored<T | null>(key, null);
    return stored ?? (typeof fallback === 'function' ? (fallback as () => T)() : fallback);
  });
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    writeStored(key, value);
  }, [key, value]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== PREFIX + key || e.newValue === null) return;
      const next = readStored<T | null>(key, null);
      if (next !== null) setValue(next);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key]);

  return [value, setValue] as const;
}
