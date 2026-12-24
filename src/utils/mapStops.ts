import type { DayItinerary, GeneratedItinerary } from '../types';
import type { MapStop } from '../components/LeafletRouteMap';
import { findCoordinates } from './gazetteer';
import { PLACE_BY_ID } from '../data/places';

export function dayCoords(day: DayItinerary): { lat: number; lng: number } | null {
  if (typeof day.lat === 'number' && typeof day.lng === 'number') return { lat: day.lat, lng: day.lng };
  if (day.placeId && PLACE_BY_ID[day.placeId]) return PLACE_BY_ID[day.placeId];
  return findCoordinates(day.location);
}

/** One pin per stop: consecutive nights at the same place share a pin ("3–4"). */
export function stopsFromItinerary(it: GeneratedItinerary): MapStop[] {
  const out: MapStop[] = [];
  for (const day of it.days) {
    const c = dayCoords(day);
    if (!c) continue;
    const prev = out[out.length - 1];
    if (prev && Math.abs(prev.lat - c.lat) < 1e-4 && Math.abs(prev.lng - c.lng) < 1e-4) {
      const first = prev.label.split('–')[0];
      prev.label = `${first}–${day.dayNumber}`;
      continue;
    }
    out.push({ dayNumber: day.dayNumber, label: String(day.dayNumber), name: day.location, lat: c.lat, lng: c.lng });
  }
  // A loop ends where it started: don't draw the start pin twice.
  if (out.length > 1) {
    const a = out[0];
    const b = out[out.length - 1];
    if (Math.abs(a.lat - b.lat) < 1e-4 && Math.abs(a.lng - b.lng) < 1e-4) {
      a.label = `${a.label}·${b.label}`;
      out.pop();
    }
  }
  return out;
}

export function routePath(it: GeneratedItinerary, stops: MapStop[]) {
  if (it.path && it.path.length >= 2) return it.path;
  const pts = it.days.map(dayCoords).filter(Boolean) as { lat: number; lng: number }[];
  return pts.length >= 2 ? pts : stops;
}
