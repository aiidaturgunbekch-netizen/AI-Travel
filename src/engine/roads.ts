/**
 * Simplified road network of Kyrgyzstan between the places in the knowledge base.
 * Distances and drive times are rounded estimates for a car; minibuses are ~25% slower.
 */

export interface RoadEdge {
  a: string;
  b: string;
  km: number;
  hours: number;
  /** Rough gravel / mountain track: 4×4 strongly recommended, no regular minibuses. */
  rough?: boolean;
}

export const ROADS: RoadEdge[] = [
  // Chuy
  { a: 'bishkek', b: 'ala-archa', km: 40, hours: 0.9 },
  { a: 'bishkek', b: 'burana', km: 80, hours: 1.4 },
  { a: 'burana', b: 'chong-kemin', km: 70, hours: 1.4 },
  { a: 'burana', b: 'balykchy', km: 110, hours: 1.8 },
  { a: 'chong-kemin', b: 'balykchy', km: 75, hours: 1.3 },
  { a: 'bishkek', b: 'suusamyr', km: 160, hours: 3 },
  // Issyk-Kul
  { a: 'balykchy', b: 'cholpon-ata', km: 80, hours: 1.2 },
  { a: 'cholpon-ata', b: 'karakol', km: 150, hours: 2.4 },
  { a: 'balykchy', b: 'bokonbaevo', km: 85, hours: 1.4 },
  { a: 'bokonbaevo', b: 'skazka', km: 35, hours: 0.6 },
  { a: 'skazka', b: 'jeti-oguz', km: 105, hours: 1.8 },
  { a: 'jeti-oguz', b: 'karakol', km: 30, hours: 0.7 },
  { a: 'karakol', b: 'altyn-arashan', km: 30, hours: 2.5, rough: true },
  // Naryn
  { a: 'balykchy', b: 'kochkor', km: 60, hours: 1 },
  { a: 'kochkor', b: 'song-kul', km: 110, hours: 3, rough: true },
  { a: 'kochkor', b: 'naryn', km: 125, hours: 2 },
  { a: 'naryn', b: 'tash-rabat', km: 110, hours: 2.5, rough: true },
  { a: 'naryn', b: 'song-kul', km: 120, hours: 3.5, rough: true },
  { a: 'suusamyr', b: 'song-kul', km: 200, hours: 5, rough: true },
  // South
  { a: 'suusamyr', b: 'toktogul', km: 140, hours: 2.8 },
  { a: 'toktogul', b: 'tash-kumyr', km: 110, hours: 2 },
  { a: 'tash-kumyr', b: 'sary-chelek', km: 110, hours: 3, rough: true },
  { a: 'tash-kumyr', b: 'bazar-korgon', km: 70, hours: 1.2 },
  { a: 'bazar-korgon', b: 'arslanbob', km: 60, hours: 1.2 },
  { a: 'bazar-korgon', b: 'osh', km: 110, hours: 2 },
];

/** Junctions that are not destinations themselves but connect roads. */
export const JUNCTIONS: Record<string, { lat: number; lng: number }> = {
  balykchy: { lat: 42.46, lng: 76.19 },
  'tash-kumyr': { lat: 41.35, lng: 72.22 },
  'bazar-korgon': { lat: 41.04, lng: 72.75 },
};

/** Domestic flight Bishkek ⇄ Osh. */
export const FLIGHT_BISHKEK_OSH = { km: 600, hours: 1, costUsd: 45 };

type Graph = Record<string, { to: string; km: number; hours: number; rough: boolean }[]>;

const GRAPH: Graph = (() => {
  const g: Graph = {};
  for (const e of ROADS) {
    (g[e.a] ||= []).push({ to: e.b, km: e.km, hours: e.hours, rough: !!e.rough });
    (g[e.b] ||= []).push({ to: e.a, km: e.km, hours: e.hours, rough: !!e.rough });
  }
  return g;
})();

export interface Leg {
  from: string;
  to: string;
  km: number;
  hours: number;
  rough: boolean;
  /** Nodes along the way, including both ends. */
  path: string[];
}

const legCache = new Map<string, Leg | null>();

/** Shortest drive (by time) between two nodes — Dijkstra over the small road graph. */
export function shortestLeg(from: string, to: string, avoidRough = false): Leg | null {
  const key = `${from}|${to}|${avoidRough}`;
  if (legCache.has(key)) return legCache.get(key)!;
  if (from === to) {
    const leg = { from, to, km: 0, hours: 0, rough: false, path: [from] };
    legCache.set(key, leg);
    return leg;
  }
  const dist: Record<string, number> = { [from]: 0 };
  const prev: Record<string, { node: string; km: number; rough: boolean }> = {};
  const visited = new Set<string>();
  const queue = [from];
  while (queue.length) {
    queue.sort((x, y) => dist[x] - dist[y]);
    const node = queue.shift()!;
    if (visited.has(node)) continue;
    visited.add(node);
    if (node === to) break;
    for (const edge of GRAPH[node] || []) {
      // Rough edges are allowed only when they lead to the destination itself.
      if (avoidRough && edge.rough && edge.to !== to && node !== from) continue;
      const nd = dist[node] + edge.hours;
      if (dist[edge.to] === undefined || nd < dist[edge.to]) {
        dist[edge.to] = nd;
        prev[edge.to] = { node, km: edge.km, rough: edge.rough };
        queue.push(edge.to);
      }
    }
  }
  if (dist[to] === undefined) {
    legCache.set(key, null);
    return null;
  }
  const path = [to];
  let km = 0;
  let rough = false;
  let cur = to;
  while (cur !== from) {
    const p = prev[cur];
    km += p.km;
    rough = rough || p.rough;
    cur = p.node;
    path.unshift(cur);
  }
  const leg = { from, to, km, hours: Math.round(dist[to] * 10) / 10, rough, path };
  legCache.set(key, leg);
  return leg;
}
