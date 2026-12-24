import { useEffect, useState } from 'react';
import { apiGet, IS_STATIC_BUILD } from '../utils/api';
import { useOnline } from './online';

let cached: Promise<boolean> | null = null;

/** Asks the backend once whether Gemini is configured (GET /api/health → hasApiKey). */
function checkAi(): Promise<boolean> {
  if (IS_STATIC_BUILD) return Promise.resolve(false);
  if (!cached) {
    cached = apiGet<{ hasApiKey?: boolean }>('/api/health').then((r) => !!r?.hasApiKey);
    // a failed check (offline, cold start) is retried next time
    cached.then((ok) => {
      if (!ok) cached = null;
    });
  }
  return cached;
}

/** True when the AI backend is reachable and has a Gemini key. */
export function useAiAvailable(): boolean {
  const online = useOnline();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!online || IS_STATIC_BUILD) {
      setReady(false);
      return;
    }
    let alive = true;
    checkAi().then((ok) => alive && setReady(ok));
    return () => {
      alive = false;
    };
  }, [online]);
  return ready && online;
}
