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
  if (!text || /AIza[0-9A-Za-z-_]{35}/.test(text) || /apiKey/i.test(text) || /secret/i.test(text)) {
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

export async function copyTripShareText(itinerary: {
  title: string;
  routeSummary: string;
  durationDays: number;
  totalBudget: number;
  currency?: string;
}): Promise<boolean> {
  const publicUrl = getCleanPublicUrl();
  const formattedBudget = formatCurrencyAmount(itinerary.totalBudget, itinerary.currency || 'USD');
  const shareText =
    `🏔️ ${itinerary.title}\n` +
    `📍 Route: ${itinerary.routeSummary}\n` +
    `⏱️ Duration: ${itinerary.durationDays} Days\n` +
    `💵 Estimated Budget: ${formattedBudget} (${itinerary.currency || 'USD'} total)\n\n` +
    `Plan your Kyrgyzstan journey: ${publicUrl}`;

  // Try native share on mobile if supported
  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    /mobile|android|iphone|ipad/i.test(navigator.userAgent || '')
  ) {
    try {
      await navigator.share({
        title: itinerary.title,
        text: shareText,
        url: publicUrl,
      });
      return true;
    } catch (err: any) {
      if (err.name === 'AbortError') return true; // User cancelled share sheet
    }
  }

  return safeClipboardWrite(shareText);
}

export async function copyDestinationShareText(destination: {
  name: string;
  region: string;
  altitude?: string;
}): Promise<boolean> {
  const publicUrl = getCleanPublicUrl();
  const shareText =
    `📍 ${destination.name}\n` +
    `🌍 Region: ${destination.region}\n` +
    (destination.altitude ? `⛰️ Altitude: ${destination.altitude}\n\n` : `\n`) +
    `Discover Kyrgyzstan with AI Travel Kyrgyzstan: ${publicUrl}`;

  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    /mobile|android|iphone|ipad/i.test(navigator.userAgent || '')
  ) {
    try {
      await navigator.share({
        title: destination.name,
        text: shareText,
        url: publicUrl,
      });
      return true;
    } catch (err: any) {
      if (err.name === 'AbortError') return true;
    }
  }

  return safeClipboardWrite(shareText);
}
