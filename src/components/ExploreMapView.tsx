import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import {
  APIProvider,
  Map,
  AdvancedMarker,
  InfoWindow,
  useMap,
} from '@vis.gl/react-google-maps';
import { GeneratedItinerary, DayItinerary } from '../types';
import { decodeGooglePolyline } from '../utils/polylineUtils';
import { formatCurrencyAmount } from '../utils/currencyUtils';
import { useI18n } from '../i18n';
import { apiGet, apiPost } from '../utils/api';
import { findCoordinates } from '../utils/gazetteer';

const LeafletRouteMap = lazy(() => import('./LeafletRouteMap'));

interface ResolvedDestination {
  dayIndex: number;
  dayNumber: number;
  destinationName: string;
  subtitle: string;
  lat?: number;
  lng?: number;
  formattedAddress?: string;
  found: boolean;
  warning?: string;
  dayData: DayItinerary;
}

interface ExploreMapViewProps {
  itinerary: GeneratedItinerary;
  onBack: () => void;
  onOpenDetails?: (destinationInfo: {
    destinationName: string;
    dayData: DayItinerary;
    dayIndex: number;
    previousStop?: string;
    stopId?: number;
  }) => void;
  onShowToast: (msg: string, icon?: string) => void;
}

// Child component to fit map bounds and draw route line
interface MapRouteRendererProps {
  waypoints: { lat: number; lng: number }[];
  routePolylinePoints: { lat: number; lng: number }[];
  selectedLocation: { lat: number; lng: number } | null;
}

const MapRouteRenderer: React.FC<MapRouteRendererProps> = ({
  waypoints,
  routePolylinePoints,
  selectedLocation,
}) => {
  const map = useMap();
  const polylineRef = useRef<google.maps.Polyline | null>(null);

  // Auto-fit viewport so all destinations are visible
  useEffect(() => {
    if (!map || waypoints.length === 0) return;

    if (waypoints.length === 1) {
      map.setCenter(waypoints[0]);
      map.setZoom(10);
    } else {
      const bounds = new google.maps.LatLngBounds();
      waypoints.forEach((p) => bounds.extend(p));
      map.fitBounds(bounds, { top: 60, bottom: 60, left: 40, right: 40 });
    }
  }, [map, waypoints]);

  // Pan to selected location when clicked
  useEffect(() => {
    if (!map || !selectedLocation) return;
    map.panTo(selectedLocation);
  }, [map, selectedLocation]);

  // Render polyline connecting destinations
  useEffect(() => {
    if (!map) return;

    if (polylineRef.current) {
      polylineRef.current.setMap(null);
      polylineRef.current = null;
    }

    const path = routePolylinePoints.length > 0 ? routePolylinePoints : waypoints;
    if (path.length < 2) return;

    const polyline = new google.maps.Polyline({
      path,
      geodesic: true,
      strokeColor: '#00696d',
      strokeOpacity: 0.9,
      strokeWeight: 4,
      map,
    });

    polylineRef.current = polyline;

    return () => {
      if (polylineRef.current) {
        polylineRef.current.setMap(null);
        polylineRef.current = null;
      }
    };
  }, [map, waypoints, routePolylinePoints]);

  return null;
};

