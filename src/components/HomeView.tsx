import React, { useState } from 'react';
import { ASSETS, REGIONS, CURATED_TRIPS } from '../data/mockData';
import { useI18n } from '../i18n';

interface HomeViewProps {
  onStartPlanning: (initialVibe?: string) => void;
  onSelectRegion: (regionId: string, stopId?: number) => void;
  onSelectTrip: (tripId: string) => void;
  onExploreMap: () => void;
  onShowToast: (msg: string, icon?: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onStartPlanning,
  onSelectRegion,
  onSelectTrip,
  onExploreMap,
  onShowToast,
}) => {
  const { t } = useI18n();
  const [selectedVibe, setSelectedVibe] = useState<string | null>(null);
  const [quickDrawerOpen, setQuickDrawerOpen] = useState(false);
  const [quickDays, setQuickDays] = useState('5-7 Days');
  const [quickComfort, setQuickComfort] = useState('Curated Comfort');

  const vibes = [
    { id: 'horse', icon: '🐎', labelKey: 'home.vibes.horse' },
    { id: 'yurt', icon: '⛺', labelKey: 'home.vibes.yurt' },
    { id: '4x4', icon: '🚙', labelKey: 'home.vibes.4x4' },
    { id: 'eagle', icon: '🦅', labelKey: 'home.vibes.eagle' },
  ];

  const handleVibeClick = (vibeLabel: string) => {
    setSelectedVibe(vibeLabel === selectedVibe ? null : vibeLabel);
    onShowToast(t('toast.filterSet', { vibe: vibeLabel }), 'auto_awesome');
  };

  return (
    <div className="flex flex-col w-full space-y-6 pb-6">
      {/* Hero Section */}
      <section className="relative w-full rounded-[1.75rem] overflow-hidden shadow-xl group">
        <div className="relative w-full h-[430px] flex flex-col justify-end p-5 pb-6">
          <img
            alt="Ala-Kul turquoise alpine glacial lake"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            src={ASSETS.homeHeroAlaKul}
          />
          {/* Multi-tier Scrim */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0e1e2e] via-[#0e1e2e]/45 to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-[#000308]/30 via-transparent to-transparent"></div>

          {/* Top Status Indicators */}
          <div className="absolute top-4 left-5 right-5 flex items-center justify-between">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md shadow-sm border border-white/20">
              <span className="w-2 h-2 rounded-full bg-[#94f2f7] animate-pulse"></span>
              <span className="text-[11px] font-bold text-[#fbf9f6] tracking-wider uppercase">
                {t('app.brand')}
              </span>
            </div>
            <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/20">
              <span className="material-symbols-outlined text-[16px] text-[#ffdf98]">landscape</span>
              <span className="text-[12px] font-semibold text-[#fbf9f6]">{t('home.badge.activeCircuit')}</span>
            </div>
          </div>

          {/* Content Framing */}
          <div className="relative z-10 flex flex-col space-y-3 text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ffdf98]/20 backdrop-blur-md w-fit border border-[#ffdf98]/30">
              <span className="text-[#ffdf98] text-[13px] leading-none">⚡</span>
              <span className="text-[12px] font-semibold text-[#ffdf98] tracking-wide">
                {t('home.badge.free')}
              </span>
            </div>

            <h1 className="text-[30px] sm:text-[34px] text-white font-extrabold tracking-tight leading-[38px] drop-shadow-sm">
              {t('home.hero.title')}
            </h1>

            <p className="text-[14px] text-[#e4e2df] font-normal max-w-xs leading-relaxed opacity-95">
              {t('home.hero.subtitle')}
            </p>

            {/* CTA Launch Centerpiece */}
            <div className="pt-1 flex flex-col space-y-2">
              <button
                type="button"
                onClick={() => onStartPlanning(selectedVibe || undefined)}
                className="relative group flex items-center justify-center gap-2 w-full h-[52px] rounded-xl bg-gradient-to-r from-[#00696d] to-[#008f95] text-white text-[14px] font-bold shadow-lg hover:shadow-[#00696d]/40 active:scale-[0.98] transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  auto_awesome
                </span>
                <span className="tracking-tight">{t('home.hero.planButton')}</span>
                <span className="material-symbols-outlined text-[20px] transition-transform group-hover:translate-x-1">
                  arrow_forward
                </span>
              </button>

              <div className="flex items-center justify-center gap-3 pt-1 text-[#e4e2df]/80">
                <span className="text-[11px] font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-[#94f2f7]">check_circle</span>
                  {t('home.hero.feature1')}
                </span>
                <span className="w-1 h-1 rounded-full bg-[#e4e2df]/50"></span>
                <span className="text-[11px] font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-[#94f2f7]">cabin</span>
                  {t('home.hero.feature3')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Quick Vibe Prompt Pills */}
      <section className="flex flex-col space-y-2">
        <span className="text-[11px] font-bold uppercase text-[#00696d] tracking-widest px-1">
          {t('home.vibes.choose')}
        </span>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar -mx-5 px-5">
          {vibes.map((vibe) => {
            const label = t(vibe.labelKey);
            const isSelected = selectedVibe === label;
            return (
              <button
                key={vibe.id}
                type="button"
                onClick={() => handleVibeClick(label)}
                className={`whitespace-nowrap flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[12px] font-semibold active:scale-95 transition-all shadow-sm cursor-pointer ${
                  isSelected
                    ? 'bg-[#000308] text-white border border-[#000308]'
                    : 'bg-[#efeeeb] text-[#1b1c1a] hover:bg-[#eae8e5]'
                }`}
              >
                <span>{vibe.icon}</span>
                <span>{label}</span>
                {isSelected && (
                  <span className="material-symbols-outlined text-[14px] text-[#94f2f7]">check</span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Explore Kyrgyzstan Carousel */}
      <section className="flex flex-col space-y-3">
        <div className="flex items-end justify-between px-1">
          <div>
            <h2 className="text-[22px] font-bold text-[#000308] tracking-tight">{t('home.explore.title')}</h2>
            <p className="text-[13px] text-[#44474c] mt-0.5">{t('home.explore.subtitle')}</p>
          </div>
          <button
            type="button"
            onClick={onExploreMap}
            className="text-[12px] font-semibold text-[#00696d] hover:underline flex items-center gap-0.5 pb-1 cursor-pointer"
          >
            <span>{t('home.explore.viewAll')}</span>
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          </button>
        </div>

        {/* Carousel Container */}
        <div className="flex gap-4 overflow-x-auto pb-2 -mx-5 px-5 no-scrollbar snap-x snap-mandatory">
          {REGIONS.map((region) => (
            <div
              key={region.id}
              onClick={() => onSelectRegion(region.id, region.stopId)}
              className="snap-start shrink-0 w-[240px] rounded-2xl bg-white shadow-md overflow-hidden flex flex-col group cursor-pointer hover:shadow-lg transition-all border border-[#e4e2df]/60"
            >
              <div className="relative h-36 w-full overflow-hidden">
                <img
                  alt={region.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  src={region.image}
                />
                <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-sm flex items-center gap-1 shadow-sm">
                  <span className="material-symbols-outlined text-[13px] text-[#a67f00]" style={{ fontVariationSettings: "'FILL' 1" }}>
                    star
                  </span>
                  <span className="text-[12px] font-bold text-[#000308]">{region.rating}</span>
                </div>
                <div className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#0e1e2e]/80 backdrop-blur-sm">
                  <span className="text-[11px] font-bold text-[#fbf9f6]">{region.altitude}</span>
                </div>
              </div>

              <div className="p-3 flex flex-col flex-1 justify-between">
                <div>
                  <h3 className="text-[18px] font-bold text-[#000308] flex items-center justify-between">
                    <span>{region.name}</span>
                    {region.id === 'jeti-oguz' && (
                      <span className="text-[10px] bg-[#94f2f7] text-[#004f52] px-2 py-0.5 rounded-full font-bold">
                        {t('details.featured')}
                      </span>
                    )}
                  </h3>
                  <p className="text-[13px] text-[#44474c] mt-1 line-clamp-2 leading-snug">
                    {region.description}
                  </p>
                </div>

                <div className="pt-2 flex items-center justify-between text-[#00696d]">
                  <span className="text-[11px] font-bold uppercase tracking-wider">{region.tag}</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Trips Curated by AI */}
      <section className="flex flex-col space-y-3">
        <div className="flex items-center justify-between px-1">
          <div>
            <h2 className="text-[22px] font-bold text-[#000308] tracking-tight">{t('home.curated.popular')}</h2>
            <p className="text-[13px] text-[#44474c] mt-0.5">
              {t('home.curated.balanced')}
            </p>
          </div>
        </div>

        <div className="flex flex-col space-y-4">
          {CURATED_TRIPS.map((trip) => {
            const isFeatured = trip.id === '5-days-classic';
            return (
              <div
                key={trip.id}
                onClick={() => onSelectTrip(trip.id)}
                className={`relative w-full rounded-2xl bg-white p-4 shadow-md flex flex-col space-y-2.5 transition-all cursor-pointer ${
                  isFeatured
                    ? 'border-2 border-[#00696d]/40 shadow-lg'
                    : 'border border-[#e4e2df]/60 hover:shadow-lg'
                }`}
              >
                {trip.badge && (
                  <div className="absolute -top-3 left-4 px-3 py-0.5 rounded-full bg-[#00696d] text-white text-[11px] font-bold uppercase tracking-wider shadow-sm flex items-center gap-1">
                    <span className="material-symbols-outlined text-[12px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                      verified
                    </span>
                    {trip.badge}
                  </div>
                )}

                <div className={`flex items-start justify-between ${trip.badge ? 'pt-1' : ''}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[12px] font-semibold ${
                        isFeatured
                          ? 'bg-[#94f2f7] text-[#004f52]'
                          : 'bg-[#efeeeb] text-[#44474c]'
                      }`}
                    >
                      {trip.category}
                    </span>
                    <span className="text-[12px] font-bold text-[#00696d]">{t('home.curated.days', { count: trip.days })}</span>
                  </div>

                  <div className="flex items-center gap-1 text-[#a67f00] text-[12px]">
                    <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                      star
                    </span>
                    <span className="font-bold text-[#000308]">{trip.rating.toFixed(1)}</span>
                    <span className="text-[#74777d]">({trip.reviewsCount})</span>
                  </div>
                </div>

                <div className="flex flex-col">
                  <h3 className="text-[18px] font-bold text-[#000308] tracking-tight">{trip.title}</h3>
                  <p className="text-[13px] text-[#44474c] mt-1 leading-snug">{trip.routeSummary}</p>
                </div>

                {isFeatured ? (
                  <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-[#f5f3f0] text-[#000308]">
                    <div className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[16px] text-[#00696d]">trending_up</span>
                      <span className="text-[11px] uppercase font-bold text-[#74777d]">{t('home.curated.maxAlt')}</span>
                      <span className="text-[12px] font-bold">{trip.maxAlt}</span>
                    </div>
                    <div className="h-3 w-px bg-[#c4c6cc]/40"></div>
                    <div className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[16px] text-[#00696d]">bed</span>
                      <span className="text-[11px] uppercase font-bold text-[#74777d]">{t('home.curated.stay')}</span>
                      <span className="text-[12px] font-bold">{trip.stayType}</span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 py-1 text-[#44474c] text-[13px]">
                    <span className="material-symbols-outlined text-[16px] text-[#00696d]">explore</span>
                    <span className="truncate">{trip.highlights}</span>
                  </div>
                )}

                <div className="flex items-center justify-between pt-1">
                  <div>
                    <span className="text-[11px] font-bold uppercase text-[#74777d]">{t('home.curated.from')}</span>
                    <div className="text-[18px] font-extrabold text-[#000308]">
                      ${trip.pricePerPerson}{' '}
                      <span className="text-[13px] text-[#74777d] font-normal">{t('details.sticky.perPerson')}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectTrip(trip.id);
                    }}
                    className={`px-4 py-2 rounded-xl text-[12px] font-bold flex items-center gap-1 transition-all shadow-sm cursor-pointer ${
                      isFeatured
                        ? 'bg-[#000308] text-white hover:bg-[#000308]/90'
                        : 'bg-[#eae8e5] text-[#000308] hover:bg-[#000308] hover:text-white'
                    }`}
                  >
                    <span>{t('home.curated.viewPlan')}</span>
                    <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Local Expedition Guarantee */}
      <section className="rounded-2xl bg-[#efeeeb] p-4 flex flex-col space-y-3">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#00696d] text-[22px]">shield_with_heart</span>
          <h3 className="text-[18px] font-bold text-[#000308]">{t('home.safety.title')}</h3>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          <div className="flex items-start gap-3 p-3 rounded-xl bg-white shadow-sm">
            <div className="w-10 h-10 rounded-full bg-[#94f2f7] flex items-center justify-center shrink-0 text-[#00696d]">
              <span className="material-symbols-outlined text-[20px]">person_check</span>
            </div>
            <div className="flex flex-col min-w-0">
              <h4 className="text-[14px] font-bold text-[#000308]">{t('home.safety.drivers')}</h4>
              <p className="text-[13px] text-[#44474c] mt-0.5 leading-snug">
                {t('home.safety.driversDesc')}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-xl bg-white shadow-sm">
            <div className="w-10 h-10 rounded-full bg-[#94f2f7] flex items-center justify-center shrink-0 text-[#00696d]">
              <span className="material-symbols-outlined text-[20px]">terrain</span>
            </div>
            <div className="flex flex-col min-w-0">
              <h4 className="text-[14px] font-bold text-[#000308]">{t('home.safety.altitude')}</h4>
              <p className="text-[13px] text-[#44474c] mt-0.5 leading-snug">
                {t('home.safety.altitudeDesc')}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-xl bg-white shadow-sm">
            <div className="w-10 h-10 rounded-full bg-[#94f2f7] flex items-center justify-center shrink-0 text-[#00696d]">
              <span className="material-symbols-outlined text-[20px]">event_available</span>
            </div>
            <div className="flex flex-col min-w-0">
              <h4 className="text-[14px] font-bold text-[#000308]">{t('home.safety.seasonal')}</h4>
              <p className="text-[13px] text-[#44474c] mt-0.5 leading-snug">
                {t('home.safety.seasonalDesc')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick AI Drawer Modal (Alternative trigger) */}
      {quickDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-[#000308]/60 backdrop-blur-sm flex flex-col justify-end">
          <div className="bg-white rounded-t-3xl p-5 pb-8 flex flex-col space-y-4 max-w-lg mx-auto w-full shadow-2xl">
            <div className="w-12 h-1 bg-[#c4c6cc]/60 rounded-full mx-auto"></div>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#94f2f7] flex items-center justify-center text-[#00696d]">
                  <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                </div>
                <div>
                  <h3 className="text-[18px] font-bold text-[#000308]">{t('home.quick.title')}</h3>
                  <span className="text-[13px] text-[#44474c]">{t('home.quick.subtitle')}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setQuickDrawerOpen(false)}
                className="w-8 h-8 rounded-full bg-[#efeeeb] flex items-center justify-center text-[#44474c] cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="flex flex-col space-y-1">
              <label className="text-[11px] font-bold uppercase text-[#00696d]">{t('home.quick.daysLabel')}</label>
              <div className="grid grid-cols-3 gap-2">
                {['3-4 Days', '5-7 Days', '8-12 Days'].map((len) => (
                  <button
                    key={len}
                    type="button"
                    onClick={() => setQuickDays(len)}
                    className={`py-2.5 rounded-xl text-[12px] font-semibold transition-all cursor-pointer ${
                      quickDays === len
                        ? 'bg-[#000308] text-white'
                        : 'bg-[#efeeeb] text-[#1b1c1a]'
                    }`}
                  >
                    {len}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col space-y-1">
              <label className="text-[11px] font-bold uppercase text-[#00696d]">{t('home.quick.styleLabel')}</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setQuickComfort('Nomadic Immersion')}
                  className={`p-3 rounded-xl text-left flex flex-col transition-all cursor-pointer ${
                    quickComfort === 'Nomadic Immersion'
                      ? 'bg-[#000308] text-white'
                      : 'bg-[#efeeeb] text-[#1b1c1a]'
                  }`}
                >
                  <span className="text-[12px] font-bold">{t('style.nomadic')}</span>
                  <span className="text-[13px] opacity-80 mt-0.5">{t('style.nomadic.desc')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setQuickComfort('Curated Comfort')}
                  className={`p-3 rounded-xl text-left flex flex-col transition-all cursor-pointer ${
                    quickComfort === 'Curated Comfort'
                      ? 'bg-[#000308] text-white'
                      : 'bg-[#efeeeb] text-[#1b1c1a]'
                  }`}
                >
                  <span className="text-[12px] font-bold">{t('style.comfort')}</span>
                  <span className="text-[13px] opacity-80 mt-0.5">{t('style.comfort.desc')}</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setQuickDrawerOpen(false);
                onStartPlanning(quickComfort);
              }}
              className="w-full h-[52px] rounded-xl bg-[#00696d] text-white text-[14px] font-bold flex items-center justify-center gap-2 shadow-lg cursor-pointer hover:bg-[#00696d]/90"
            >
              <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
              <span>{t('home.quick.generate')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
