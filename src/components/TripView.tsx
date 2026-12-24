import React, { useEffect, useState, Suspense, lazy } from 'react';
import type { DayItinerary, GeneratedItinerary, TripModifiers } from '../types';
import { copyTripShareText, tripToPlainText, safeClipboardWrite } from '../utils/shareUtils';
import { formatCurrencyAmount } from '../utils/currencyUtils';
import { useI18n } from '../i18n';
import { planTrip, MONTH_NAMES } from '../engine/planner';
import { FALLBACK_IMAGE } from '../engine/ai';
import type { DetailTarget } from '../App';
import { DayBooking } from './DayBooking';
import { HAS_AFFILIATE } from '../config/partners';

const TripMapOverview = lazy(() => import('./TripMapOverview').then((m) => ({ default: m.TripMapOverview })));

interface TripViewProps {
  itinerary: GeneratedItinerary;
  isSaved: boolean;
  onToggleSave: () => void;
  onReplan: (trip: GeneratedItinerary) => void;
  onViewRouteOnMap: () => void;
  onOpenDay: (target: DetailTarget) => void;
  onShowToast: (msg: string, icon?: string) => void;
  onPlanAnother?: () => void;
}

const MODIFIERS: { key: keyof TripModifiers; icon: string; labelKey: string }[] = [
  { key: 'cheaper', icon: '💸', labelKey: 'trip.modifiers.cheaper' },
  { key: 'lessDrive', icon: '🚗', labelKey: 'trip.modifiers.lessDrive' },
  { key: 'nature', icon: '🌲', labelKey: 'trip.modifiers.nature' },
  { key: 'adventure', icon: '🧗', labelKey: 'trip.modifiers.adventure' },
  { key: 'food', icon: '🍜', labelKey: 'trip.modifiers.food' },
  { key: 'yurt', icon: '⛺', labelKey: 'trip.modifiers.yurt' },
];

