import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export interface MapStop {
  /** Key used for selection (first day number at this stop). */
  dayNumber: number;
  /** Badge text, e.g. "3" or "3–4". */
  label: string;
  name: string;
  lat: number;
  lng: number;
}

export interface MapPoint {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

interface LeafletRouteMapProps {
  stops: MapStop[];
  path?: { lat: number; lng: number }[];
  /** Other places shown as small dots (e.g. everything in the knowledge base). */
  points?: MapPoint[];
  selectedDay?: number | null;
  onSelect?: (dayNumber: number) => void;
  onSelectPoint?: (id: string) => void;
  compact?: boolean;
  label: string;
}

const esc = (s: string) => s.replace(/[<>&"']/g, '');

const pinHtml = (stop: MapStop, selected: boolean, compact: boolean) =>
  `<div class="map-pin${selected ? ' map-pin-on' : ''}${compact ? ' map-pin-sm' : ''}">
    <span class="map-pin-n">${esc(stop.label)}</span><span class="map-pin-t">${esc(stop.name)}</span>
  </div>`;

/** Keyless interactive map on OpenStreetMap tiles. */
export const LeafletRouteMap: React.FC<LeafletRouteMapProps> = ({ stops, path, points, selectedDay, onSelect, onSelectPoint, compact = false, label }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const fitRef = useRef<(() => void) | null>(null);
  const touchedRef = useRef(false);
  const handlers = useRef({ onSelect, onSelectPoint });
  handlers.current = { onSelect, onSelectPoint };

  useEffect(() => {
    if (!hostRef.current || mapRef.current) return;
    const map = L.map(hostRef.current, {
      center: [41.6, 74.8],
      zoom: 6,
      zoomControl: !compact,
      attributionControl: true,
      scrollWheelZoom: !compact,
      dragging: !compact || !L.Browser.mobile,
    });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 17,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    // The container may get its size after mount (lazy load, flex layout).
    // once the user moves the map, stop auto-fitting it on resize
    map.on('mousedown touchstart wheel', () => (touchedRef.current = true));
    const ro = new ResizeObserver(() => {
      map.invalidateSize();
      if (!touchedRef.current) fitRef.current?.();
    });
    ro.observe(hostRef.current);
    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, [compact]);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;
    layer.clearLayers();

    for (const p of points ?? []) {
      L.circleMarker([p.lat, p.lng], { radius: 5, color: '#ffffff', weight: 1.5, fillColor: '#74777d', fillOpacity: 0.9 })
        .bindTooltip(esc(p.name), { direction: 'top', offset: [0, -4] })
        .on('click', () => handlers.current.onSelectPoint?.(p.id))
        .addTo(layer);
    }

    const line = path && path.length >= 2 ? path : stops;
    if (line.length >= 2) {
      L.polyline(
        line.map((p) => [p.lat, p.lng] as [number, number]),
        { color: '#00696d', weight: compact ? 3 : 4, opacity: 0.85 }
      ).addTo(layer);
    }

    stops.forEach((s) => {
      L.marker([s.lat, s.lng], {
        icon: L.divIcon({ className: 'map-pin-wrap', html: pinHtml(s, selectedDay === s.dayNumber, compact), iconSize: [0, 0] }),
        title: s.name,
        keyboard: !compact,
        zIndexOffset: selectedDay === s.dayNumber ? 1000 : 0,
      })
        .on('click', () => handlers.current.onSelect?.(s.dayNumber))
        .addTo(layer);
    });

    const fit = () => {
      if (stops.length === 1) map.setView([stops[0].lat, stops[0].lng], 9);
      else if (stops.length > 1) {
        map.fitBounds(L.latLngBounds(stops.map((s) => [s.lat, s.lng] as [number, number])), { paddingTopLeft: compact ? [24, 44] : [50, 70], paddingBottomRight: compact ? [24, 16] : [50, 30], maxZoom: 10 });
      }
    };
    fitRef.current = fit;
    touchedRef.current = false;
    fit();
  }, [stops, path, points, selectedDay, compact]);

  useEffect(() => {
    const s = stops.find((x) => x.dayNumber === selectedDay);
    if (s && mapRef.current) mapRef.current.panTo([s.lat, s.lng]);
  }, [selectedDay]); // eslint-disable-line react-hooks/exhaustive-deps

  return <div ref={hostRef} className="w-full h-full z-0 map-host" role="region" aria-label={label} />;
};

export default LeafletRouteMap;
