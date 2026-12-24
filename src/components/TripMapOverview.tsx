import React, { useState, useEffect, useRef } from 'react';
import {
  APIProvider,
  Map,
  AdvancedMarker,
  useMap,
} from '@vis.gl/react-google-maps';
import { GeneratedItinerary } from '../types';
import { decodeGooglePolyline } from '../utils/polylineUtils';
import { useI18n } from '../i18n';

interface TripMapOverviewProps {
  itinerary: GeneratedItinerary;
  onViewRouteOnMap: () => void;
  onShowToast: (msg: string, icon?: string) => void;
}

interface WaypointStop {
  dayNumber: number;
  name: string;
  lat: number;
  lng: number;
}

const DEFAULT_COORDS: Record<string, { lat: number; lng: number }> = {
  bishkek: { lat: 42.8746, lng: 74.5698 },
  'ala-archa': { lat: 42.5645, lng: 74.4828 },
  'issyk-kul': { lat: 42.45, lng: 77.1 },
  karakol: { lat: 42.4907, lng: 78.3936 },
  'jeti-oguz': { lat: 42.33, lng: 78.2386 },
  'song-kul': { lat: 41.758, lng: 75.148 },
  'tash rabat': { lat: 41.1378, lng: 75.2894 },
  osh: { lat: 40.5283, lng: 72.7985 },
  'chong-kemin': { lat: 42.7, lng: 76.05 },
  naryn: { lat: 41.4287, lng: 75.9911 },
  bokonbaevo: { lat: 42.106, lng: 76.993 },
  skazka: { lat: 42.1583, lng: 77.3514 },
  'fairy tale': { lat: 42.1583, lng: 77.3514 },
  barskoon: { lat: 42.1542, lng: 77.6 },
  kochkor: { lat: 42.2167, lng: 75.75 },
  'altyn-arashan': { lat: 42.37, lng: 78.61 },
  burana: { lat: 42.7472, lng: 75.25 },
};

function resolveCoordinates(name: string, fallbackIdx: number): { lat: number; lng: number } {
  const lower = (name || '').toLowerCase();
  for (const [key, coords] of Object.entries(DEFAULT_COORDS)) {
    if (lower.includes(key)) {
      return coords;
    }
  }
  // Default Kyrgyzstan circuit fallback step
  const fallbackPoints = [
    { lat: 42.8746, lng: 74.5698 },
    { lat: 42.5645, lng: 74.4828 },
    { lat: 42.45, lng: 77.1 },
    { lat: 42.4907, lng: 78.3936 },
    { lat: 42.33, lng: 78.2386 },
  ];
  return fallbackPoints[fallbackIdx % fallbackPoints.length];
}

const MiniMapRouteRenderer: React.FC<{
  waypoints: WaypointStop[];
  polylinePoints: { lat: number; lng: number }[];
}> = ({ waypoints, polylinePoints }) => {
  const map = useMap();
  const polylineRef = useRef<google.maps.Polyline | null>(null);

  useEffect(() => {
    if (!map || waypoints.length === 0) return;

    if (waypoints.length === 1) {
      map.setCenter({ lat: waypoints[0].lat, lng: waypoints[0].lng });
      map.setZoom(9);
    } else {
      const bounds = new google.maps.LatLngBounds();
      waypoints.forEach((p) => bounds.extend({ lat: p.lat, lng: p.lng }));
      map.fitBounds(bounds, { top: 35, bottom: 35, left: 35, right: 35 });
    }
  }, [map, waypoints]);

  useEffect(() => {
    if (!map) return;

    if (polylineRef.current) {
      polylineRef.current.setMap(null);
      polylineRef.current = null;
    }

    const path =
      polylinePoints.length > 0
        ? polylinePoints
        : waypoints.map((w) => ({ lat: w.lat, lng: w.lng }));

    if (path.length >= 2) {
      polylineRef.current = new google.maps.Polyline({
        path,
        geodesic: true,
        strokeColor: '#00696d',
        strokeOpacity: 0.9,
        strokeWeight: 4,
        map,
      });
    }

    return () => {
      if (polylineRef.current) {
        polylineRef.current.setMap(null);
        polylineRef.current = null;
      }
    };
  }, [map, waypoints, polylinePoints]);

  return null;
};

