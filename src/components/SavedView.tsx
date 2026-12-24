import React, { useState } from 'react';
import { ASSETS } from '../data/mockData';
import { GeneratedItinerary } from '../types';
import { useI18n } from '../i18n';

interface SavedViewProps {
  savedItinerary?: GeneratedItinerary | null;
  onOpenTrip: () => void;
  onOpenPlaceDetails: (destinationId?: number) => void;
  onShowToast: (msg: string, icon?: string) => void;
}

export const SavedView: React.FC<SavedViewProps> = ({
  savedItinerary,
  onOpenTrip,
  onOpenPlaceDetails,
  onShowToast,
}) => {
  const { t } = useI18n();
  const [filter, setFilter] = useState<'all' | 'trips' | 'places'>('all');

  return (
    <div className="flex flex-col w-full space-y-4 pb-28">
      {/* Top Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        {(['all', 'trips', 'places'] as const).map((tab) => {
          const tabLabel =
            tab === 'all'
              ? t('saved.all')
              : tab === 'trips'
              ? t('saved.trips')
              : t('saved.places');
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-4 py-1.5 rounded-full text-[12px] font-bold capitalize transition-all cursor-pointer ${
                filter === tab
                  ? 'bg-[#000308] text-white shadow-sm'
                  : 'bg-white text-[#44474c] border border-[#e4e2df]/60 hover:text-[#000308]'
              }`}
            >
              {tabLabel}
            </button>
          );
        })}
      </div>

      {/* Saved Itinerary Card */}
      {(filter === 'all' || filter === 'trips') && (
        <div className="flex flex-col space-y-2">
          <span className="text-[11px] font-bold uppercase text-[#00696d] tracking-wider">
            {t('saved.expeditions')}
          </span>

          <div
            onClick={onOpenTrip}
            className="bg-white rounded-2xl overflow-hidden shadow-md border border-[#00696d]/30 cursor-pointer hover:shadow-lg transition-all"
          >
            <div className="relative h-36 w-full">
              <img
                alt="Kyrgyzstan Adventure"
                className="w-full h-full object-cover"
                src={ASSETS.heroTrip}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0e1e2e]/90 to-transparent"></div>
              <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#94f2f7] text-[#004f52] text-[10px] font-bold uppercase">
                {t('saved.active')}
              </div>
              <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-sm text-[11px] font-bold text-[#000308] flex items-center gap-1">
                <span className="material-symbols-outlined text-[13px] text-[#00696d]">bookmark</span>
                <span>{t('saved.savedRoute')}</span>
              </div>

              <div className="absolute bottom-2.5 left-3 right-3 text-white">
                <h3 className="text-[17px] font-bold">
                  {savedItinerary ? savedItinerary.title : 'Your 5–Day Kyrgyzstan Adventure'}
                </h3>
                <p className="text-[12px] text-[#e4e2df] opacity-90 truncate">
                  {savedItinerary
                    ? savedItinerary.routeSummary
                    : 'Bishkek → Ala-Archa → Issyk-Kul → Karakol'}
                </p>
              </div>
            </div>

            <div className="p-3.5 flex items-center justify-between text-[13px]">
              <div className="flex items-center gap-3 text-[#44474c]">
                <span className="font-semibold text-[#000308]">
                  {savedItinerary ? `${savedItinerary.durationDays} Days` : '5 Days'}
                </span>
                <span>•</span>
                <span>540 km</span>
                <span>•</span>
                <span className="text-[#00696d] font-bold">
                  ${savedItinerary ? savedItinerary.totalBudget : 420} total
                </span>
              </div>

              <span className="material-symbols-outlined text-[#00696d]">arrow_forward</span>
            </div>
          </div>
        </div>
      )}

      {/* Saved Places */}
      {(filter === 'all' || filter === 'places') && (
        <div className="flex flex-col space-y-2 pt-2">
          <span className="text-[11px] font-bold uppercase text-[#00696d] tracking-wider">
            {t('saved.bookmarkedLocations')}
          </span>

          {/* Place 1: Jeti-Oguz */}
          <div
            onClick={() => onOpenPlaceDetails(5)}
            className="flex items-center gap-3 p-3 rounded-2xl bg-white shadow-sm border border-[#e4e2df]/60 hover:bg-[#f5f3f0] transition-colors cursor-pointer"
          >
            <img
              alt="Jeti-Oguz Seven Bulls"
              className="w-18 h-18 rounded-xl object-cover shrink-0"
              src={ASSETS.passHero}
            />
            <div className="flex flex-col min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <h4 className="text-[15px] font-bold text-[#000308] truncate">Jeti-Oguz Gorge</h4>
                <span className="text-[11px] font-bold text-[#00696d]">2,250m</span>
              </div>
              <p className="text-[12px] text-[#44474c] line-clamp-1 mt-0.5">
                Seven Bulls crimson cliffs, Valley of Flowers & kumis tasting.
              </p>
              <div className="flex items-center gap-2 mt-1.5 text-[11px] text-[#74777d]">
                <span className="px-2 py-0.5 rounded bg-[#94f2f7] text-[#007074] font-bold">
                  Top Natural Wonder
                </span>
                <span>•</span>
                <span>Issyk-Kul Province</span>
              </div>
            </div>
          </div>

          {/* Place 2: Ala-Archa */}
          <div
            onClick={() => onOpenPlaceDetails(2)}
            className="flex items-center gap-3 p-3 rounded-2xl bg-white shadow-sm border border-[#e4e2df]/60 hover:bg-[#f5f3f0] transition-colors cursor-pointer"
          >
            <img
              alt="Ala-Archa Gorge"
              className="w-18 h-18 rounded-xl object-cover shrink-0"
              src={ASSETS.day2AlaArcha}
            />
            <div className="flex flex-col min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <h4 className="text-[15px] font-bold text-[#000308] truncate">
                  Ala-Archa Glacier Viewpoint
                </h4>
                <span className="text-[11px] font-bold text-[#00696d]">2,100m</span>
              </div>
              <p className="text-[12px] text-[#44474c] line-clamp-1 mt-0.5">
                Ak-Sai waterfall trail, alpine river valleys and granite summits.
              </p>
              <div className="flex items-center gap-2 mt-1.5 text-[11px] text-[#74777d]">
                <span className="px-2 py-0.5 rounded bg-[#efeeeb] text-[#1b1c1a] font-medium">
                  National Park
                </span>
                <span>•</span>
                <span>Chuy Region</span>
              </div>
            </div>
          </div>

          {/* Place 3: Issyk-Kul */}
          <div
            onClick={() => onOpenPlaceDetails(3)}
            className="flex items-center gap-3 p-3 rounded-2xl bg-white shadow-sm border border-[#e4e2df]/60 hover:bg-[#f5f3f0] transition-colors cursor-pointer"
          >
            <img
              alt="Issyk-Kul South Shore"
              className="w-18 h-18 rounded-xl object-cover shrink-0"
              src={ASSETS.day3IssykKul}
            />
            <div className="flex flex-col min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <h4 className="text-[15px] font-bold text-[#000308] truncate">
                  Issyk-Kul South Shore & Skazka
                </h4>
                <span className="text-[11px] font-bold text-[#00696d]">1,607m</span>
              </div>
              <p className="text-[12px] text-[#44474c] line-clamp-1 mt-0.5">
                Fairytale canyon spires, alpine lake swims & eagle hunting heritage.
              </p>
              <div className="flex items-center gap-2 mt-1.5 text-[11px] text-[#74777d]">
                <span className="px-2 py-0.5 rounded bg-[#efeeeb] text-[#1b1c1a] font-medium">
                  Alpine Lake
                </span>
                <span>•</span>
                <span>Bokonbaevo</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Trip Planning Notes */}
      <div className="p-4 rounded-2xl bg-[#efeeeb] flex items-center justify-between border border-[#e4e2df]/60">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-[#00696d] shadow-xs">
            <span className="material-symbols-outlined text-[22px]">route</span>
          </div>
          <div>
            <h4 className="text-[13px] font-bold text-[#000308]">{t('saved.notesTitle')}</h4>
            <p className="text-[11px] text-[#44474c]">{t('saved.notesSub')}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onShowToast(t('saved.exportToast'), 'description')}
          className="px-3 py-1.5 rounded-lg bg-white text-[#00696d] text-[11px] font-bold border border-[#00696d]/20 cursor-pointer hover:bg-[#00696d]/10"
        >
          {t('saved.export')}
        </button>
      </div>
    </div>
  );
};
