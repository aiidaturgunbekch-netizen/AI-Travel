import React, { useMemo } from 'react';
import { useI18n } from '../i18n';
import { PLACES, PLACE_BY_ID, REGION_NAMES } from '../data/places';
import type { PlannerFormState } from '../types';

interface HomeViewProps {
  onStartPlanning: (seed?: Partial<PlannerFormState>) => void;
  onOpenPlace: (placeId: string) => void;
  onOpenPreset: (params: Partial<PlannerFormState>) => void;
  onExploreMap: () => void;
  hasCurrentTrip: boolean;
  onOpenCurrentTrip: () => void;
}

const HERO = `${import.meta.env.BASE_URL}img/homeHeroAlaKul.webp`;

const FEATURED = ['song-kul', 'jeti-oguz', 'karakol', 'ala-archa', 'tash-rabat', 'arslanbob', 'osh', 'bokonbaevo'];

/** Ready-made trips: each is just a planner input, so it is built (and costed) by the same engine. */
const PRESETS: { id: string; icon: string; params: Partial<PlannerFormState> }[] = [
  { id: 'weekend', icon: 'weekend', params: { daysCount: 3, interests: ['Mountains', 'Hiking'], travelStyle: 'Comfort' } },
  { id: 'classic', icon: 'landscape', params: { daysCount: 7, interests: ['Mountains', 'Lakes', 'Nomadic Culture'], travelStyle: 'Comfort' } },
  {
    id: 'nomad',
    icon: 'cottage',
    params: { daysCount: 6, interests: ['Nomadic Culture', 'Lakes'], travelStyle: 'Nomadic Immersion', budgetTier: 'Budget Nomad', preferredTransportation: 'Shared Marshrutka' },
  },
  { id: 'silk', icon: 'mosque', params: { daysCount: 10, interests: ['Silk Road History', 'Local Food', 'Photography'], travelStyle: 'Comfort' } },
  { id: 'south', icon: 'park', params: { daysCount: 5, startingLocation: 'Osh', interests: ['Hiking', 'Local Food', 'Lakes'], travelStyle: 'Comfort' } },
];

const VIBES: { id: string; icon: string; labelKey: string; seed: Partial<PlannerFormState> }[] = [
  { id: 'horse', icon: '🐎', labelKey: 'home.vibes.horse', seed: { interests: ['Adventure', 'Nomadic Culture'], travelStyle: 'High Adventure' } },
  { id: 'yurt', icon: '⛺', labelKey: 'home.vibes.yurt', seed: { interests: ['Nomadic Culture', 'Lakes'], travelStyle: 'Nomadic Immersion' } },
  { id: '4x4', icon: '🚙', labelKey: 'home.vibes.4x4', seed: { interests: ['Adventure', 'Mountains'], travelStyle: 'High Adventure', preferredTransportation: 'Car (4x4 Rental)' } },
  { id: 'eagle', icon: '🦅', labelKey: 'home.vibes.eagle', seed: { interests: ['Nomadic Culture', 'Photography'], mustInclude: ['bokonbaevo'] } },
  { id: 'food', icon: '🥘', labelKey: 'home.vibes.food', seed: { interests: ['Local Food', 'Silk Road History'] } },
];

