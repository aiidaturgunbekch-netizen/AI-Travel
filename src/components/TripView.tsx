import React, { useState, useMemo, Suspense, lazy } from 'react';
import { ASSETS } from '../data/mockData';
import { GeneratedItinerary } from '../types';
import { copyTripShareText } from '../utils/shareUtils';
import { formatCurrencyAmount } from '../utils/currencyUtils';
import { useI18n } from '../i18n';
const TripMapOverview = lazy(() =>
  import('./TripMapOverview').then((m) => ({ default: m.TripMapOverview }))
);

interface TripViewProps {
  itinerary: GeneratedItinerary;
  isSaved: boolean;
  onToggleSave: () => void;
  onViewRouteOnMap: () => void;
  onExploreDayDetails: (info: any) => void;
  onShowToast: (msg: string, icon?: string) => void;
  onPlanAnother?: () => void;
}

export const TripView: React.FC<TripViewProps> = ({
  itinerary,
  isSaved,
  onToggleSave,
  onViewRouteOnMap,
  onExploreDayDetails,
  onShowToast,
  onPlanAnother,
}) => {
  const { t } = useI18n();
  const [currentItinerary, setCurrentItinerary] = useState<GeneratedItinerary>(itinerary);
  const [allExpanded, setAllExpanded] = useState(false);

  // Active AI Modifiers
  const [activeModifiers, setActiveModifiers] = useState<Record<string, boolean>>({
    nature: true,
    cheaper: false,
    lessDrive: false,
    adventure: false,
    food: false,
    yurt: false,
  });

  // Sync if prop changes
  React.useEffect(() => {
    setCurrentItinerary(itinerary);
  }, [itinerary]);

  // Formatted & localized travel style / budget tier to prevent mobile truncation
  const formattedTravelStyle = useMemo(() => {
    const raw = currentItinerary.travelStyle || 'Comfort';
    const parts = raw.split('•').map((s) => s.trim());
    const tierPart = parts[0] || '';
    const transPart = parts[1] || '';

    let localizedTier = tierPart;
    if (tierPart.toLowerCase().includes('custom') || currentItinerary.isCustomBudget) {
      localizedTier = t('trip.style.custom');
    } else if (tierPart.toLowerCase().includes('nomad')) {
      localizedTier = t('trip.style.nomadic');
    } else if (tierPart.toLowerCase().includes('comfort')) {
      localizedTier = t('trip.style.comfort');
    } else if (tierPart.toLowerCase().includes('adventure')) {
      localizedTier = t('trip.style.adventure');
    } else if (tierPart.toLowerCase().includes('signature') || tierPart.toLowerCase().includes('luxury')) {
      localizedTier = t('trip.style.luxury');
    }

    if (transPart) {
      return `${localizedTier} • ${transPart}`;
    }
    return localizedTier;
  }, [currentItinerary.travelStyle, currentItinerary.isCustomBudget, t]);

  const toggleDay = (dayNum: number) => {
    setCurrentItinerary((prev) => ({
      ...prev,
      days: prev.days.map((d) =>
        d.dayNumber === dayNum ? { ...d, expanded: !d.expanded } : d
      ),
    }));
  };

  const toggleAll = () => {
    const nextState = !allExpanded;
    setAllExpanded(nextState);
    setCurrentItinerary((prev) => ({
      ...prev,
      days: prev.days.map((d) => ({ ...d, expanded: nextState })),
    }));
  };

  const toggleModifier = (key: string, label: string) => {
    setActiveModifiers((prev) => {
      const next = !prev[key];
      let newTotalBudget = currentItinerary.totalBudget;
      let newPerPersonBudget = currentItinerary.perPersonBudget;

      if (key === 'cheaper') {
        const discountFactor = next ? 0.85 : 1 / 0.85;
        newTotalBudget = Math.max(10, Math.round(currentItinerary.totalBudget * discountFactor));
        newPerPersonBudget = Math.round(newTotalBudget / currentItinerary.travelersCount);
      }

      setCurrentItinerary((curr) => {
        let updatedDays = [...curr.days];
        if (key === 'yurt' && next) {
          // Switch day 2 accommodation to yurts
          updatedDays = updatedDays.map((d) =>
            d.dayNumber === 2
              ? { ...d, accommodation: 'Traditional Chong-Kemin Felt Yurt Camp' }
              : d
          );
        }
        return {
          ...curr,
          totalBudget: newTotalBudget,
          perPersonBudget: newPerPersonBudget,
          days: updatedDays,
        };
      });

      onShowToast(
        next
          ? t('toast.modifierApplying', { label })
          : t('toast.modifierRestored'),
        next ? 'auto_awesome' : 'sync'
      );
      return { ...prev, [key]: next };
    });
  };

  // Map destination stopId by day number
  const getStopIdForDay = (dayNum: number): number => {
    switch (dayNum) {
      case 1:
        return 1; // Bishkek
      case 2:
        return 2; // Ala-Archa
      case 3:
        return 3; // Issyk-Kul
      case 4:
        return 4; // Karakol
      case 5:
        return 5; // Jeti-Oguz
      default:
        return 5;
    }
  };

  return (
    <div className="flex flex-col w-full pb-28">
      {/* Hero Section */}
      <div className="relative w-full rounded-2xl overflow-hidden shadow-lg mb-4">
        <div className="relative w-full h-72">
          <img
            alt="Kyrgyzstan expedition hero"
            className="w-full h-full object-cover"
            src={ASSETS.heroTrip}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0e1e2e]/95 via-[#0e1e2e]/40 to-transparent"></div>

          {/* Top Badge */}
          <div className="absolute top-4 left-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-md shadow-sm">
            <span
              className="material-symbols-outlined text-[16px] text-[#00696d]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              auto_awesome
            </span>
            <span className="text-[11px] font-bold text-[#000308] tracking-wider uppercase">
              {currentItinerary.isAiGenerated
                ? t('trip.hero.badgeAi')
                : t('trip.hero.badgeGenerated')}
            </span>
          </div>

          {/* Hero Titles */}
          <div className="absolute bottom-4 left-4 right-4 flex flex-col">
            <span className="text-[11px] font-bold text-[#94f2f7] uppercase tracking-widest mb-1">
              {t('trip.hero.personalizedExp')}
            </span>
            <h1 className="text-[30px] sm:text-[34px] text-white font-extrabold tracking-tight leading-tight">
              {currentItinerary.title}
            </h1>
            <p className="text-[14px] text-[#f5f3f0] mt-1 flex items-center gap-1.5 opacity-90 font-medium truncate">
              <span className="material-symbols-outlined text-[16px] text-[#94f2f7]">near_me</span>
              <span>{currentItinerary.routeSummary}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Trip Metadata Grid (2x2) */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="bg-white rounded-xl p-3 shadow-sm border border-[#e4e2df]/60 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#f5f3f0] flex items-center justify-center text-[#00696d] shrink-0">
            <span className="material-symbols-outlined text-[20px]">schedule</span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[11px] uppercase font-bold text-[#74777d]">{t('home.quick.daysLabel')}</span>
            <span className="text-[16px] font-bold text-[#1b1c1a] truncate">
              {t('trip.duration', { days: currentItinerary.durationDays })}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-3 shadow-sm border border-[#e4e2df]/60 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#f5f3f0] flex items-center justify-center text-[#00696d] shrink-0">
            <span className="material-symbols-outlined text-[20px]">group</span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[11px] uppercase font-bold text-[#74777d]">{t('planner.step4.sub')}</span>
            <span className="text-[16px] font-bold text-[#1b1c1a] truncate">
              {t('trip.travelers', { count: currentItinerary.travelersCount || 2 })}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-3 shadow-sm border border-[#e4e2df]/60 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#f5f3f0] flex items-center justify-center text-[#00696d] shrink-0">
            <span className="material-symbols-outlined text-[20px]">directions_car</span>
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-[11px] uppercase font-bold text-[#74777d]">{t('home.quick.styleLabel')}</span>
            <span
              title={formattedTravelStyle}
              className="text-[13px] sm:text-[14px] font-bold text-[#1b1c1a] leading-tight line-clamp-2 break-words"
            >
              {formattedTravelStyle}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-3 shadow-sm border border-[#e4e2df]/60 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#f5f3f0] flex items-center justify-center text-[#00696d] shrink-0">
            <span className="material-symbols-outlined text-[20px]">moving</span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[11px] uppercase font-bold text-[#74777d]">{t('trip.distance')}</span>
            <span className="text-[16px] font-bold text-[#1b1c1a] truncate">
              {currentItinerary.totalDistance}
            </span>
          </div>
        </div>
      </div>

      {/* Cost Summary & Transparent Budget Card */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#e4e2df]/60 mb-4 flex flex-col gap-3">
        {/* Distinction: Total Budget vs Estimated Per-Person Budget */}
        <div className="flex items-center justify-between pb-3 border-b border-[#e4e2df]/50">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-[#00696d]/10 flex items-center justify-center text-[#00696d] shrink-0">
              <span className="material-symbols-outlined text-[22px]">payments</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] uppercase font-bold text-[#74777d]">
                {t('trip.budgetTotalLabel')}
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-[24px] font-extrabold text-[#000308]">
                  {formatCurrencyAmount(currentItinerary.totalBudget, currentItinerary.currency)}
                </span>
                <span className="text-[12px] text-[#74777d] font-semibold">
                  ({currentItinerary.currency || 'USD'})
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase font-bold text-[#74777d]">
              {t('trip.perPersonEst')}
            </span>
            <div className="px-3 py-1 rounded-full bg-[#00696d]/10 text-[#00696d] text-[13px] font-extrabold mt-0.5">
              {formatCurrencyAmount(currentItinerary.perPersonBudget, currentItinerary.currency)}
            </div>
          </div>
        </div>

        {/* Calculation context and transparency notes */}
        <div className="flex flex-col gap-2 text-[12px]">
          <div className="flex items-center justify-between text-[#44474c] font-medium">
            <span className="flex items-center gap-1 text-[#00696d] font-semibold">
              <span className="material-symbols-outlined text-[15px]">calculate</span>
              <span>
                {t('trip.budgetCalculatedFor', {
                  travelers: currentItinerary.travelersCount || 2,
                  days: currentItinerary.durationDays,
                })}
              </span>
            </span>
            <span className="font-bold text-[#000308]">
              {t('trip.dailyPerPerson', {
                amount: formatCurrencyAmount(
                  Math.round(currentItinerary.perPersonBudget / Math.max(1, currentItinerary.durationDays)),
                  currentItinerary.currency
                ),
              })}
            </span>
          </div>

          {/* Explicit disclaimer stating what is and isn't included */}
          <div className="p-2.5 rounded-xl bg-[#f5f3f0] text-[11px] text-[#555a60] leading-relaxed flex items-start gap-2">
            <span className="material-symbols-outlined text-[16px] text-[#00696d] shrink-0 mt-0.5">
              info
            </span>
            <p>{t('trip.budgetDisclaimer')}</p>
          </div>
        </div>
      </div>

      {/* Budget Feasibility Advisory / Warning */}
      {currentItinerary.budgetWarning && (
        <div className="bg-[#fff9eb] border border-[#f0c05a] rounded-xl p-3.5 mb-4 flex items-start gap-2.5 text-[#7c5e10] text-[13px] leading-relaxed shadow-sm">
          <span className="material-symbols-outlined text-[20px] text-[#b38600] shrink-0 mt-0.5">
            info
          </span>
          <div className="flex flex-col min-w-0">
            <span className="font-bold text-[11px] uppercase tracking-wider text-[#b38600]">
              {t('trip.budgetAnalysis')}
            </span>
            <p className="mt-0.5 text-[#5c4300] font-medium">{currentItinerary.budgetWarning}</p>
          </div>
        </div>
      )}

      {/* Primary Action Row */}
      <div className="flex items-center gap-2 mb-6">
        <button
          type="button"
          onClick={onViewRouteOnMap}
          className="flex-1 h-13 py-3 px-4 bg-[#0e1e2e] text-white rounded-xl text-[14px] font-bold flex items-center justify-center gap-2 shadow-md active:scale-95 transition-transform cursor-pointer hover:bg-[#0e1e2e]/90"
        >
          <span className="material-symbols-outlined text-[20px] text-[#94f2f7]">map</span>
          <span>{t('trip.viewOnMap')}</span>
        </button>

        {onPlanAnother && (
          <button
            type="button"
            onClick={onPlanAnother}
            title={t('trip.planAnother')}
            className="h-13 px-3 bg-white text-[#00696d] border border-[#00696d]/30 rounded-xl shadow-sm flex items-center justify-center gap-1 hover:bg-[#00696d]/10 active:scale-95 transition-transform cursor-pointer font-bold text-[12px]"
          >
            <span className="material-symbols-outlined text-[18px]">tune</span>
            <span>{t('trip.planAnother')}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleSave}
          aria-label={t('trip.saveTrip')}
          className="w-13 h-13 p-3 bg-white text-[#44474c] rounded-xl shadow-sm border border-[#e4e2df]/60 flex items-center justify-center hover:text-[#000308] active:scale-95 transition-transform cursor-pointer"
        >
          <span
            className={`material-symbols-outlined text-[22px] ${isSaved ? 'text-[#00696d]' : ''}`}
            style={isSaved ? { fontVariationSettings: "'FILL' 1" } : undefined}
          >
            {isSaved ? 'bookmark' : 'bookmark_border'}
          </span>
        </button>

        <button
          type="button"
          onClick={async () => {
            await copyTripShareText(currentItinerary);
            onShowToast(t('toast.shared'), 'share');
          }}
          aria-label={t('trip.shareTrip')}
          className="w-13 h-13 p-3 bg-white text-[#44474c] rounded-xl shadow-sm border border-[#e4e2df]/60 flex items-center justify-center hover:text-[#000308] active:scale-95 transition-transform cursor-pointer"
        >
          <span className="material-symbols-outlined text-[22px]">share</span>
        </button>
      </div>

      {/* Smart AI Tweaks Drawer */}
      <div className="bg-[#f5f3f0] rounded-2xl p-4 mb-6 shadow-sm border border-[#e4e2df]/60">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[#00696d] text-[20px]">psychology</span>
            <h2 className="text-[18px] font-bold text-[#000308]">{t('trip.modifiers.title')}</h2>
          </div>
          <span className="text-[11px] uppercase text-[#00696d] font-bold">AI</span>
        </div>
        <p className="text-[13px] text-[#44474c] mb-3">
          {t('trip.usefulTips')}
        </p>

        {/* Chips Horizontal Scroll */}
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 no-scrollbar">
          <button
            type="button"
            onClick={() => toggleModifier('cheaper', t('trip.modifiers.cheaper'))}
            className={`shrink-0 h-9 px-3.5 rounded-full text-[12px] font-semibold flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer ${
              activeModifiers.cheaper
                ? 'bg-[#0e1e2e] text-white'
                : 'bg-white text-[#44474c] hover:bg-[#eae8e5]'
            }`}
          >
            <span>💸</span>
            <span>{t('trip.modifiers.cheaper')}</span>
            {activeModifiers.cheaper && (
              <span className="material-symbols-outlined text-[16px] text-[#94f2f7]">check</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => toggleModifier('nature', t('trip.modifiers.nature'))}
            className={`shrink-0 h-9 px-3.5 rounded-full text-[12px] font-semibold flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer ${
              activeModifiers.nature
                ? 'bg-[#0e1e2e] text-white'
                : 'bg-white text-[#44474c] hover:bg-[#eae8e5]'
            }`}
          >
            <span>🌲</span>
            <span>{t('trip.modifiers.nature')}</span>
            {activeModifiers.nature && (
              <span className="material-symbols-outlined text-[16px] text-[#94f2f7]">check</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => toggleModifier('lessDrive', t('trip.modifiers.lessDrive'))}
            className={`shrink-0 h-9 px-3.5 rounded-full text-[12px] font-semibold flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer ${
              activeModifiers.lessDrive
                ? 'bg-[#0e1e2e] text-white'
                : 'bg-white text-[#44474c] hover:bg-[#eae8e5]'
            }`}
          >
            <span>🚗</span>
            <span>{t('trip.modifiers.lessDrive')}</span>
            {activeModifiers.lessDrive && (
              <span className="material-symbols-outlined text-[16px] text-[#94f2f7]">check</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => toggleModifier('adventure', t('trip.modifiers.adventure'))}
            className={`shrink-0 h-9 px-3.5 rounded-full text-[12px] font-semibold flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer ${
              activeModifiers.adventure
                ? 'bg-[#0e1e2e] text-white'
                : 'bg-white text-[#44474c] hover:bg-[#eae8e5]'
            }`}
          >
            <span>🧗</span>
            <span>{t('trip.modifiers.adventure')}</span>
            {activeModifiers.adventure && (
              <span className="material-symbols-outlined text-[16px] text-[#94f2f7]">check</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => toggleModifier('food', t('trip.modifiers.food'))}
            className={`shrink-0 h-9 px-3.5 rounded-full text-[12px] font-semibold flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer ${
              activeModifiers.food
                ? 'bg-[#0e1e2e] text-white'
                : 'bg-white text-[#44474c] hover:bg-[#eae8e5]'
            }`}
          >
            <span>🍜</span>
            <span>{t('trip.modifiers.food')}</span>
            {activeModifiers.food && (
              <span className="material-symbols-outlined text-[16px] text-[#94f2f7]">check</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => toggleModifier('yurt', t('trip.modifiers.yurt'))}
            className={`shrink-0 h-9 px-3.5 rounded-full text-[12px] font-semibold flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer ${
              activeModifiers.yurt
                ? 'bg-[#0e1e2e] text-white'
                : 'bg-white text-[#44474c] hover:bg-[#eae8e5]'
            }`}
          >
            <span>⛺</span>
            <span>{t('trip.modifiers.yurt')}</span>
            {activeModifiers.yurt && (
              <span className="material-symbols-outlined text-[16px] text-[#94f2f7]">check</span>
            )}
          </button>
        </div>
      </div>

      {/* Vertical Timeline Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex flex-col">
          <span className="text-[11px] uppercase tracking-widest text-[#00696d] font-bold">
            {t('trip.dailyItinerary')}
          </span>
          <h2 className="text-[22px] font-bold text-[#000308]">{t('trip.overview')}</h2>
        </div>
        <button
          type="button"
          onClick={toggleAll}
          className="text-[12px] font-bold text-[#00696d] hover:underline flex items-center gap-1 cursor-pointer"
        >
          <span>{allExpanded ? t('trip.collapseAll') : t('trip.expandAll')}</span>
          <span className="material-symbols-outlined text-[18px]">unfold_more</span>
        </button>
      </div>

      {/* Day Cards Container */}
      <div className="flex flex-col gap-3 mb-6">
        {currentItinerary.days.map((day) => {
          const isExpanded = !!day.expanded;
          const stopId = getStopIdForDay(day.dayNumber);

          return (
            <div
              key={day.dayNumber}
              className={`bg-white rounded-2xl shadow-sm border overflow-hidden transition-all duration-200 ${
                day.dayNumber === 5 ? 'border-[#00696d]/40' : 'border-[#e4e2df]/60'
              }`}
            >
              <button
                type="button"
                onClick={() => toggleDay(day.dayNumber)}
                className="w-full p-4 flex items-center justify-between text-left focus:outline-none cursor-pointer hover:bg-[#fbf9f6]"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center shrink-0 ${
                      isExpanded
                        ? 'bg-[#0e1e2e] text-white'
                        : 'bg-[#eae8e5] text-[#1b1c1a]'
                    }`}
                  >
                    <span
                      className={`text-[10px] font-bold uppercase leading-none ${
                        isExpanded ? 'text-[#94f2f7]' : 'text-[#74777d]'
                      }`}
                    >
                      {t('trip.dayBadge')}
                    </span>
                    <span className="text-[18px] font-extrabold leading-tight">
                      {String(day.dayNumber).padStart(2, '0')}
                    </span>
                  </div>

                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="text-[16px] font-bold text-[#000308]">{day.location}</span>
                      <span className="text-[11px] font-bold text-[#00696d] px-2 py-0.5 rounded-full bg-[#00696d]/10">
                        {day.cost}
                      </span>
                    </div>
                    <span className="text-[13px] text-[#44474c] italic leading-tight">
                      {day.subtitle}
                    </span>
                  </div>
                </div>

                <span
                  className={`material-symbols-outlined text-[#44474c] transition-transform duration-200 ${
                    isExpanded ? 'rotate-180' : ''
                  }`}
                >
                  expand_more
                </span>
              </button>

              {/* Day Content */}
              {isExpanded && (
                <div className="px-4 pb-4 pt-0 flex flex-col gap-3 border-t border-[#e4e2df]/40">
                  {/* Photo & Segment Duration / Cost */}
                  <div className="rounded-xl overflow-hidden h-36 relative mt-2 group">
                    <img
                      alt={day.location}
                      className="w-full h-full object-cover"
                      src={day.image}
                    />
                    <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded bg-[#0e1e2e]/85 backdrop-blur-sm text-white text-[11px] font-semibold uppercase flex items-center gap-1">
                      <span className="material-symbols-outlined text-[13px]">schedule</span>
                      <span>{day.distanceTime}</span>
                    </div>
                    <div className="absolute bottom-2 right-2 px-2.5 py-1 rounded bg-[#94f2f7]/95 text-[#007074] text-[11px] font-bold">
                      {day.cost}
                    </div>
                  </div>

                  {/* Accommodation & Transportation Box */}
                  <div className="bg-[#f5f3f0] p-3 rounded-xl border border-[#e4e2df]/60 flex flex-col gap-2">
                    <div className="flex items-start gap-2">
                      <span className="material-symbols-outlined text-[#00696d] text-[18px] mt-0.5 shrink-0">
                        bed
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[10px] uppercase font-bold text-[#74777d]">
                          {t('trip.accommodationSuggestion')}
                        </span>
                        <span className="text-[12px] font-bold text-[#000308] leading-snug">
                          {day.accommodation}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2 pt-1 border-t border-[#e4e2df]/50">
                      <span className="material-symbols-outlined text-[#00696d] text-[18px] mt-0.5 shrink-0">
                        directions_car
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[10px] uppercase font-bold text-[#74777d]">
                          {t('trip.transportationLabel')}
                        </span>
                        <span className="text-[12px] font-semibold text-[#44474c] leading-snug">
                          {day.transportation}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Activities List */}
                  <div className="flex flex-col gap-2.5 mt-1">
                    <span className="text-[10px] font-bold uppercase text-[#74777d]">
                      {t('trip.curatedDailyActivities')}
                    </span>
                    {day.activities.map((act, idx) => (
                      <div key={idx} className="flex items-start gap-2.5">
                        <span className="material-symbols-outlined text-[#00696d] text-[18px] mt-0.5 shrink-0">
                          {act.icon}
                        </span>
                        <div className="flex flex-col">
                          <span className="text-[13px] font-bold text-[#000308]">{act.title}</span>
                          <span className="text-[12px] text-[#44474c] leading-relaxed">
                            {act.description}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Link to Destination Details */}
                  <button
                    type="button"
                    onClick={() => {
                      const dayIdx = currentItinerary.days.findIndex((d) => d.dayNumber === day.dayNumber);
                      const prevStop =
                        dayIdx > 0
                          ? currentItinerary.days[dayIdx - 1]?.location
                          : currentItinerary.days[0]?.location;
                      onExploreDayDetails({
                        destinationName: day.location,
                        dayData: day,
                        dayIndex: dayIdx >= 0 ? dayIdx : day.dayNumber - 1,
                        previousStop: prevStop,
                        stopId,
                      });
                    }}
                    className="mt-2 w-full py-2.5 rounded-xl bg-[#00696d]/10 text-[#00696d] hover:bg-[#00696d] hover:text-white transition-all text-[12px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>{t('trip.viewDestDetails', { name: day.location })}</span>
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Useful Travel Tips Component */}
      {currentItinerary.usefulTravelTips && currentItinerary.usefulTravelTips.length > 0 && (
        <div className="bg-[#f5f3f0] rounded-2xl p-4 shadow-sm border border-[#e4e2df]/80 mb-6 flex flex-col gap-2.5">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#00696d] text-[20px]">lightbulb</span>
            <h3 className="text-[16px] font-bold text-[#000308]">{t('trip.essentialTips')}</h3>
          </div>
          <ul className="flex flex-col gap-2 mt-1">
            {currentItinerary.usefulTravelTips.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-2 text-[13px] text-[#44474c] leading-relaxed">
                <span className="material-symbols-outlined text-[16px] text-[#00696d] mt-0.5 shrink-0">check_circle</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Route Map Preview Component (Live Google Map Integration) */}
      <Suspense fallback={<div className="h-56 rounded-2xl bg-[#e8eceb] animate-pulse mb-6" />}>
        <TripMapOverview
          itinerary={currentItinerary}
          onViewRouteOnMap={onViewRouteOnMap}
          onShowToast={onShowToast}
        />
      </Suspense>

      {/* Floating Sticky Booking Bar */}
      <div className="sticky bottom-4 z-40 w-full mt-auto">
        <div className="p-3 rounded-2xl bg-white/95 backdrop-blur-xl shadow-[0_12px_32px_rgba(0,0,0,0.14)] border border-[#e4e2df]/60 flex items-center justify-between gap-3">
          <div className="flex flex-col pl-1 min-w-0">
            <div className="flex items-baseline gap-1">
              <span className="text-[22px] font-bold text-[#000308]">
                {formatCurrencyAmount(currentItinerary.totalBudget, currentItinerary.currency)}
              </span>
              <span className="text-[12px] text-[#44474c] font-medium">
                ({currentItinerary.currency || 'USD'})
              </span>
            </div>
            <span className="text-[11px] text-[#00696d] uppercase font-bold tracking-wider">
              {t('trip.readyToLock')}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onShowToast(t('trip.connectingDesk'), 'support_agent')}
              title={t('trip.conciergeSupport')}
              className="w-12 h-12 rounded-xl bg-[#efeeeb] text-[#1b1c1a] flex items-center justify-center hover:bg-[#eae8e5] transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px] text-[#00696d]">
                support_agent
              </span>
            </button>

            <button
              type="button"
              onClick={() => onShowToast(t('trip.securingArrangements'), 'verified')}
              className="h-12 px-5 rounded-xl bg-[#0e1e2e] text-white text-[14px] font-bold flex items-center gap-2 shadow-md active:scale-[0.98] transition-transform hover:bg-[#0e1e2e]/90 cursor-pointer"
            >
              <span>{t('trip.bookRoute')}</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