export const TripView: React.FC<TripViewProps> = ({
  itinerary,
  isSaved,
  onToggleSave,
  onReplan,
  onViewRouteOnMap,
  onOpenDay,
  onShowToast,
  onPlanAnother,
}) => {
  const { t, language } = useI18n();
  const [expanded, setExpanded] = useState<Set<number>>(() => new Set([1]));
  useEffect(() => setExpanded(new Set([1])), [itinerary.id]);

  const mods = itinerary.params?.modifiers ?? {};
  const allExpanded = expanded.size === itinerary.days.length;
  const month = itinerary.params?.travelMonth;
  const heroImage = itinerary.days.find((d, i) => i > 0 && d.image)?.image || itinerary.days[0]?.image || FALLBACK_IMAGE;

  const toggleDay = (n: number) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(n)) next.delete(n);
      else next.add(n);
      return next;
    });

  const toggleModifier = (key: keyof TripModifiers, label: string) => {
    if (!itinerary.params) return;
    const nextMods = { ...mods, [key]: !mods[key] };
    const trip = planTrip({ ...itinerary.params, modifiers: nextMods }, language);
    onReplan(trip);
    onShowToast(t(nextMods[key] ? 'toast.modifierApplied' : 'toast.modifierRestored', { label }), nextMods[key] ? 'auto_awesome' : 'sync');
  };

  const openDay = (day: DayItinerary, idx: number) =>
    onOpenDay({
      placeId: day.placeId,
      destinationName: day.location,
      dayData: day,
      previousStop: idx > 0 ? itinerary.days[idx - 1]?.location : undefined,
    });

  const exportText = async () => {
    const ok = await safeClipboardWrite(tripToPlainText(itinerary, t));
    onShowToast(t(ok ? 'saved.exportToast' : 'common.copyFailed'), ok ? 'content_copy' : 'error');
  };

  const perDay = Math.round(itinerary.perPersonBudget / Math.max(1, itinerary.durationDays));

  return (
    <div className="flex flex-col w-full pb-6 trip-print">
      {/* Hero */}
      <section className="relative w-full rounded-2xl overflow-hidden shadow-lg mb-4">
        <div className="relative w-full h-64 md:h-80">
          <img alt="" className="w-full h-full object-cover" src={heroImage} />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0e1e2e]/95 via-[#0e1e2e]/40 to-transparent" />
          <div className="absolute top-4 left-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#fff]/90 backdrop-blur-md shadow-sm">
            <span className="material-symbols-outlined fill text-[16px] text-[#00676b]" aria-hidden="true">
              {itinerary.isAiGenerated ? 'auto_awesome' : 'route'}
            </span>
            <span className="text-[11px] font-bold text-[#0e1e2e] tracking-wider uppercase">
              {t(itinerary.isAiGenerated ? 'trip.hero.badgeAi' : 'trip.hero.badgeOffline')}
            </span>
          </div>
          <div className="absolute bottom-4 left-4 right-4 flex flex-col">
            <h2 className="text-[26px] md:text-[32px] text-white font-extrabold tracking-tight leading-tight">{itinerary.title}</h2>
            <p className="text-[13px] text-[#f5f3f0] mt-1.5 flex items-start gap-1.5 opacity-95 font-medium">
              <span className="material-symbols-outlined text-[16px] text-[#94f2f7] mt-px" aria-hidden="true">near_me</span>
              <span className="line-clamp-2">{itinerary.routeSummary}</span>
            </p>
          </div>
        </div>
      </section>

      {itinerary.whyThisRoute && (
        <p className="text-[13px] text-[#44474c] bg-[#94f2f7]/20 border border-[#00696d]/15 rounded-xl px-3 py-2.5 mb-4 flex gap-2">
          <span className="material-symbols-outlined text-[18px] text-[#00696d]" aria-hidden="true">psychology</span>
          <span>{itinerary.whyThisRoute}</span>
        </p>
      )}

      {/* Facts */}
      <dl className="grid grid-cols-2 gap-2 mb-4">
        {[
          { icon: 'schedule', label: t('home.quick.daysLabel'), value: t('trip.duration', { days: itinerary.durationDays }) },
          { icon: 'group', label: t('trip.travelersLabel'), value: t('trip.travelers', { count: itinerary.travelersCount || 1 }) },
          { icon: 'calendar_month', label: t('planner.month.title'), value: month ? t(`month.${month}`) : '—' },
          { icon: 'moving', label: t('trip.distance'), value: itinerary.totalDistance },
        ].map((f) => (
          <div key={f.icon} className="bg-white rounded-xl p-3 shadow-sm border border-[#e4e2df]/60 flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-[#f5f3f0] flex items-center justify-center text-[#00696d] shrink-0" aria-hidden="true">
              <span className="material-symbols-outlined text-[20px]">{f.icon}</span>
            </div>
            <div className="flex flex-col min-w-0">
              <dt className="text-[11px] uppercase font-bold text-[#5f6368]">{f.label}</dt>
              <dd className="text-[15px] font-bold text-[#1b1c1a] truncate">{f.value}</dd>
            </div>
          </div>
        ))}
      </dl>

      {/* Budget */}
      <section className="bg-white rounded-2xl p-4 shadow-sm border border-[#e4e2df]/60 mb-4 flex flex-col gap-3" aria-labelledby="budget-h">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#e4e2df]/50">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-[#00696d]/10 flex items-center justify-center text-[#00696d] shrink-0" aria-hidden="true">
              <span className="material-symbols-outlined text-[22px]">payments</span>
            </div>
            <div className="flex flex-col">
              <h3 id="budget-h" className="text-[11px] uppercase font-bold text-[#5f6368]">
                {t('trip.budgetTotalLabel')}
              </h3>
              <span className="text-[24px] font-extrabold text-[#000308]">
                ~{formatCurrencyAmount(itinerary.totalBudget, itinerary.currency)}
              </span>
            </div>
          </div>
          <div className="flex flex-col items-end text-right">
            <span className="text-[10px] uppercase font-bold text-[#5f6368]">{t('trip.perPersonEst')}</span>
            <span className="px-3 py-1 rounded-full bg-[#00696d]/10 text-[#00696d] text-[13px] font-extrabold mt-0.5">
              {formatCurrencyAmount(itinerary.perPersonBudget, itinerary.currency)}
            </span>
            <span className="text-[11px] text-[#44474c] mt-1">{t('trip.dailyPerPerson', { amount: formatCurrencyAmount(perDay, itinerary.currency) })}</span>
          </div>
        </div>
        <p className="text-[12px] text-[#44474c]">{itinerary.travelStyle}</p>
        <p className="p-2.5 rounded-xl bg-[#f5f3f0] text-[11px] text-[#44474c] leading-relaxed flex items-start gap-2">
          <span className="material-symbols-outlined text-[16px] text-[#00696d] shrink-0" aria-hidden="true">info</span>
          {t('trip.budgetDisclaimer')}
        </p>
      </section>

      {itinerary.budgetWarning && (
        <div className="bg-[#fff9eb] border border-[#f0c05a] rounded-xl p-3.5 mb-4 flex items-start gap-2.5 text-[13px] leading-relaxed" role="note">
          <span className="material-symbols-outlined text-[20px] text-[#8a6500] shrink-0" aria-hidden="true">info</span>
          <div>
            <p className="font-bold text-[11px] uppercase tracking-wider text-[#8a6500]">{t('trip.budgetAnalysis')}</p>
            <p className="mt-0.5 text-[#5c4300] font-medium">{itinerary.budgetWarning}</p>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2 mb-6 no-print">
        <button type="button" onClick={onViewRouteOnMap} className="btn-dark flex-1 min-w-[160px] !w-auto">
          <span className="material-symbols-outlined text-[20px] text-[#94f2f7]" aria-hidden="true">map</span>
          <span>{t('trip.viewOnMap')}</span>
        </button>
        <button type="button" onClick={onToggleSave} aria-pressed={isSaved} className="icon-btn" aria-label={t(isSaved ? 'trip.unsaveTrip' : 'trip.saveTrip')} title={t(isSaved ? 'trip.unsaveTrip' : 'trip.saveTrip')}>
          <span className={`material-symbols-outlined text-[22px] ${isSaved ? 'fill text-[#00696d]' : ''}`} aria-hidden="true">bookmark</span>
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label={t('trip.shareTrip')}
          title={t('trip.shareTrip')}
          onClick={async () => {
            if (await copyTripShareText(itinerary, t)) onShowToast(t('toast.shared'), 'share');
          }}
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">share</span>
        </button>
        <button type="button" className="icon-btn" aria-label={t('trip.copyText')} title={t('trip.copyText')} onClick={exportText}>
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">content_copy</span>
        </button>
        <button type="button" className="icon-btn" aria-label={t('trip.print')} title={t('trip.print')} onClick={() => window.print()}>
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">print</span>
        </button>
      </div>

      {/* Modifiers */}
      {itinerary.params && (
        <section className="bg-[#f5f3f0] rounded-2xl p-4 mb-6 border border-[#e4e2df]/60 no-print" aria-labelledby="mods-h">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="material-symbols-outlined text-[#00696d] text-[20px]" aria-hidden="true">tune</span>
            <h3 id="mods-h" className="text-[17px] font-bold text-[#000308]">
              {t('trip.modifiers.title')}
            </h3>
          </div>
          <p className="text-[13px] text-[#44474c] mb-3">{t(itinerary.isAiGenerated ? 'trip.modifiers.subAi' : 'trip.modifiers.sub')}</p>
          <div className="flex flex-wrap gap-2">
            {MODIFIERS.map((m) => {
              const on = !!mods[m.key];
              const label = t(m.labelKey);
              return (
                <button key={m.key} type="button" aria-pressed={on} onClick={() => toggleModifier(m.key, label)} className={`chip ${on ? 'chip-on' : ''}`}>
                  <span aria-hidden="true">{m.icon}</span>
                  {label}
                  {on && <span className="material-symbols-outlined text-[16px]" aria-hidden="true">check</span>}
                </button>
              );
            })}
          </div>
          {onPlanAnother && (
            <button type="button" onClick={onPlanAnother} className="mt-3 text-[13px] font-bold text-[#00696d] hover:underline flex items-center gap-1">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">edit</span>
              {t('trip.planAnother')}
            </button>
          )}
        </section>
      )}

      {/* Days */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-[11px] uppercase tracking-widest text-[#00696d] font-bold">{t('trip.dailyItinerary')}</p>
          <h3 className="text-[22px] font-bold text-[#000308]">{t('trip.overview')}</h3>
        </div>
        <button
          type="button"
          onClick={() => setExpanded(allExpanded ? new Set() : new Set(itinerary.days.map((d) => d.dayNumber)))}
          className="text-[12px] font-bold text-[#00696d] hover:underline flex items-center gap-1 no-print"
        >
          {allExpanded ? t('trip.collapseAll') : t('trip.expandAll')}
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">unfold_more</span>
        </button>
      </div>

      <ol className="flex flex-col gap-3 mb-6">
        {itinerary.days.map((day, idx) => {
          const isOpen = expanded.has(day.dayNumber);
          const panelId = `day-panel-${day.dayNumber}`;
          return (
            <li key={day.dayNumber} className="bg-white rounded-2xl shadow-sm border border-[#e4e2df]/60 overflow-hidden day-card">
              <button
                type="button"
                onClick={() => toggleDay(day.dayNumber)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#fbf9f6]"
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center shrink-0 ${isOpen ? 'bg-[#0e1e2e] text-white' : 'bg-[#eae8e5] text-[#1b1c1a]'}`}
                    aria-hidden="true"
                  >
                    <span className={`text-[10px] font-bold uppercase leading-none ${isOpen ? 'text-[#94f2f7]' : 'text-[#5f6368]'}`}>{t('trip.dayBadge')}</span>
                    <span className="text-[18px] font-extrabold leading-tight">{String(day.dayNumber).padStart(2, '0')}</span>
                  </span>
                  <span className="flex flex-col min-w-0">
                    <span className="sr-only">{t('trip.dayN', { n: day.dayNumber })}: </span>
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-[16px] font-bold text-[#000308]">{day.location}</span>
                      <span className="text-[11px] font-bold text-[#00696d] px-2 py-0.5 rounded-full bg-[#00696d]/10">{day.cost}</span>
                    </span>
                    <span className="text-[13px] text-[#44474c] leading-tight line-clamp-2">{day.subtitle}</span>
                  </span>
                </span>
                <span className={`material-symbols-outlined text-[#44474c] transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true">
                  expand_more
                </span>
              </button>

              <div id={panelId} hidden={!isOpen} className="day-panel px-4 pb-4 flex flex-col gap-3 border-t border-[#e4e2df]/40">
                <div className="rounded-xl overflow-hidden h-40 md:h-52 relative mt-3 no-print">
                  <img alt={day.location} className="w-full h-full object-cover" src={day.image || FALLBACK_IMAGE} loading="lazy" />
                  <span className="absolute bottom-2 left-2 px-2.5 py-1 rounded bg-[#0e1e2e]/85 text-white text-[11px] font-semibold flex items-center gap-1">
                    <span className="material-symbols-outlined text-[13px]" aria-hidden="true">schedule</span>
                    {day.distanceTime}
                  </span>
                </div>
                <p className="print-only text-[12px]">{day.distanceTime}</p>

                <div className="bg-[#f5f3f0] p-3 rounded-xl border border-[#e4e2df]/60 flex flex-col gap-2">
                  <div className="flex items-start gap-2">
                    <span className="material-symbols-outlined text-[#00696d] text-[18px] mt-0.5 shrink-0" aria-hidden="true">bed</span>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[10px] uppercase font-bold text-[#5f6368]">{t('trip.accommodationSuggestion')}</span>
                      <span className="text-[13px] font-bold text-[#000308] leading-snug">{day.accommodation}</span>
                    </div>
                  </div>
                  {day.transportation && (
                    <div className="flex items-start gap-2 pt-2 border-t border-[#e4e2df]/50">
                      <span className="material-symbols-outlined text-[#00696d] text-[18px] mt-0.5 shrink-0" aria-hidden="true">directions_car</span>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[10px] uppercase font-bold text-[#5f6368]">{t('trip.transportationLabel')}</span>
                        <span className="text-[13px] font-semibold text-[#44474c] leading-snug">{day.transportation}</span>
                      </div>
                    </div>
                  )}
                </div>

                <DayBooking
                  day={day}
                  prevDay={idx > 0 ? itinerary.days[idx - 1] : undefined}
                  travelers={itinerary.travelersCount || 2}
                  monthLabel={itinerary.params?.travelMonth ? MONTH_NAMES[itinerary.params.travelMonth - 1][language] : ''}
                />

                {day.activities.length > 0 && (
                  <div className="flex flex-col gap-2.5">
                    <h4 className="text-[10px] font-bold uppercase text-[#5f6368]">{t('trip.curatedDailyActivities')}</h4>
                    <ul className="flex flex-col gap-2.5">
                      {day.activities.map((act, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <span className="material-symbols-outlined text-[#00696d] text-[18px] mt-0.5 shrink-0" aria-hidden="true">{act.icon}</span>
                          <div className="flex flex-col">
                            <span className="text-[13px] font-bold text-[#000308]">{act.title}</span>
                            <span className="text-[12px] text-[#44474c] leading-relaxed">{act.description}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => openDay(day, idx)}
                  className="w-full py-2.5 rounded-xl bg-[#00696d]/10 text-[#00696d] hover:bg-[#00696d] hover:text-white transition-colors text-[13px] font-bold flex items-center justify-center gap-1.5 no-print"
                >
                  {t('trip.viewDestDetails', { name: day.location })}
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span>
                </button>
              </div>
            </li>
          );
        })}
      </ol>
      {HAS_AFFILIATE && (
        <p className="-mt-3 mb-6 text-[11px] text-[#5f6368] flex items-start gap-1.5 no-print">
          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">info</span>
          {t('booking.disclosure')}
        </p>
      )}

      {itinerary.usefulTravelTips && itinerary.usefulTravelTips.length > 0 && (
        <section className="bg-[#f5f3f0] rounded-2xl p-4 border border-[#e4e2df]/80 mb-6 flex flex-col gap-2.5" aria-labelledby="tips-h">
          <h3 id="tips-h" className="text-[16px] font-bold text-[#000308] flex items-center gap-2">
            <span className="material-symbols-outlined text-[#00696d] text-[20px]" aria-hidden="true">lightbulb</span>
            {t('trip.essentialTips')}
          </h3>
          <ul className="flex flex-col gap-2">
            {itinerary.usefulTravelTips.map((tip, i) => (
              <li key={i} className="flex items-start gap-2 text-[13px] text-[#44474c] leading-relaxed">
                <span className="material-symbols-outlined text-[16px] text-[#00696d] mt-0.5 shrink-0" aria-hidden="true">check_circle</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="no-print">
        <Suspense fallback={<div className="h-56 rounded-2xl bg-[#e8eceb] animate-pulse mb-6" />}>
          <TripMapOverview itinerary={itinerary} onViewRouteOnMap={onViewRouteOnMap} onShowToast={onShowToast} />
        </Suspense>
      </div>

      {month && (
        <p className="text-[11px] text-[#5f6368] text-center mt-2">
          {t('trip.generatedFor', { month: MONTH_NAMES[month - 1][language] })}
        </p>
      )}
    </div>
  );
};