export const HomeView: React.FC<HomeViewProps> = ({ onStartPlanning, onOpenPlace, onOpenPreset, onExploreMap, hasCurrentTrip, onOpenCurrentTrip }) => {
  const { t, language } = useI18n();
  const featured = useMemo(() => FEATURED.map((id) => PLACE_BY_ID[id]).filter(Boolean), []);

  return (
    <div className="flex flex-col w-full gap-8 pb-6">
      {/* Hero */}
      <section className="relative w-full rounded-[1.75rem] overflow-hidden shadow-xl">
        <div className="relative w-full min-h-[400px] md:min-h-[440px] flex flex-col justify-end p-5 md:p-8 pb-6">
          <img alt="" className="absolute inset-0 w-full h-full object-cover" src={HERO} fetchPriority="high" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0e1e2e] via-[#0e1e2e]/50 to-[#0e1e2e]/10" />
          <div className="relative z-10 flex flex-col gap-3 max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ffdf98]/25 backdrop-blur-md w-fit border border-[#ffdf98]/30 text-[12px] font-semibold text-[#ffdf98]">
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">wifi_off</span>
              {t('home.badge.offline')}
            </span>
            <h2 className="text-[30px] md:text-[38px] text-white font-extrabold tracking-tight leading-[1.15]">{t('home.hero.title')}</h2>
            <p className="text-[14px] md:text-[15px] text-[#e4e2df] leading-relaxed">{t('home.hero.subtitleNew', { count: PLACES.length })}</p>
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <button type="button" onClick={() => onStartPlanning()} className="btn-primary sm:!w-auto sm:px-6 !h-[52px]">
                <span className="material-symbols-outlined fill text-[20px]" aria-hidden="true">auto_awesome</span>
                {t('home.hero.planButton')}
              </button>
              {hasCurrentTrip && (
                <button type="button" onClick={onOpenCurrentTrip} className="h-[52px] px-5 rounded-xl bg-white/15 backdrop-blur-md text-white text-[14px] font-bold border border-white/25 hover:bg-white/25">
                  {t('home.hero.continue')}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Vibes */}
      <section aria-labelledby="vibes-h" className="flex flex-col gap-2">
        <h2 id="vibes-h" className="text-[11px] font-bold uppercase text-[#00696d] tracking-widest px-1">
          {t('home.vibes.choose')}
        </h2>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar -mx-5 px-5 md:mx-0 md:px-0 md:flex-wrap">
          {VIBES.map((v) => (
            <button key={v.id} type="button" onClick={() => onStartPlanning(v.seed)} className="chip whitespace-nowrap">
              <span aria-hidden="true">{v.icon}</span>
              {t(v.labelKey)}
            </button>
          ))}
        </div>
      </section>

      {/* Places */}
      <section aria-labelledby="places-h" className="flex flex-col gap-3">
        <div className="flex items-end justify-between px-1 gap-3">
          <div>
            <h2 id="places-h" className="text-[22px] font-bold text-[#000308] tracking-tight">
              {t('home.explore.title')}
            </h2>
            <p className="text-[13px] text-[#44474c] mt-0.5">{t('home.explore.subtitleNew', { count: PLACES.length })}</p>
          </div>
          <button type="button" onClick={onExploreMap} className="text-[13px] font-semibold text-[#00696d] hover:underline flex items-center gap-0.5 pb-1 shrink-0">
            {t('home.explore.viewAll')}
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">chevron_right</span>
          </button>
        </div>
        <ul className="flex gap-4 overflow-x-auto pb-2 -mx-5 px-5 no-scrollbar snap-x snap-mandatory md:mx-0 md:px-0 md:grid md:grid-cols-2 md:overflow-visible">
          {featured.map((p) => (
            <li key={p.id} className="snap-start shrink-0 w-[240px] md:w-auto">
              <button
                type="button"
                onClick={() => onOpenPlace(p.id)}
                className="w-full text-left rounded-2xl bg-white shadow-md overflow-hidden flex flex-col hover:shadow-lg transition-shadow border border-[#e4e2df]/60 h-full"
              >
                <span className="relative h-36 w-full overflow-hidden block">
                  <img alt="" className="w-full h-full object-cover" src={p.image} loading="lazy" />
                  <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#0e1e2e]/80 text-[11px] font-bold text-[#fbf9f6]">
                    {p.altitude.toLocaleString(language)} {t('common.m')}
                  </span>
                  {p.needs4x4 && (
                    <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-[#fff]/90 text-[11px] font-bold text-[#0e1e2e]">4×4</span>
                  )}
                </span>
                <span className="p-3 flex flex-col flex-1 gap-1">
                  <span className="text-[17px] font-bold text-[#000308]">{p.name[language]}</span>
                  <span className="text-[12px] font-semibold text-[#00696d]">{REGION_NAMES[p.region][language]}</span>
                  <span className="text-[13px] text-[#44474c] line-clamp-2 leading-snug">{p.tagline[language]}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* Presets */}
      <section aria-labelledby="presets-h" className="flex flex-col gap-3">
        <div className="px-1">
          <h2 id="presets-h" className="text-[22px] font-bold text-[#000308] tracking-tight">
            {t('home.presets.title')}
          </h2>
          <p className="text-[13px] text-[#44474c] mt-0.5">{t('home.presets.subtitle')}</p>
        </div>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {PRESETS.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => onOpenPreset(p.params)}
                className="w-full text-left rounded-2xl bg-white p-4 shadow-sm border border-[#e4e2df]/60 hover:border-[#00696d]/40 hover:shadow-md transition-all flex gap-3 items-start h-full"
              >
                <span className="w-11 h-11 rounded-xl bg-[#94f2f7]/50 text-[#00696d] flex items-center justify-center shrink-0" aria-hidden="true">
                  <span className="material-symbols-outlined">{p.icon}</span>
                </span>
                <span className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-[12px] font-bold text-[#00696d]">
                    {t('home.curated.days', { count: p.params.daysCount ?? 5 })} · {t(p.params.startingLocation === 'Osh' ? 'origin.osh' : 'origin.bishkek')}
                  </span>
                  <span className="text-[16px] font-bold text-[#000308]">{t(`home.presets.${p.id}.title`)}</span>
                  <span className="text-[13px] text-[#44474c] leading-snug">{t(`home.presets.${p.id}.desc`)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* How it works / honest notes */}
      <section aria-labelledby="how-h" className="rounded-2xl bg-[#efeeeb] p-4 md:p-5 flex flex-col gap-3">
        <h2 id="how-h" className="text-[18px] font-bold text-[#000308] flex items-center gap-2">
          <span className="material-symbols-outlined text-[#00696d] text-[22px]" aria-hidden="true">info</span>
          {t('home.how.title')}
        </h2>
        <ul className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {[
            { icon: 'route', k: 'route' },
            { icon: 'terrain', k: 'altitude' },
            { icon: 'savings', k: 'budget' },
          ].map((it) => (
            <li key={it.k} className="flex items-start gap-3 p-3 rounded-xl bg-white">
              <span className="w-10 h-10 rounded-full bg-[#94f2f7] flex items-center justify-center shrink-0 text-[#00696d]" aria-hidden="true">
                <span className="material-symbols-outlined text-[20px]">{it.icon}</span>
              </span>
              <span className="flex flex-col min-w-0">
                <span className="text-[14px] font-bold text-[#000308]">{t(`home.how.${it.k}`)}</span>
                <span className="text-[13px] text-[#44474c] mt-0.5 leading-snug">{t(`home.how.${it.k}Desc`)}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};
