import React, { useMemo, useState } from 'react';
import type { DayItinerary, GeneratedItinerary } from '../types';
import { useI18n } from '../i18n';
import { LeafletRouteMap, type MapPoint } from './LeafletRouteMap';
import { routePath, stopsFromItinerary } from '../utils/mapStops';
import { PLACES, PLACE_BY_ID } from '../data/places';

interface ExploreMapViewProps {
  itinerary: GeneratedItinerary;
  onBack: () => void;
  onOpenDetails?: (info: { destinationName: string; dayData?: DayItinerary; previousStop?: string; placeId?: string }) => void;
  onShowToast: (msg: string, icon?: string) => void;
}

export const ExploreMapView: React.FC<ExploreMapViewProps> = ({ itinerary, onOpenDetails }) => {
  const { t, language } = useI18n();
  const stops = useMemo(() => stopsFromItinerary(itinerary), [itinerary]);
  const path = useMemo(() => routePath(itinerary, stops), [itinerary, stops]);
  const [selected, setSelected] = useState<number | null>(stops[0]?.dayNumber ?? null);
  const [showAll, setShowAll] = useState(false);

  const points: MapPoint[] = useMemo(() => {
    if (!showAll) return [];
    const routeIds = new Set(itinerary.days.map((d) => d.placeId).filter(Boolean));
    return PLACES.filter((p) => !routeIds.has(p.id)).map((p) => ({ id: p.id, name: p.name[language], lat: p.lat, lng: p.lng }));
  }, [showAll, language, itinerary]);

  const openDay = (dayNumber: number) => {
    const idx = itinerary.days.findIndex((d) => d.dayNumber === dayNumber);
    const day = itinerary.days[idx];
    if (!day) return;
    onOpenDetails?.({ destinationName: day.location, dayData: day, previousStop: idx > 0 ? itinerary.days[idx - 1].location : undefined, placeId: day.placeId });
  };

  const directions = stops.length >= 2
    ? `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${stops
        .slice(0, 2)
        .map((s) => `${s.lat.toFixed(4)},${s.lng.toFixed(4)}`)
        .join(';')}`
    : null;

  return (
    <div className="flex flex-col gap-4 pb-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[20px] font-bold text-[#000308] leading-tight">{itinerary.title}</h2>
          <p className="text-[13px] text-[#44474c] mt-0.5">
            {itinerary.totalDistance} · {t('trip.duration', { days: itinerary.durationDays })}
          </p>
        </div>
        <button type="button" aria-pressed={showAll} onClick={() => setShowAll((v) => !v)} className={`chip shrink-0 ${showAll ? 'chip-on' : ''}`}>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">scatter_plot</span>
          {t('explore.allPlaces')}
        </button>
      </div>

      <div className="relative h-[52vh] min-h-[320px] lg:h-[60vh] rounded-2xl overflow-hidden border border-[#e4e2df]/60 shadow-sm bg-[#e8eceb]">
        <LeafletRouteMap
          stops={stops}
          path={path}
          points={points}
          selectedDay={selected}
          onSelect={setSelected}
          onSelectPoint={(id) => onOpenDetails?.({ destinationName: PLACE_BY_ID[id]?.name[language] ?? id, placeId: id })}
          label={t('trip.routeMap')}
        />
      </div>
      <p className="text-[11px] text-[#5f6368] -mt-2">{t('explore.mapNote')}</p>

      <ol className="flex flex-col gap-2" aria-label={t('trip.dailyItinerary')}>
        {stops.map((s) => {
          const day = itinerary.days.find((d) => d.dayNumber === s.dayNumber)!;
          const on = selected === s.dayNumber;
          return (
            <li key={s.dayNumber}>
              <div className={`flex items-center gap-3 p-3 rounded-xl border transition-colors ${on ? 'border-[#00696d] bg-[#00696d]/6' : 'border-[#e4e2df]/60 bg-white'}`}>
                <button type="button" onClick={() => setSelected(s.dayNumber)} aria-pressed={on} className="flex items-center gap-3 flex-1 min-w-0 text-left">
                  <span className={`min-w-9 h-9 px-1.5 rounded-full flex items-center justify-center text-[12px] font-extrabold shrink-0 text-white ${on ? 'bg-[#0e1e2e]' : 'bg-[#00696d]'}`}>
                    {s.label}
                  </span>
                  <span className="flex flex-col min-w-0">
                    <span className="text-[15px] font-bold text-[#000308] truncate">{s.name}</span>
                    <span className="text-[12px] text-[#44474c] truncate">{day.distanceTime}</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => openDay(s.dayNumber)}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-[#00696d] hover:bg-[#f5f3f0] shrink-0"
                  aria-label={t('trip.viewDestDetails', { name: s.name })}
                >
                  <span className="material-symbols-outlined" aria-hidden="true">chevron_right</span>
                </button>
              </div>
            </li>
          );
        })}
      </ol>

      {directions && (
        <a className="btn-dark" target="_blank" rel="noopener noreferrer" href={directions}>
          <span className="material-symbols-outlined text-[18px] text-[#94f2f7]" aria-hidden="true">directions</span>
          {t('explore.openDirections')}
        </a>
      )}
    </div>
  );
};
