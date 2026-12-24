import React, { Suspense, lazy, useMemo, useState } from 'react';
import type { DayItinerary, GeneratedItinerary } from '../types';
import { useI18n } from '../i18n';
import { PLACE_BY_ID, REGION_NAMES, findPlaceByName, PHOTO_CREDITS } from '../data/places';
import { apiPost, IS_STATIC_BUILD } from '../utils/api';
import { FALLBACK_IMAGE } from '../engine/ai';
import { useOnline } from '../store/online';
import { useAiAvailable } from '../store/ai';
import { dayCoords } from '../utils/mapStops';

const LeafletRouteMap = lazy(() => import('./LeafletRouteMap'));

interface PassDetailsViewProps {
  placeId?: string;
  destinationName?: string;
  dayData?: DayItinerary;
  previousStop?: string;
  itinerary?: GeneratedItinerary;
  isBookmarked: boolean;
  onToggleBookmark: (placeId: string) => void;
  onBack: () => void;
  onPlanHere: (placeId: string) => void;
  onShowToast: (msg: string, icon?: string) => void;
}

interface AiDetails {
  overview?: string;
  topThingsToSee?: string[];
  practicalTips?: string[];
  safetyAndRoadNotes?: string;
  bestTimeToVisit?: string;
  photoViewpointIdeas?: string;
}

