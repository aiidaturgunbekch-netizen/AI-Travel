/** Offline coordinates of the places used by the curated itineraries. */
export interface LatLng {
  lat: number;
  lng: number;
}

const PLACES: Record<string, LatLng> = {
  bishkek: { lat: 42.8746, lng: 74.5698 },
  'ala-archa': { lat: 42.5645, lng: 74.4828 },
  'ala archa': { lat: 42.5645, lng: 74.4828 },
  'issyk-kul': { lat: 42.45, lng: 77.1 },
  'issyk kul': { lat: 42.45, lng: 77.1 },
  cholpon: { lat: 42.65, lng: 77.08 },
  karakol: { lat: 42.4907, lng: 78.3936 },
  'jeti-oguz': { lat: 42.33, lng: 78.2386 },
  'jeti oguz': { lat: 42.33, lng: 78.2386 },
  'song-kul': { lat: 41.758, lng: 75.148 },
  'song kul': { lat: 41.758, lng: 75.148 },
  'tash rabat': { lat: 41.1378, lng: 75.2894 },
  'tash-rabat': { lat: 41.1378, lng: 75.2894 },
  osh: { lat: 40.5283, lng: 72.7985 },
  'chong-kemin': { lat: 42.7, lng: 76.05 },
  naryn: { lat: 41.4287, lng: 75.9911 },
  bokonbaevo: { lat: 42.106, lng: 76.993 },
  skazka: { lat: 42.1583, lng: 77.3514 },
  'fairy tale': { lat: 42.1583, lng: 77.3514 },
  barskoon: { lat: 42.1542, lng: 77.6 },
  kochkor: { lat: 42.2167, lng: 75.75 },
  'altyn-arashan': { lat: 42.37, lng: 78.61 },
  'altyn arashan': { lat: 42.37, lng: 78.61 },
  burana: { lat: 42.7472, lng: 75.25 },
  'boom gorge': { lat: 42.5, lng: 76.2 },
  arslanbob: { lat: 41.3333, lng: 72.9333 },
  sary: { lat: 42.45, lng: 77.1 },
  talas: { lat: 42.52, lng: 72.24 },
  'jalal-abad': { lat: 40.9333, lng: 72.9833 },
  'suusamyr': { lat: 42.15, lng: 73.9 },
  'sary-chelek': { lat: 41.8, lng: 71.95 },
  'kel-suu': { lat: 41.0, lng: 78.7 },
};

/** Returns coordinates for a known place, or `null` (never invents a position). */
export function findCoordinates(name: string): LatLng | null {
  const lower = (name || '').toLowerCase();
  for (const [key, coords] of Object.entries(PLACES)) {
    if (lower.includes(key)) return coords;
  }
  return null;
}

const CIRCUIT: LatLng[] = [
  PLACES.bishkek,
  PLACES['ala-archa'],
  PLACES['issyk-kul'],
  PLACES.karakol,
  PLACES['jeti-oguz'],
];

/** Like `findCoordinates`, but falls back to a step on the default circuit. */
export function resolveCoordinates(name: string, fallbackIdx: number): LatLng {
  return findCoordinates(name) ?? CIRCUIT[fallbackIdx % CIRCUIT.length];
}