export const TripMapOverview: React.FC<TripMapOverviewProps> = ({
  itinerary,
  onViewRouteOnMap,
  onShowToast,
}) => {
  const { t } = useI18n();
  const [apiKey, setApiKey] = useState<string>(
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''
  );
  const [polylinePoints, setPolylinePoints] = useState<{ lat: number; lng: number }[]>([]);
  const [waypoints, setWaypoints] = useState<WaypointStop[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMapQuotaError, setHasMapQuotaError] = useState(false);

  // Listen to Google Maps quota exceeded defense event
  useEffect(() => {
    const handleQuota = () => setHasMapQuotaError(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  // Fetch API key from backend if not available in client env
  useEffect(() => {
    if (!apiKey) {
      fetch('/api/maps/config')
        .then((res) => res.json())
        .then((data) => {
          if (data.apiKey) {
            setApiKey(data.apiKey);
          }
        })
        .catch((err) => {
          console.warn('Failed to load Maps config in TripMapOverview:', err);
        });
    }
  }, [apiKey]);

  // Resolve waypoints & calculate route polyline
  useEffect(() => {
    let isCancelled = false;
    setLoading(true);

    const days = itinerary.days || [];
    if (days.length === 0) {
      setLoading(false);
      return;
    }

    // Initial instant resolution using known coordinates
    const initialWaypoints: WaypointStop[] = days.map((day, idx) => {
      const name = day.location || `Day ${day.dayNumber}`;
      const coords = resolveCoordinates(name, idx);
      return {
        dayNumber: day.dayNumber || idx + 1,
        name,
        lat: coords.lat,
        lng: coords.lng,
      };
    });

    setWaypoints(initialWaypoints);

    // Geocode to get real coordinates and calculate polyline route
    const destQueries = days.map((d) => d.location || `Day ${d.dayNumber}`);
    fetch('/api/maps/geocode', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ destinations: destQueries }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then(async (geoData) => {
        if (isCancelled || !geoData || !Array.isArray(geoData.results)) {
          setLoading(false);
          return;
        }

        const geoMap: Record<string, { lat: number; lng: number }> = {};
        geoData.results.forEach((r: any) => {
          if (r.found && typeof r.lat === 'number' && typeof r.lng === 'number') {
            geoMap[r.name.toLowerCase().trim()] = { lat: r.lat, lng: r.lng };
          }
        });

        const refinedWaypoints: WaypointStop[] = days.map((day, idx) => {
          const name = day.location || `Day ${day.dayNumber}`;
          const geo = geoMap[name.toLowerCase().trim()];
          return {
            dayNumber: day.dayNumber || idx + 1,
            name,
            lat: geo ? geo.lat : initialWaypoints[idx].lat,
            lng: geo ? geo.lng : initialWaypoints[idx].lng,
          };
        });

        setWaypoints(refinedWaypoints);

        // Fetch route polyline
        if (refinedWaypoints.length >= 2) {
          try {
            const routeRes = await fetch('/api/maps/route', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                waypoints: refinedWaypoints.map((w) => ({ lat: w.lat, lng: w.lng })),
                travelMode: 'DRIVE',
              }),
            });
            const routeData = await routeRes.json();
            if (!isCancelled && routeData.success && routeData.encodedPolyline) {
              const decoded = decodeGooglePolyline(routeData.encodedPolyline);
              setPolylinePoints(decoded);
            }
          } catch (rErr) {
            console.warn('Polyline calculation fallback in preview:', rErr);
          }
        }
        setLoading(false);
      })
      .catch(() => {
        if (!isCancelled) setLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [itinerary]);

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#e4e2df]/60 mb-6 flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#00696d]">explore</span>
          <h3 className="text-[18px] font-bold text-[#000308]">{t('trip.geoOverview')}</h3>
        </div>
        <span className="px-2.5 py-1 rounded bg-[#efeeeb] text-[#44474c] text-[11px] font-bold uppercase tracking-wider">
          {t('trip.curatedRouteGuide')}
        </span>
      </div>

      {/* Interactive Map Viewport */}
      <div className="relative w-full h-56 rounded-xl overflow-hidden shadow-inner border border-[#e4e2df]/80 bg-[#e8eceb]">
        {loading && (
          <div className="absolute inset-0 z-20 bg-white/70 backdrop-blur-xs flex items-center justify-center gap-2 text-[#00696d] text-[12px] font-bold">
            <div className="w-5 h-5 border-2 border-[#00696d] border-t-transparent rounded-full animate-spin"></div>
            <span>{t('trip.mapLoading')}</span>
          </div>
        )}

        {apiKey && !hasMapQuotaError ? (
          <APIProvider apiKey={apiKey}>
            <Map
              mapId="DEMO_MAP_ID"
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              defaultCenter={{ lat: 42.4, lng: 76.5 }}
              defaultZoom={7}
              gestureHandling="greedy"
              disableDefaultUI={true}
              zoomControl={true}
              className="w-full h-full"
            >
              <MiniMapRouteRenderer
                waypoints={waypoints}
                polylinePoints={polylinePoints}
              />

              {waypoints.map((wp) => (
                <AdvancedMarker
                  key={`preview-marker-${wp.dayNumber}`}
                  position={{ lat: wp.lat, lng: wp.lng }}
                  onClick={() => {
                    onShowToast(
                      t('map.focusedToast', { day: wp.dayNumber, name: wp.name }),
                      'location_on'
                    );
                  }}
                  title={t('map.dayMarker', { day: wp.dayNumber, name: wp.name })}
                >
                  <div className="flex flex-col items-center cursor-pointer group">
                    <div className="px-2 py-0.5 rounded-full bg-[#00696d] text-white text-[10px] font-bold shadow-md flex items-center gap-1 group-hover:bg-[#000308] transition-colors">
                      <span className="w-3 h-3 rounded-full bg-white/20 flex items-center justify-center text-[8px]">
                        {wp.dayNumber}
                      </span>
                      <span className="max-w-[80px] truncate">{wp.name}</span>
                    </div>
                    <div className="w-0 h-0 border-x-3 border-x-transparent border-t-4 border-t-[#00696d] group-hover:border-t-[#000308]"></div>
                  </div>
                </AdvancedMarker>
              ))}
            </Map>
          </APIProvider>
        ) : (
          /* Interactive Fallback Circuit (SVG Route Map) */
          <div className="w-full h-full bg-gradient-to-br from-[#0e1e2e] via-[#152e42] to-[#0a1824] p-4 flex flex-col justify-between text-white relative">
            <div className="flex items-center justify-between z-10">
              <span className="text-[11px] font-bold text-[#94f2f7] uppercase tracking-wider flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">route</span>
                <span>{t('trip.interactiveMountainCircuit')}</span>
              </span>
              <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-white/80">
                {itinerary.totalDistance || '~540 km'}
              </span>
            </div>

            {/* SVG Connecting Route Network */}
            <div className="my-auto py-2">
              <div className="flex items-center justify-between relative px-2">
                <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-0.5 bg-gradient-to-r from-[#94f2f7] via-[#00696d] to-[#94f2f7] opacity-60"></div>
                {waypoints.map((wp) => (
                  <button
                    key={`circuit-stop-${wp.dayNumber}`}
                    type="button"
                    onClick={() => {
                      onShowToast(
                        t('map.focusedToast', { day: wp.dayNumber, name: wp.name }),
                        'location_on'
                      );
                    }}
                    className="relative z-10 flex flex-col items-center gap-1 group cursor-pointer focus:outline-none"
                  >
                    <div className="w-7 h-7 rounded-full bg-[#00696d] group-hover:bg-[#94f2f7] group-hover:text-[#000308] text-white flex items-center justify-center text-[10px] font-extrabold shadow-md transition-all">
                      {wp.dayNumber}
                    </div>
                    <span className="text-[9px] font-semibold text-white/90 max-w-[55px] truncate text-center">
                      {wp.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <p className="text-[10px] text-white/60 text-center z-10">
              {t('trip.mapFallbackNote')}
            </p>
          </div>
        )}

        {/* Floating Bottom Bar: Circuit Title & View Map Action */}
        <div className="absolute inset-x-2 bottom-2 p-2 rounded-xl bg-white/95 backdrop-blur-md flex items-center justify-between shadow-md border border-[#e4e2df]/60 z-10">
          <div className="flex items-center gap-1.5 min-w-0 pr-2">
            <span className="material-symbols-outlined text-[#00696d] text-[18px] shrink-0">
              route
            </span>
            <span className="text-[12px] font-bold text-[#000308] truncate">
              {t('trip.interactiveMountainCircuit')}
            </span>
          </div>
          <button
            type="button"
            onClick={onViewRouteOnMap}
            className="px-3 py-1.5 rounded-lg bg-[#0e1e2e] hover:bg-[#0e1e2e]/90 text-white text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer shadow-xs active:scale-95 transition-all"
          >
            <span>{t('trip.viewMap')}</span>
            <span className="material-symbols-outlined text-[13px] text-[#94f2f7]">
              arrow_forward
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