const Fact: React.FC<{ icon: string; label: string; value: string }> = ({ icon, label, value }) => (
  <div className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-[#e4e2df]/60">
    <span className="material-symbols-outlined text-[20px] text-[#00696d] shrink-0" aria-hidden="true">{icon}</span>
    <div className="flex flex-col min-w-0">
      <dt className="text-[10px] uppercase font-bold text-[#5f6368]">{label}</dt>
      <dd className="text-[13px] font-semibold text-[#000308] leading-snug">{value}</dd>
    </div>
  </div>
);

export const PassDetailsView: React.FC<PassDetailsViewProps> = ({
  placeId,
  destinationName,
  dayData,
  previousStop,
  itinerary,
  isBookmarked,
  onToggleBookmark,
  onPlanHere,
  onShowToast,
}) => {
  const { t, language } = useI18n();
  const online = useOnline();
  const place = useMemo(
    () => (placeId ? PLACE_BY_ID[placeId] : undefined) ?? findPlaceByName(destinationName || dayData?.location || ''),
    [placeId, destinationName, dayData]
  );
  const [ai, setAi] = useState<AiDetails | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [photo, setPhoto] = useState(0);

  const name = place?.name[language] ?? destinationName ?? dayData?.location ?? '';
  const gallery = [place?.image, ...(place?.gallery ?? []), dayData?.image].filter((x, i, a): x is string => !!x && a.indexOf(x) === i);
  const images = gallery.length ? gallery : [FALLBACK_IMAGE];
  const coords = place ? { lat: place.lat, lng: place.lng } : dayData ? dayCoords(dayData) : null;
  const seasonText = place
    ? place.season[0] === 1 && place.season[1] === 12
      ? t('details.allYear')
      : `${t(`month.${place.season[0]}`)} – ${t(`month.${place.season[1]}`)}`
    : null;
  const tier = itinerary?.params?.budgetTier?.startsWith('Budget') ? 'budget' : itinerary?.params?.budgetTier?.startsWith('Signature') ? 'luxury' : 'comfort';
  const aiAvailable = useAiAvailable();

  const askAi = async () => {
    setAiLoading(true);
    try {
      const data = await apiPost<any>('/api/destination/details', {
        destinationName: place?.name.en ?? name,
        region: place ? REGION_NAMES[place.region].en : '',
        dayNumber: dayData?.dayNumber || 1,
        previousStop: previousStop || '',
        transportation: dayData?.transportation || itinerary?.params?.preferredTransportation || 'Car',
        travelStyle: itinerary?.params?.travelStyle || 'Comfort',
        currency: itinerary?.currency || 'USD',
        existingSubtitle: dayData?.subtitle || place?.summary[language] || '',
        language,
      });
      if (data?.success && data.details) setAi(data.details);
      else onShowToast(t(data?.code === 'NO_API_KEY' ? 'error.noKey' : 'details.aiFailed'), 'cloud_off');
    } catch {
      onShowToast(t('details.aiFailed'), 'cloud_off');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="flex flex-col w-full gap-5 pb-6">
      {/* Gallery */}
      <section className="relative w-full rounded-2xl overflow-hidden shadow-lg">
        <div className="relative h-64 md:h-80">
          <img src={images[photo]} alt={name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0e1e2e]/90 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 flex flex-col gap-1">
            {place && <span className="text-[12px] font-bold text-[#94f2f7] uppercase tracking-wider">{REGION_NAMES[place.region][language]}</span>}
            <h2 className="text-[28px] md:text-[34px] font-extrabold text-white leading-tight">{name}</h2>
            {place && <p className="text-[14px] text-[#f5f3f0]">{place.tagline[language]}</p>}
          </div>
          {PHOTO_CREDITS[images[photo]] && (
            <a
              href={PHOTO_CREDITS[images[photo]].url}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute top-3 left-3 max-w-[60%] truncate px-2 py-0.5 rounded-md bg-[#0e1e2e]/55 text-[10px] text-white/90 hover:underline"
            >
              © {PHOTO_CREDITS[images[photo]].author} · {PHOTO_CREDITS[images[photo]].license}
            </a>
          )}
          {images.length > 1 && (
            <div className="absolute top-3 right-3 flex gap-1.5" role="group" aria-label={t('details.photos')}>
              {images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setPhoto(i)}
                  aria-label={t('details.photoN', { n: i + 1 })}
                  aria-pressed={photo === i}
                  className={`w-2.5 h-2.5 rounded-full border border-white ${photo === i ? 'bg-[#fff]' : 'bg-[#fff]/30'}`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Actions */}
      <div className="flex gap-2">
        {place && (
          <button type="button" onClick={() => onPlanHere(place.id)} className="btn-primary flex-1">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add_road</span>
            {t('details.planHere')}
          </button>
        )}
        {place && (
          <button
            type="button"
            onClick={() => onToggleBookmark(place.id)}
            aria-pressed={isBookmarked}
            className="icon-btn"
            aria-label={t(isBookmarked ? 'details.unbookmark' : 'details.bookmark')}
            title={t(isBookmarked ? 'details.unbookmark' : 'details.bookmark')}
          >
            <span className={`material-symbols-outlined text-[22px] ${isBookmarked ? 'fill text-[#00696d]' : ''}`} aria-hidden="true">bookmark</span>
          </button>
        )}
      </div>

      {/* This day */}
      {dayData && (
        <section className="rounded-2xl bg-[#94f2f7]/20 border border-[#00696d]/20 p-4 flex flex-col gap-2" aria-labelledby="thisday-h">
          <h3 id="thisday-h" className="text-[12px] font-bold uppercase tracking-wider text-[#00696d]">
            {t('details.yourDay', { n: dayData.dayNumber })}
          </h3>
          <p className="text-[14px] font-semibold text-[#000308]">{dayData.subtitle}</p>
          <ul className="text-[13px] text-[#44474c] flex flex-col gap-1">
            {previousStop && (
              <li>
                <b>{t('details.from')}:</b> {previousStop} · {dayData.distanceTime}
              </li>
            )}
            {dayData.transportation && <li>🚗 {dayData.transportation}</li>}
            {dayData.accommodation && <li>🛏 {dayData.accommodation}</li>}
            {dayData.cost && <li>💵 {dayData.cost}</li>}
          </ul>
        </section>
      )}

      {place && (
        <>
          <p className="text-[15px] text-[#1b1c1a] leading-relaxed">{place.summary[language]}</p>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <Fact icon="terrain" label={t('details.altitude')} value={`${place.altitude.toLocaleString(language)} ${t('common.m')}`} />
            <Fact icon="schedule" label={t('details.timeNeeded')} value={place.timeNeeded[language]} />
            <Fact icon="calendar_month" label={t('details.season')} value={seasonText!} />
            <Fact icon={place.needs4x4 ? 'off_road' : 'directions_car'} label={t('details.road')} value={place.road[language]} />
          </dl>

          <section aria-labelledby="todo-h" className="flex flex-col gap-2">
            <h3 id="todo-h" className="text-[18px] font-bold text-[#000308]">
              {t('details.whatToDo')}
            </h3>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {place.activities.map((a, i) => (
                <li key={i} className="flex items-start gap-3 p-3 rounded-xl bg-white border border-[#e4e2df]/60">
                  <span className="w-9 h-9 rounded-lg bg-[#00696d]/10 text-[#00696d] flex items-center justify-center shrink-0" aria-hidden="true">
                    <span className="material-symbols-outlined text-[20px]">{a.icon}</span>
                  </span>
                  <span className="flex flex-col">
                    <span className="text-[14px] font-bold text-[#000308]">{a.title[language]}</span>
                    <span className="text-[13px] text-[#44474c] leading-snug">{a.desc[language]}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="stay-h" className="flex flex-col gap-2">
            <h3 id="stay-h" className="text-[18px] font-bold text-[#000308]">
              {t('details.whereToStay')}
            </h3>
            <ul className="flex flex-col gap-2">
              {(['budget', 'comfort', 'luxury', 'yurt'] as const)
                .filter((k) => place.stays[k])
                .map((k) => (
                  <li key={k} className={`p-3 rounded-xl border ${k === tier ? 'border-[#00696d] bg-[#00696d]/6' : 'border-[#e4e2df]/60 bg-white'}`}>
                    <span className="text-[11px] font-bold uppercase text-[#00696d]">{t(`details.stay.${k}`)}</span>
                    <p className="text-[13px] text-[#1b1c1a] leading-snug mt-0.5">{place.stays[k]![language]}</p>
                  </li>
                ))}
            </ul>
          </section>

          {place.tips.length > 0 && (
            <section aria-labelledby="ptips-h" className="rounded-2xl bg-[#f5f3f0] p-4 flex flex-col gap-2">
              <h3 id="ptips-h" className="text-[16px] font-bold text-[#000308] flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-[#00696d]" aria-hidden="true">lightbulb</span>
                {t('details.tips')}
              </h3>
              <ul className="flex flex-col gap-1.5">
                {place.tips.map((tip, i) => (
                  <li key={i} className="flex gap-2 text-[13px] text-[#44474c] leading-relaxed">
                    <span className="material-symbols-outlined text-[16px] text-[#00696d] mt-0.5 shrink-0" aria-hidden="true">check_circle</span>
                    {tip[language]}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      {!place && dayData && dayData.activities.length > 0 && (
        <ul className="flex flex-col gap-2">
          {dayData.activities.map((a, i) => (
            <li key={i} className="flex items-start gap-3 p-3 rounded-xl bg-white border border-[#e4e2df]/60">
              <span className="material-symbols-outlined text-[20px] text-[#00696d]" aria-hidden="true">{a.icon}</span>
              <span className="flex flex-col">
                <span className="text-[14px] font-bold text-[#000308]">{a.title}</span>
                <span className="text-[13px] text-[#44474c]">{a.description}</span>
              </span>
            </li>
          ))}
        </ul>
      )}

      {/* AI enrichment (only when a server with a key is reachable) */}
      {aiAvailable && !ai && (
        <button type="button" onClick={askAi} disabled={aiLoading} className="btn-dark disabled:opacity-60">
          <span className={`material-symbols-outlined text-[18px] text-[#ffdf98] ${aiLoading ? 'animate-spin motion-reduce:animate-none' : ''}`} aria-hidden="true">
            {aiLoading ? 'progress_activity' : 'auto_awesome'}
          </span>
          {t(aiLoading ? 'details.aiLoading' : 'details.askAi')}
        </button>
      )}
      {ai && (
        <section aria-labelledby="ai-h" className="rounded-2xl border border-[#00696d]/30 bg-white p-4 flex flex-col gap-3">
          <h3 id="ai-h" className="text-[16px] font-bold text-[#000308] flex items-center gap-2">
            <span className="material-symbols-outlined fill text-[20px] text-[#00696d]" aria-hidden="true">auto_awesome</span>
            {t('details.aiTitle')}
          </h3>
          {ai.overview && <p className="text-[14px] text-[#1b1c1a] leading-relaxed">{ai.overview}</p>}
          {!!ai.topThingsToSee?.length && (
            <ul className="list-disc pl-5 text-[13px] text-[#44474c] flex flex-col gap-1">
              {ai.topThingsToSee.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
          )}
          {ai.safetyAndRoadNotes && (
            <p className="text-[13px] text-[#5c4300] bg-[#fff9eb] rounded-xl p-2.5">
              <b>{t('details.road')}:</b> {ai.safetyAndRoadNotes}
            </p>
          )}
          {!!ai.practicalTips?.length && (
            <ul className="flex flex-col gap-1 text-[13px] text-[#44474c]">
              {ai.practicalTips.map((x, i) => (
                <li key={i}>• {x}</li>
              ))}
            </ul>
          )}
          <p className="text-[11px] text-[#5f6368]">{t('details.aiDisclaimer')}</p>
        </section>
      )}

      {coords && (
        <section aria-labelledby="where-h" className="flex flex-col gap-2">
          <h3 id="where-h" className="text-[18px] font-bold text-[#000308]">
            {t('details.onMap')}
          </h3>
          <div className="h-56 rounded-2xl overflow-hidden border border-[#e4e2df]/60">
            <Suspense fallback={null}>
              <LeafletRouteMap compact stops={[{ dayNumber: 1, label: '•', name, lat: coords.lat, lng: coords.lng }]} label={t('details.onMap')} />
            </Suspense>
          </div>
          <a
            href={`https://www.openstreetmap.org/?mlat=${coords.lat}&mlon=${coords.lng}#map=11/${coords.lat}/${coords.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[13px] font-bold text-[#00696d] hover:underline flex items-center gap-1 w-fit"
          >
            {coords.lat.toFixed(3)}, {coords.lng.toFixed(3)}
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">open_in_new</span>
          </a>
        </section>
      )}
    </div>
  );
};
