import { useEffect } from 'react';
import { KEYS, usePersistentState } from './persist';

export type ThemeMode = 'light' | 'dark' | 'system';

const media = () => (typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null);

function apply(mode: ThemeMode) {
  const dark = mode === 'dark' || (mode === 'system' && !!media()?.matches);
  document.documentElement.classList.toggle('dark', dark);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0f1416' : '#00696d');
}

/** Light / dark / follow-the-system theme, remembered on the device. */
export function useTheme() {
  const [mode, setMode] = usePersistentState<ThemeMode>(KEYS.theme, 'system');
  useEffect(() => {
    apply(mode);
    if (mode !== 'system') return;
    const mq = media();
    const onChange = () => apply('system');
    mq?.addEventListener('change', onChange);
    return () => mq?.removeEventListener('change', onChange);
  }, [mode]);
  return [mode, setMode] as const;
}