export const ExploreMapView: React.FC<ExploreMapViewProps> = ({
  itinerary,
  onBack,
  onOpenDetails,
  onShowToast,
}) => {
  const { t } = useI18n();
  const [apiKey, setApiKey] = useState<string>(
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''
  );
  const [resolvedDestinations, setResolvedDestinations] = useState<ResolvedDestination[]>([]);
  const [routePolylinePoints, setRoutePolylinePoints] = useState<{ lat: number; lng: number }[]>([]);
  const [routeDistanceInfo, setRouteDistanceInfo] = useState<string>(itinerary.totalDistance || '~540 km');
  const [routeDurationInfo, setRouteDurationInfo] = useState<string>('Alpine Circuit');
  const [selectedDayIndex, setSelectedDayIndex] = useState<number | null>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [mapError, setMapError] = useState<string | null>(null);

  // Fetch API key from server if not already present in client env
  useEffect(() => {
    if (!apiKey) {
      apiGet<{ apiKey?: string }>('/api/maps/config').then((data) => {
        if (data?.apiKey) setApiKey(data.apiKey);
      });
    }
  }, [apiKey]);

  // Geocode destinations and calculate real route whenever itinerary changes
  useEffect(() => {
    let isCancelled = false;
    setLoading(true);
    setMapError(null);

    const days = itinerary.days || [];
    if (days.length === 0) {
      setLoading(false);
      return;
    }

    // Extract destination query names
    const destQueries = days.map((d) => d.location || (d as any).destinationName || `Day ${d.dayNumber}`);

    apiPost<{ results?: any[] }>('/api/maps/geocode', { destinations: destQueries })
      .then(async (serverGeo) => {
        if (isCancelled) return;
        // Server unavailable (e.g. static GitHub Pages build): use the offline gazetteer.
        const geoData: { results: any[] } =
          serverGeo && Array.isArray(serverGeo.results)
            ? { results: serverGeo.results }
            : {
                results: destQueries.map((name) => {
                  const c = findCoordinates(name);
                  return c
                    ? { name, found: true, lat: c.lat, lng: c.lng, formattedAddress: name }
                    : { name, found: false };
                }),
              };

        const resultsMap: Record<string, any> = {};
        if (Array.isArray(geoData.results)) {
          geoData.results.forEach((r: any) => {
            resultsMap[r.name.toLowerCase().trim()] = r;
          });
        }

        const resolved: ResolvedDestination[] = days.map((day, idx) => {
          const rawName = (day.location || (day as any).destinationName || `Day ${day.dayNumber}`).trim();
          const match = resultsMap[rawName.toLowerCase()];

          if (match && match.found && typeof match.lat === 'number' && typeof match.lng === 'number') {
            return {
              dayIndex: idx,
              dayNumber: day.dayNumber || idx + 1,
              destinationName: rawName,
              subtitle: day.subtitle || '',
              lat: match.lat,
              lng: match.lng,
              formattedAddress: match.formattedAddress,
              found: true,
              dayData: day,
            };
          }

          // Unresolved destination (Requirement 12: do NOT invent coordinates)
          return {
            dayIndex: idx,
            dayNumber: day.dayNumber || idx + 1,
            destinationName: rawName,
            subtitle: day.subtitle || '',
            found: false,
            warning: match?.warning || `Could not resolve "${rawName}" in Kyrgyzstan`,
            dayData: day,
          };
        });

        setResolvedDestinations(resolved);

        // Filter valid coordinates for route calculation
        const validCoords = resolved
          .filter((d) => d.found && d.lat !== undefined && d.lng !== undefined)
          .map((d) => ({ lat: d.lat!, lng: d.lng! }));

        if (validCoords.length >= 2) {
          // Determine travelMode based on user preferences
          const transportStr = (itinerary.transportationSummary || '').toLowerCase();
          const isTransit = transportStr.includes('marshrutka') || transportStr.includes('bus');
          const travelMode = isTransit ? 'TRANSIT' : 'DRIVE';

          try {
            const routeData = await apiPost<any>('/api/maps/route', {
              waypoints: validCoords,
              travelMode,
            });
            if (!isCancelled && routeData?.success && routeData.encodedPolyline) {
              const decoded = decodeGooglePolyline(routeData.encodedPolyline);
              setRoutePolylinePoints(decoded);

              if (routeData.distanceMeters) {
                const km = Math.round(routeData.distanceMeters / 1000);
                setRouteDistanceInfo(`~${km} km`);
              }
              if (routeData.duration) {
                const secs = parseInt(routeData.duration.replace('s', ''), 10) || 0;
                const hours = Math.round(secs / 3600);
                if (hours > 0) {
                  setRouteDurationInfo(`~${hours} hrs total drive`);
                }
              }
            } else if (!isCancelled) {
              // Direct polyline fallback
              setRoutePolylinePoints(validCoords);
            }
          } catch (rErr) {
            console.warn('Routes calculation fallback:', rErr);
            if (!isCancelled) {
              setRoutePolylinePoints(validCoords);
            }
          }
        }

        setLoading(false);
      })
      .catch((err) => {
        if (isCancelled) return;
        console.error('Map loading error:', err);
        setMapError('Interactive map routing is temporarily unavailable.');
        setLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [itinerary.id, itinerary.days]);

  const validWaypoints = resolvedDestinations
    .filter((d) => d.found && d.lat !== undefined && d.lng !== undefined)
    .map((d) => ({ lat: d.lat!, lng: d.lng! }));

  const unresolvedDestinations = resolvedDestinations.filter((d) => !d.found);
  const selectedDestination =
    selectedDayIndex !== null ? resolvedDestinations[selectedDayIndex] : null;

  // Format transportation mode nicely based on user preferences
  const formatTransportMode = (rawTransport: string) => {
    const lower = (rawTransport || '').toLowerCase();
    if (lower.includes('4x4') || lower.includes('rental') || lower.includes('car')) {
      return {
        label: 'Car (4x4 Rental / Self-Drive)',
        icon: 'directions_car',
        desc: 'Mountain highway & gravel pass route',
      };
    }
    if (lower.includes('marshrutka') || lower.includes('minibus') || lower.includes('shared')) {
      return {
        label: 'Regional Minibus (Shared Marshrutka)',
        icon: 'airport_shuttle',
        desc: 'Public regional transit & local taxi connections',
      };
    }
    if (lower.includes('tour') || lower.includes('organized')) {
      return {
        label: 'Organized Guided Tour Vehicle',
        icon: 'bus_alert',
        desc: 'Accompanied group transport with local guide',
      };
    }
    return {
      label: 'Private 4WD SUV with Driver',
      icon: 'local_taxi',
      desc: 'Dedicated mountain vehicle with experienced driver',
    };
  };

  const transportInfo = formatTransportMode(
    itinerary.transportationSummary || (selectedDestination?.dayData?.transportation || '')
  );

  return (
    <div className="flex flex-col w-full pb-28 select-none">
      {/* Sub-header & Navigation Bar */}
      <div className="flex items-center justify-between py-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label={t('map.back')}
            className="w-10 h-10 rounded-full bg-[#efeeeb] flex items-center justify-center text-[#1b1c1a] hover:bg-[#eae8e5] transition-colors cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          </button>
          <div className="min-w-0">
            <h1 className="text-[17px] font-bold text-[#000308] truncate leading-tight">
              {itinerary.title || t('map.interactiveRoute')}
            </h1>
            <span className="text-[11px] font-bold uppercase text-[#00696d] tracking-wider block mt-0.5">
              {itinerary.durationDays}–Day Kyrgyz Route
            </span>
          </div>
        </div>

        {/* Distance Badge */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white shadow-sm border border-[#e4e2df]/60 rounded-full shrink-0">
          <span className="w-2 h-2 rounded-full bg-[#00696d] animate-pulse"></span>
          <span className="text-[12px] font-bold text-[#000308]">{routeDistanceInfo}</span>
          <span className="material-symbols-outlined text-[15px] text-[#74777d]">alt_route</span>
        </div>
      </div>

      {/* Selected Transportation Mode Banner (Requirement 8 & 9) */}
      <div className="flex items-center justify-between p-3 mb-3 bg-white rounded-xl shadow-sm border border-[#e4e2df]/60">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#00696d]/10 flex items-center justify-center text-[#00696d] shrink-0">
            <span className="material-symbols-outlined text-[18px]">{transportInfo.icon}</span>
          </div>
          <div className="min-w-0">
            <span className="text-[13px] font-bold text-[#000308] block truncate">
              {transportInfo.label}
            </span>
            <span className="text-[11px] text-[#74777d] block truncate">
              {transportInfo.desc}
            </span>
          </div>
        </div>
        <div className="text-right shrink-0">
          <span className="text-[11px] font-bold text-[#00696d] bg-[#00696d]/10 px-2 py-0.5 rounded-full">
            {routeDurationInfo}
          </span>
        </div>
      </div>

      {/* Unresolved Destinations Friendly Warning (Requirement 12) */}
      {unresolvedDestinations.length > 0 && (
        <div className="flex items-start gap-2.5 p-3 mb-3 bg-[#fff8e1] border border-[#ffe082] rounded-xl text-[#6d4c41] text-[12px]">
          <span className="material-symbols-outlined text-[18px] text-[#f57f17] shrink-0 mt-0.5">
            warning
          </span>
          <div className="flex-1">
            <span className="font-bold block">{t('map.geocodingAdvisory')}</span>
            <span>
              {t('map.geocodingMessage', {
                places: unresolvedDestinations.map((u) => `"${u.destinationName}"`).join(', '),
              })}
            </span>
          </div>
        </div>
      )}

      {/* Map Error Banner (Requirement 14) */}
      {mapError && (
        <div className="flex items-center gap-2.5 p-3 mb-3 bg-[#fbe9e7] border border-[#ffccbc] rounded-xl text-[#d84315] text-[12px]">
          <span className="material-symbols-outlined text-[18px] shrink-0">info</span>
          <span>{mapError} {t('map.fallbackAccessible')}</span>
        </div>
      )}

      {/* Interactive Google Map Container */}
      <div className="relative w-full rounded-2xl overflow-hidden bg-[#e8eceb] shadow-md border border-[#e4e2df] h-[360px] mb-4">
        {loading && (
          <div className="absolute inset-0 z-20 bg-white/80 backdrop-blur-xs flex flex-col items-center justify-center gap-2 p-4 text-center">
            <div className="w-8 h-8 border-3 border-[#00696d] border-t-transparent rounded-full animate-spin"></div>
            <span className="text-[13px] font-bold text-[#000308]">
              {t('map.loadingTitle')}
            </span>
            <span className="text-[11px] text-[#74777d]">
              {t('map.loadingSubtitle')}
            </span>
          </div>
        )}

        {apiKey ? (
          <APIProvider apiKey={apiKey}>
            <Map
              mapId="DEMO_MAP_ID"
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              defaultCenter={{ lat: 42.0, lng: 75.5 }}
              defaultZoom={7}
              gestureHandling="greedy"
              disableDefaultUI={false}
              zoomControl={true}
              mapTypeControl={false}
              streetViewControl={false}
              fullscreenControl={false}
              className="w-full h-full"
            >
              <MapRouteRenderer
                waypoints={validWaypoints}
                routePolylinePoints={routePolylinePoints}
                selectedLocation={
                  selectedDestination?.lat !== undefined && selectedDestination?.lng !== undefined
                    ? { lat: selectedDestination.lat, lng: selectedDestination.lng }
                    : null
                }
              />

              {/* Destination Markers */}
              {resolvedDestinations.map((dest, idx) => {
                if (!dest.found || dest.lat === undefined || dest.lng === undefined) return null;
                const isSelected = selectedDayIndex === idx;

                return (
                  <AdvancedMarker
                    key={`marker-${dest.dayNumber}-${idx}`}
                    position={{ lat: dest.lat, lng: dest.lng }}
                    onClick={() => {
                      setSelectedDayIndex(idx);
                      onShowToast(t('map.focusedToast', { day: dest.dayNumber, name: dest.destinationName }), 'location_on');
                    }}
                    title={t('map.dayMarker', { day: dest.dayNumber, name: dest.destinationName })}
                  >
                    {/* Custom Styled Day Badge Pin */}
                    <div className="relative flex flex-col items-center group cursor-pointer">
                      <div
                        className={`px-2 py-1 rounded-full text-white text-[11px] font-bold shadow-lg flex items-center gap-1 transition-all transform ${
                          isSelected
                            ? 'bg-[#000308] scale-110 ring-2 ring-[#94f2f7]'
                            : 'bg-[#00696d] hover:scale-105'
                        }`}
                      >
                        <span className="w-3.5 h-3.5 rounded-full bg-white/20 flex items-center justify-center text-[9px]">
                          {dest.dayNumber}
                        </span>
                        <span className="max-w-[90px] truncate">{dest.destinationName}</span>
                      </div>
                      <div
                        className={`w-0 h-0 border-x-4 border-x-transparent border-t-6 transition-colors ${
                          isSelected ? 'border-t-[#000308]' : 'border-t-[#00696d]'
                        }`}
                      ></div>
                    </div>
                  </AdvancedMarker>
                );
              })}

              {/* InfoWindow for Selected Destination (Requirement 7) */}
              {selectedDestination &&
                selectedDestination.lat !== undefined &&
                selectedDestination.lng !== undefined && (
                  <InfoWindow
                    position={{ lat: selectedDestination.lat, lng: selectedDestination.lng }}
                    onCloseClick={() => setSelectedDayIndex(null)}
                  >
                    <div className="p-2 min-w-[190px] max-w-[240px] text-[#1b1c1a]">
                      <div className="flex items-center gap-1 text-[11px] font-bold text-[#00696d] uppercase mb-0.5">
                        <span className="material-symbols-outlined text-[14px]">calendar_today</span>
                        <span>{t('trip.day', { day: selectedDestination.dayNumber })}</span>
                      </div>
                      <h4 className="font-bold text-[14px] text-[#000308] leading-tight mb-1">
                        {selectedDestination.destinationName}
                      </h4>
                      {selectedDestination.subtitle && (
                        <p className="text-[11px] text-[#555] line-clamp-2 mb-2">
                          {selectedDestination.subtitle}
                        </p>
                      )}
                      <div className="flex items-center justify-between pt-1 border-t border-gray-100 text-[11px]">
                        <span className="text-[#00696d] font-bold">
                          {selectedDestination.dayData.cost ||
                            `~${formatCurrencyAmount(selectedDestination.dayData.dailyBudget || 30, itinerary.currency || 'USD')}`}
                        </span>
                        <span className="text-[#666]">
                          {selectedDestination.dayData.approxTravelTime ||
                            selectedDestination.dayData.distanceTime ||
                            '~2 hrs'}
                        </span>
                      </div>

                      {/* View Details Action in Map Popup */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onOpenDetails && selectedDestination) {
                            const prevStop = selectedDestination.dayIndex > 0
                              ? resolvedDestinations[selectedDestination.dayIndex - 1]?.destinationName
                              : itinerary.days[0]?.location;
                            onOpenDetails({
                              destinationName: selectedDestination.destinationName,
                              dayData: selectedDestination.dayData,
                              dayIndex: selectedDestination.dayIndex,
                              previousStop: prevStop,
                              stopId: selectedDestination.dayNumber,
                            });
                          }
                        }}
                        className="mt-2 w-full py-1.5 px-2.5 rounded-lg bg-[#00696d] hover:bg-[#00696d]/90 text-white text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-all shadow-xs"
                      >
                        <span>{t('map.viewDestDetails')}</span>
                        <span className="material-symbols-outlined text-[13px]">arrow_forward</span>
                      </button>
                    </div>
                  </InfoWindow>
                )}
            </Map>
          </APIProvider>
        ) : (
          <Suspense fallback={<div className="w-full h-full bg-[#e8eceb]" />}>
            <LeafletRouteMap
              stops={resolvedDestinations
                .filter((d) => d.found && d.lat !== undefined && d.lng !== undefined)
                .map((d) => ({ dayNumber: d.dayNumber, name: d.destinationName, lat: d.lat!, lng: d.lng! }))}
              path={routePolylinePoints}
              selectedDay={selectedDestination?.dayNumber ?? null}
              onSelect={(dayNumber) => {
                const idx = resolvedDestinations.findIndex((d) => d.dayNumber === dayNumber);
                if (idx >= 0) {
                  setSelectedDayIndex(idx);
                  onShowToast(t('map.focusedToast', { day: dayNumber, name: resolvedDestinations[idx].destinationName }), 'location_on');
                }
              }}
            />
          </Suspense>
        )}
      </div>

      {/* Day-by-Day Interactive Route Stops List (Requirement 4 & 7) */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-[14px] font-bold text-[#000308]">{t('map.allStops')}</span>
          <span className="text-[11px] font-semibold text-[#74777d]">
            {t('map.tapToCenter')}
          </span>
        </div>

        {resolvedDestinations.map((dest, idx) => {
          const isSelected = selectedDayIndex === idx;

          return (
            <div
              key={`stop-card-${dest.dayNumber}-${idx}`}
              onClick={() => {
                setSelectedDayIndex(idx);
                onShowToast(t('map.focusedToast', { day: dest.dayNumber, name: dest.destinationName }), 'location_on');
              }}
              className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col gap-2 ${
                isSelected
                  ? 'bg-white border-[#00696d] shadow-md ring-1 ring-[#00696d]'
                  : 'bg-white border-[#e4e2df]/70 shadow-xs hover:border-[#00696d]/50'
              }`}
            >
              {/* Header: Day number, title, travel time */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-bold shrink-0 ${
                      isSelected ? 'bg-[#000308] text-white' : 'bg-[#00696d]/10 text-[#00696d]'
                    }`}
                  >
                    {dest.dayNumber}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[14px] font-bold text-[#000308] leading-tight truncate">
                      {dest.destinationName}
                    </h3>
                    {dest.subtitle && (
                      <p className="text-[11px] text-[#74777d] truncate mt-0.5">
                        {dest.subtitle}
                      </p>
                    )}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[12px] font-bold text-[#00696d] block">
                    {dest.dayData.cost ||
                      `~${formatCurrencyAmount(dest.dayData.dailyBudget || 30, itinerary.currency || 'USD')}`}
                  </span>
                  <span className="text-[10px] text-[#74777d] block">
                    {dest.dayData.approxTravelTime || dest.dayData.distanceTime || 'Local drive'}
                  </span>
                </div>
              </div>

              {/* Activities Preview (Requirement 7) */}
              {dest.dayData.activities && dest.dayData.activities.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[#f0eee9]">
                  {dest.dayData.activities.map((act, aIdx) => (
                    <div
                      key={`act-${idx}-${aIdx}`}
                      className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#f5f3f0] text-[11px] text-[#44474c]"
                    >
                      <span className="material-symbols-outlined text-[13px] text-[#00696d]">
                        {act.icon || 'star'}
                      </span>
                      <span className="truncate max-w-[130px]">{act.title}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Accommodation / Location info */}
              {dest.dayData.accommodation && (
                <div className="flex items-center gap-1.5 text-[11px] text-[#74777d]">
                  <span className="material-symbols-outlined text-[14px]">hotel</span>
                  <span className="truncate">{dest.dayData.accommodation}</span>
                </div>
              )}

              {/* View Destination Details Button (Requirement) */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onOpenDetails) {
                    const prevStop = idx > 0
                      ? resolvedDestinations[idx - 1]?.destinationName
                      : itinerary.days[0]?.location;
                    onOpenDetails({
                      destinationName: dest.destinationName,
                      dayData: dest.dayData,
                      dayIndex: idx,
                      previousStop: prevStop,
                      stopId: dest.dayNumber,
                    });
                  }
                }}
                className="mt-1 w-full py-2 px-3 rounded-xl bg-[#00696d]/10 hover:bg-[#00696d] text-[#00696d] hover:text-white transition-all text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>{t('map.viewStopDetails', { name: dest.destinationName })}</span>
                <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
