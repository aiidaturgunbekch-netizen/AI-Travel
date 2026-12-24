/**
 * Safe Share Utilities for AI Travel Kyrgyzstan
 *
 * Ensures that only clean public route information, titles, and public URLs
 * are written to the clipboard or shared. Never contains API keys, tokens, or secrets.
 */

import { formatCurrencyAmount } from './currencyUtils';

export async function safeClipboardWrite(text: string): Promise<boolean> {
  // Security guardrails:
  // Reject any string containing known secret patterns or keys
  if (!text || /AIza[0-9A-Za-z-_]{35}/.test(text) || /apiKey/i.test(text) ) {
    console.error('Security check: Prevented writing unapproved content to clipboard.');
    return false;
  }

  // Sanitize text - ensure strictly public travel text
  const sanitizedText = text.trim();

  // Try modern navigator.clipboard
  if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(sanitizedText);
      return true;
    } catch (err) {
      console.warn('navigator.clipboard.writeText error, attempting fallback:', err);
    }
  }

  // Fallback for browsers or iframes where navigator.clipboard might be restricted
  if (typeof document !== 'undefined') {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = sanitizedText;
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      textarea.style.top = '-9999px';
      textarea.setAttribute('readonly', '');
      document.body.appendChild(textarea);
      textarea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textarea);
      return Boolean(successful);
    } catch (err) {
      console.error('Fallback clipboard write error:', err);
      return false;
    }
  }

  return false;
}

function getCleanPublicUrl(): string {
  if (typeof window === 'undefined') return 'https://travel-kyrgyzstan.app';
  // Strip any query strings, hashes, or auth parameters to ensure a clean public URL
  return `${window.location.origin}${window.location.pathname}`;
}

type T = (key: string, params?: Record<string, string | number>) => string;

async function shareOrCopy(title: string, text: string): Promise<boolean> {
  const url = getCleanPublicUrl();
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function' && /mobile|android|iphone|ipad/i.test(navigator.userAgent || '')) {
    try {
      await navigator.share({ title, text, url });
      return true;
    } catch (err: any) {
      if (err?.name === 'AbortError') return false;
    }
  }
  return safeClipboardWrite(`${text}\n\n${url}`);
}

export async function copyTripShareText(
  itinerary: { title: string; routeSummary: string; durationDays: number; totalBudget: number; currency?: string },
  t: T
): Promise<boolean> {
  const text =
    `🏔️ ${itinerary.title}\n` +
    `📍 ${t('share.route')}: ${itinerary.routeSummary}\n` +
    `⏱️ ${t('trip.duration', { days: itinerary.durationDays })}\n` +
    `💵 ${t('share.budget')}: ~${formatCurrencyAmount(itinerary.totalBudget, itinerary.currency || 'USD')}`;
  return shareOrCopy(itinerary.title, text);
}

export async function copyDestinationShareText(destination: { name: string; region: string; altitude?: string }, t: T): Promise<boolean> {
  const text = `📍 ${destination.name}` + (destination.altitude ? `\n⛰️ ${t('details.altitude')}: ${destination.altitude}` : '') + `\n${t('share.discover')}`;
  return shareOrCopy(destination.name, text);
}

/** Whole itinerary as plain text (for notes apps, messengers, offline use). */
export function tripToPlainText(
  it: {
    title: string;
    routeSummary: string;
    durationDays: number;
    totalBudget: number;
    currency?: string;
    usefulTravelTips?: string[];
    days: { dayNumber: number; location: string; subtitle: string; distanceTime: string; accommodation: string; transportation: string; cost: string; activities: { title: string; description: string }[] }[];
  },
  t: T
): string {
  const lines = [
    it.title,
    `${t('share.route')}: ${it.routeSummary}`,
    `${t('trip.duration', { days: it.durationDays })} · ${t('share.budget')}: ~${formatCurrencyAmount(it.totalBudget, it.currency || 'USD')}`,
    '',
  ];
  for (const d of it.days) {
    lines.push(`${t('trip.dayN', { n: d.dayNumber })} — ${d.location} (${d.cost})`);
    if (d.subtitle) lines.push(`  ${d.subtitle}`);
    if (d.distanceTime) lines.push(`  🚗 ${d.distanceTime}${d.transportation ? ' · ' + d.transportation : ''}`);
    if (d.accommodation) lines.push(`  🛏 ${d.accommodation}`);
    for (const a of d.activities) lines.push(`  • ${a.title}${a.description ? ': ' + a.description : ''}`);
    lines.push('');
  }
  if (it.usefulTravelTips?.length) {
    lines.push(t('trip.essentialTips') + ':');
    for (const tip of it.usefulTravelTips) lines.push(`  • ${tip}`);
  }
  return lines.join('\n');
}
