import { PARTNERS } from '../config/partners';

const LANG: Record<string, string> = { en: 'en-gb', ru: 'ru', ky: 'ru' };

const fill = (template: string, values: Record<string, string>) =>
  template.replace(/\{(\w+)\}/g, (_, k: string) => encodeURIComponent(values[k] ?? ''));

/** Where to search for hotels when the place itself has few or none (nearest town). */
const BOOKING_AREA: Record<string, string> = {
  burana: 'Tokmok',
  'jeti-oguz': 'Karakol',
  'altyn-arashan': 'Karakol',
  skazka: 'Tamga',
  'song-kul': 'Kochkor',
  'tash-rabat': 'Naryn',
};

/** Booking.com search for a town/area in Kyrgyzstan. */
export function hotelSearchUrl(placeId: string, placeEn: string, adults: number, language: string): string {
  const q = new URLSearchParams({
    ss: `${BOOKING_AREA[placeId] || placeEn}, Kyrgyzstan`,
    group_adults: String(Math.max(1, adults)),
    no_rooms: String(Math.max(1, Math.ceil(adults / 2))),
    lang: LANG[language] || 'en-gb',
  });
  if (PARTNERS.bookingAid) q.set('aid', PARTNERS.bookingAid);
  return `https://www.booking.com/searchresults.html?${q.toString()}`;
}

/** Yurt camps and guesthouses that are not on booking sites: map search. */
export function yurtCampsUrl(placeEn: string, lat?: number, lng?: number): string {
  const q = encodeURIComponent(`yurt camp ${placeEn}`);
  return lat != null && lng != null
    ? `https://www.google.com/maps/search/${q}/@${lat},${lng},11z`
    : `https://www.google.com/maps/search/?api=1&query=${q}`;
}

/** WhatsApp chat with the partner driver, with the trip already written in. */
export function transferWhatsAppUrl(text: string): string | null {
  if (!PARTNERS.transferWhatsApp) return null;
  return `https://wa.me/${PARTNERS.transferWhatsApp}?text=${encodeURIComponent(text)}`;
}

/** Partner transfer booking page, if configured. */
export function transferBookingUrl(fromEn: string, toEn: string): string | null {
  if (!PARTNERS.transferUrl) return null;
  return fill(PARTNERS.transferUrl, { from: fromEn, to: toEn });
}

const IATA: Record<string, string> = { bishkek: 'FRU', osh: 'OSS' };

/** Flight search (Bishkek ↔ Osh). */
export function flightSearchUrl(fromId: string, toId: string): string {
  const from = IATA[fromId] || 'OSS';
  const to = IATA[toId] || 'FRU';
  if (PARTNERS.flightsUrl) return fill(PARTNERS.flightsUrl, { from, to });
  return `https://www.google.com/travel/flights?q=${encodeURIComponent(`Flights from ${from} to ${to}`)}`;
}

/** Route on the map, for travellers who drive themselves. */
export function directionsUrl(from: { lat: number; lng: number }, to: { lat: number; lng: number }): string {
  return `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${from.lat}%2C${from.lng}%3B${to.lat}%2C${to.lng}`;
}
