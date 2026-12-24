import React, { useState } from 'react';
import type { GeneratedItinerary } from '../types';
import { useI18n } from '../i18n';
import { PLACE_BY_ID, REGION_NAMES } from '../data/places';
import { formatCurrencyAmount } from '../utils/currencyUtils';
import { safeClipboardWrite, tripToPlainText } from '../utils/shareUtils';
import { FALLBACK_IMAGE } from '../engine/ai';

interface SavedViewProps {
  trips: GeneratedItinerary[];
  currentId: string;
  bookmarks: string[];
  onOpenTrip: (trip: GeneratedItinerary) => void;
  onDeleteTrip: (id: string) => void;
  onOpenPlace: (placeId: string) => void;
  onRemoveBookmark: (placeId: string) => void;
  onStartPlanning: () => void;
  onShowToast: (msg: string, icon?: string) => void;
}

type Filter = 'all' | 'trips' | 'places';

export const SavedView: React.FC<SavedViewProps> = ({
  trips,
  currentId,
  bookmarks,
  onOpenTrip,
  onDeleteTrip,
  onOpenPlace,
  onRemoveBookmark,
  onStartPlanning,
  onShowToast,
}) => {
  const { t, language } = useI18n();
  const [filter, setFilter] = useState<Filter>('all');
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const places = bookmarks.map((id) => PLACE_BY_ID[id]).filter(Boolean);
  const dateFmt = new Intl.DateTimeFormat(language === 'ky' ? 'ky-KG' : language, { day: 'numeric', month: 'short' });

  const empty = trips.length === 0 && places.length === 0;

  return (
    <div className="flex flex-col w-full gap-5 pb-6">
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1" role="group" aria-label={t('saved.filter')}>
        {(['all', 'trips', 'places'] as const).map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={`chip ${filter === f ? 'chip-on' : ''}`}>
            {t(`saved.${f}`)}
            <span className="text-[11px] opacity-70">{f === 'all' ? trips.length + places.length : f === 'trips' ? trips.length : places.length}</span>
          </button>
        ))}
      </div>

      {empty && (
        <div className="flex flex-col items-center text-center gap-3 py-12 px-6 rounded-2xl bg-white border border-dashed border-[#c4c6cd]">
          <span className="material-symbols-outlined text-[44px] text-[#00696d]" aria-hidden="true">bookmark_add</span>
          <h2 className="text-[18px] font-bold text-[#000308]">{t('saved.emptyTitle')}</h2>
          <p className="text-[13px] text-[#44474c] max-w-xs">{t('saved.emptyDesc')}</p>
          <button type="button" onClick={onStartPlanning} className="btn-primary !w-auto px-6">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">auto_awesome</span>
            {t('home.hero.planButton')}
          </button>
        </div>
      )}

      {(filter === 'all' || filter === 'trips') && trips.length > 0 && (
        <section aria-labelledby="saved-trips-h" className="flex flex-col gap-2">
          <h2 id="saved-trips-h" className="text-[11px] font-bold uppercase text-[#00696d] tracking-wider">
            {t('saved.expeditions')}
          </h2>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {trips.map((trip) => {
              const image = trip.days.find((d, i) => i > 0 && d.image)?.image || trip.days[0]?.image || FALLBACK_IMAGE;
              return (
                <li key={trip.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-[#e4e2df]/60 flex flex-col">
                  <button type="button" onClick={() => onOpenTrip(trip)} className="text-left flex flex-col">
                    <span className="relative h-32 w-full block">
                      <img src={image} alt="" className="w-full h-full object-cover" loading="lazy" />
                      <span className="absolute inset-0 bg-gradient-to-t from-[#0e1e2e]/80 to-transparent" />
                      {trip.id === currentId && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#94f2f7] text-[#004f52] text-[10px] font-bold">{t('saved.current')}</span>
                      )}
                      <span className="absolute bottom-2 left-3 right-3 text-white text-[15px] font-bold leading-tight line-clamp-2">{trip.title}</span>
                    </span>
                    <span className="p-3 flex flex-col gap-1">
                      <span className="text-[12px] text-[#44474c] line-clamp-1">{trip.routeSummary}</span>
                      <span className="flex items-center gap-3 text-[12px] font-semibold text-[#000308]">
                        <span>{t('trip.duration', { days: trip.durationDays })}</span>
                        <span>~{formatCurrencyAmount(trip.totalBudget, trip.currency)}</span>
                        {trip.createdAt && <span className="text-[#5f6368] font-normal">{dateFmt.format(trip.createdAt)}</span>}
                      </span>
                    </span>
                  </button>
                  <div className="flex border-t border-[#e4e2df]/60 mt-auto">
                    <button
                      type="button"
                      className="flex-1 h-10 text-[12px] font-bold text-[#00696d] hover:bg-[#f5f3f0] flex items-center justify-center gap-1"
                      onClick={async () => {
                        const ok = await safeClipboardWrite(tripToPlainText(trip, t));
                        onShowToast(t(ok ? 'saved.exportToast' : 'common.copyFailed'), ok ? 'content_copy' : 'error');
                      }}
                    >
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">content_copy</span>
                      {t('trip.copyText')}
                    </button>
                    {confirmId === trip.id ? (
                      <button
                        type="button"
                        className="flex-1 h-10 text-[12px] font-bold text-white bg-[#ba1a1a] flex items-center justify-center gap-1"
                        onClick={() => {
                          onDeleteTrip(trip.id);
                          setConfirmId(null);
                        }}
                        onBlur={() => setConfirmId(null)}
                        autoFocus
                      >
                        {t('saved.confirmDelete')}
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="flex-1 h-10 text-[12px] font-bold text-[#ba1a1a] hover:bg-[#f5f3f0] flex items-center justify-center gap-1 border-l border-[#e4e2df]/60"
                        onClick={() => setConfirmId(trip.id)}
                        aria-label={t('saved.deleteTrip', { title: trip.title })}
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">delete</span>
                        {t('saved.delete')}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {(filter === 'all' || filter === 'places') && places.length > 0 && (
        <section aria-labelledby="saved-places-h" className="flex flex-col gap-2">
          <h2 id="saved-places-h" className="text-[11px] font-bold uppercase text-[#00696d] tracking-wider">
            {t('saved.destinations')}
          </h2>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {places.map((p) => (
              <li key={p.id} className="bg-white rounded-xl shadow-sm border border-[#e4e2df]/60 flex items-center gap-3 p-2 pr-1">
                <button type="button" onClick={() => onOpenPlace(p.id)} className="flex items-center gap-3 flex-1 min-w-0 text-left">
                  <img src={p.image} alt="" className="w-16 h-16 rounded-lg object-cover shrink-0" loading="lazy" />
                  <span className="flex flex-col min-w-0">
                    <span className="text-[15px] font-bold text-[#000308] truncate">{p.name[language]}</span>
                    <span className="text-[12px] text-[#00696d] font-semibold">{REGION_NAMES[p.region][language]}</span>
                    <span className="text-[12px] text-[#44474c] line-clamp-1">{p.tagline[language]}</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveBookmark(p.id)}
                  aria-label={t('saved.removePlace', { name: p.name[language] })}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-[#00696d] hover:bg-[#f5f3f0] shrink-0"
                >
                  <span className="material-symbols-outlined fill text-[22px]" aria-hidden="true">bookmark</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!empty && (
        <p className="text-[12px] text-[#5f6368] flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">lock</span>
          {t('saved.localNote')}
        </p>
      )}
    </div>
  );
};
