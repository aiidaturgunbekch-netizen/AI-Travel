/**
 * Partner (affiliate) settings. Everything is optional: with no value the
 * buttons still work, they just open the regular search without a partner id.
 *
 * Set them as build-time variables (GitHub: Settings → Secrets and variables →
 * Actions → Variables; Vercel: Settings → Environment Variables). They are
 * public ids, not secrets — they end up in the page anyway.
 *
 *   VITE_BOOKING_AID        Booking.com affiliate id (aid)
 *   VITE_TRANSFER_WHATSAPP  phone of your partner driver/transfer service, e.g. 996555123456
 *   VITE_TRANSFER_URL       transfer booking page; {from} and {to} are replaced with place names
 *   VITE_FLIGHTS_URL        flight search page; {from} and {to} are replaced with IATA codes
 */
const env = import.meta.env as Record<string, string | undefined>;

export const PARTNERS = {
  bookingAid: (env.VITE_BOOKING_AID || '').trim(),
  transferWhatsApp: (env.VITE_TRANSFER_WHATSAPP || '').replace(/\D/g, ''),
  transferUrl: (env.VITE_TRANSFER_URL || '').trim(),
  flightsUrl: (env.VITE_FLIGHTS_URL || '').trim(),
};

/** True when at least one link earns a commission (then the disclosure note is shown). */
export const HAS_AFFILIATE = Boolean(PARTNERS.bookingAid || PARTNERS.transferUrl || PARTNERS.flightsUrl);
