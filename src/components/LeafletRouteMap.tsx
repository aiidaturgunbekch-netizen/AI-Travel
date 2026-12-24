import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export interface MapStop {
  dayNumber: number;
  name: string;
  lat: number;
  lng: number;
}

interface LeafletRouteMapProps {
  stops: MapStop[];
  path?: { lat: number; lng: number }[];
  selectedDay?: number | null;
  onSelect?: (dayNumber: number) => void;
  compact?: boolean;
}

const pinHtml = (stop: MapStop, selected: boolean, compact: boolean) =>
  `<div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%)">
    <div style="display:flex;align-items:center;gap:4px;padding:${compact ? '2px 7px' : '4px 9px'};border-radius:999px;color:#fff;font:700 ${compact ? 10 : 11}px 'Plus Jakarta Sans',sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.3);white-space:nowrap;background:${selected ? '#000308' : '#00696d'};${selected ? 'outline:2px solid #94f2f7;' : ''}">
      <span style="width:15px;height:15px;border-radius:50%;background:rgba(255,255,255,.22);display:inline-flex;align-items:center;justify-content:center;font-size:9px">${stop.dayNumber}</span>
      <span style="max-width:${compact ? 80 : 100}px;overflow:hidden;text-overflow:ellipsis">${stop.name.replace(/[<>&"]/g, '')}</span>
    </div>
    <div style="width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:6px solid ${selected ? '#000308' : '#00696d'}"></div>
  </div>`;

/** Keyless interactive map (OpenStreetMap tiles) used when no Google Maps key is configured. */
export const LeafletRouteMap: React.FC<LeafletRouteMapProps> = ({
  stops,
  path,
  selectedDay,
  onSelect,
  compact = false,
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  useEffect(() => {
    if (!hostRef.current || mapRef.current) return;
    const map = L.map(hostRef.current, {
      center: [42.0, 75.5],
      zoom: 7,
      zoomControl: !compact,
      attributionControl: true,
      scrollWheelZoom: !compact,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    return () => {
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

    const line = path && path.length >= 2 ? path : stops;
    if (line.length >= 2) {
      L.polyline(
        line.map((p) => [p.lat, p.lng] as [number, number]),
        { color: '#00696d', weight: 4, opacity: 0.9 }
      ).addTo(layer);
    }

    stops.forEach((s) => {
      const marker = L.marker([s.lat, s.lng], {
        icon: L.divIcon({
          className: '',
          html: pinHtml(s, selectedDay === s.dayNumber, compact),
          iconSize: [0, 0],
        }),
        title: s.name,
        keyboard: true,
      });
      marker.on('click', () => onSelectRef.current?.(s.dayNumber));
      marker.addTo(layer);
    });

    if (stops.length === 1) map.setView([stops[0].lat, stops[0].lng], 9);
    else if (stops.length > 1) {
      map.fitBounds(L.latLngBounds(stops.map((s) => [s.lat, s.lng] as [number, number])), {
        padding: [40, 40],
      });
    }
  }, [stops, path, selectedDay, compact]);

  useEffect(() => {
    const s = stops.find((x) => x.dayNumber === selectedDay);
    if (s && mapRef.current) mapRef.current.panTo([s.lat, s.lng]);
  }, [selectedDay]); // eslint-disable-line react-hooks/exhaustive-deps

  return <div ref={hostRef} className="w-full h-full z-0" role="application" aria-label="Route map" />;
};

export default LeafletRouteMap;
