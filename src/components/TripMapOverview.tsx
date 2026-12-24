import React, { useMemo } from 'react';
import type { GeneratedItinerary } from '../types';
import { useI18n } from '../i18n';
import { LeafletRouteMap } from './LeafletRouteMap';
import { routePath, stopsFromItinerary } from '../utils/mapStops';

interface TripMapOverviewProps {
  itinerary: GeneratedItinerary;
  onViewRouteOnMap: () => void;
  onShowToast?: (msg: string, icon?: string) => void;
}

export const TripMapOverview: React.FC<TripMapOverviewProps> = ({ itinerary, onViewRouteOnMap }) => {
  const { t } = useI18n();
  const stops = useMemo(() => stopsFromItinerary(itinerary), [itinerary]);
  const path = useMemo(() => routePath(itinerary, stops), [itinerary, stops]);
  if (stops.length === 0) return null;

  return (
    <section className="flex flex-col gap-3 mb-6" aria-labelledby="overview-map-h">
      <div className="flex items-center justify-between">
        <h3 id="overview-map-h" className="text-[18px] font-bold text-[#000308]">
          {t('trip.routeMap')}
        </h3>
        <button type="button" onClick={onViewRouteOnMap} className="text-[13px] font-bold text-[#00696d] hover:underline flex items-center gap-1">
          {t('trip.openFullMap')}
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">open_in_full</span>
        </button>
      </div>
      <div className="relative h-64 rounded-2xl overflow-hidden border border-[#e4e2df]/60 shadow-sm bg-[#e8eceb]">
        <LeafletRouteMap stops={stops} path={path} compact label={t('trip.routeMap')} onSelect={onViewRouteOnMap} />
      </div>
    </section>
  );
};
