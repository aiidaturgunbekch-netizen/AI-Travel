/**
 * Tiny API helper that lets the app run both with the Express backend
 * (Gemini + Google Maps proxy) and as a purely static site (GitHub Pages).
 *
 * - `VITE_API_BASE` points the client at a remote backend (optional).
 * - `VITE_STATIC=true` skips every network call and uses the built-in data.
 * - When the backend is missing (404/405/HTML response, network error) the
 *   helpers resolve to `null` so callers can use their offline fallback.
 */
const API_BASE = ((import.meta.env.VITE_API_BASE as string | undefined) || '').replace(/\/$/, '');

export const IS_STATIC_BUILD = import.meta.env.VITE_STATIC === 'true' && !API_BASE;

export async function apiPost<T = any>(path: string, body: unknown): Promise<T | null> {
  if (IS_STATIC_BUILD) return null;
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const type = res.headers.get('content-type') || '';
    if (!type.includes('application/json')) return null; // static host answered with HTML
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function apiGet<T = any>(path: string): Promise<T | null> {
  if (IS_STATIC_BUILD) return null;
  try {
    const res = await fetch(`${API_BASE}${path}`);
    const type = res.headers.get('content-type') || '';
    if (!type.includes('application/json')) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
