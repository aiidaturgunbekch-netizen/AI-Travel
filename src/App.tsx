/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState, Suspense, lazy } from 'react';
import type { DayItinerary, GeneratedItinerary, PlannerFormState, SubViewType, TabType } from './types';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { SideRail } from './components/SideRail';
import { HomeView } from './components/HomeView';
import { PlannerView } from './components/PlannerView';
import { TripView } from './components/TripView';
import { PassDetailsView } from './components/PassDetailsView';
import { SavedView } from './components/SavedView';
import { ProfileView } from './components/ProfileView';
import { Toast } from './components/Toast';
import { AISynthesisModal } from './components/AISynthesisModal';
import { planTrip, defaultTravelMonth, PLANNER_VERSION } from './engine/planner';
import { transformGeminiItinerary } from './engine/ai';
import { PLACE_BY_ID } from './data/places';
import { copyTripShareText, copyDestinationShareText } from './utils/shareUtils';
import { useI18n } from './i18n';
import { apiPost, IS_STATIC_BUILD } from './utils/api';
import { KEYS, usePersistentState } from './store/persist';
import { useTheme, type ThemeMode } from './store/theme';
import { useOnline } from './store/online';
import { useAiAvailable } from './store/ai';

const ExploreMapView = lazy(() => import('./components/ExploreMapView').then((m) => ({ default: m.ExploreMapView })));

export const DEFAULT_PARAMS: PlannerFormState = {
  duration: '4-7',
  daysCount: 5,
  startingLocation: 'Bishkek',
  budgetTier: 'Comfort Alpine',
  interests: ['Mountains', 'Lakes', 'Nomadic Culture'],
  travelCompanions: 'Couple (2 Travelers)',
  companionsCount: 2,
  preferredTransportation: 'Car (4x4 Rental)',
  travelStyle: 'Comfort',
  currency: 'USD',
};

export interface DetailTarget {
  placeId?: string;
  destinationName?: string;
  dayData?: DayItinerary;
  previousStop?: string;
}

const MAX_SAVED = 30;

export default function App() {
  const { language, t } = useI18n();
  const online = useOnline();
  const aiReady = useAiAvailable();
  const [themeMode, setThemeMode] = useTheme();

  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [subView, setSubView] = useState<SubViewType>('home');
  const [previousSubView, setPreviousSubView] = useState<SubViewType>('home');
  const [plannerSeed, setPlannerSeed] = useState<PlannerFormState | null>(null);
  const [detail, setDetail] = useState<DetailTarget>({ placeId: 'song-kul' });

  // ---- persisted data
  const [trips, setTrips] = usePersistentState<GeneratedItinerary[]>(KEYS.trips, []);
  const [bookmarks, setBookmarks] = usePersistentState<string[]>(KEYS.bookmarks, []);
  const [current, setCurrent] = usePersistentState<GeneratedItinerary>(KEYS.currentTripId, () =>
    planTrip({ ...DEFAULT_PARAMS, travelMonth: defaultTravelMonth() }, language)
  );

  // Offline trips are rebuilt in the new language (same input → same route).
  useEffect(() => {
    if (current.source === 'offline' && current.params && (current.language !== language || current.engine !== PLANNER_VERSION)) {
      const replanned = planTrip(current.params, language);
      setCurrent(replanned);
      setTrips((list) => list.map((tr) => (tr.id === current.id ? replanned : tr)));
    }
  }, [language, current, setCurrent, setTrips]);

  const isTripSaved = trips.some((tr) => tr.id === current.id);

  // ---- toast
  const [toast, setToast] = useState({ message: '', icon: 'check_circle', visible: false });
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showToast = useCallback((message: string, icon = 'check_circle') => {
    setToast({ message, icon, visible: true });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast((s) => ({ ...s, visible: false })), 2800);
  }, []);

  // ---- navigation
  const go = useCallback((view: SubViewType, tab?: TabType) => {
    setSubView(view);
    if (tab) setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  const handleTabChange = (tab: TabType) => go(tab, tab);

  const openDetails = (target: DetailTarget, from: SubViewType) => {
    setDetail(target);
    setPreviousSubView(from);
    go('details');
  };

  const showTrip = (trip: GeneratedItinerary) => {
    const fresh =
      trip.source === 'offline' && trip.params && (trip.language !== language || trip.engine !== PLANNER_VERSION) ? planTrip(trip.params, language) : trip;
    setCurrent(fresh);
    go('my-trip', 'my-trip');
  };

  // ---- generation
  const [generating, setGenerating] = useState<{ progress: number; status: string; offline: boolean } | null>(null);
  const [generationError, setGenerationError] = useState<{ message: string; params: PlannerFormState } | null>(null);

  const finishWith = (trip: GeneratedItinerary, toastKey: string) => {
    setGenerating((g) => (g ? { ...g, progress: 100 } : g));
    setTimeout(() => {
      setGenerating(null);
      setCurrent(trip);
      go('my-trip', 'my-trip');
      showToast(t(toastKey, { days: trip.durationDays }), 'auto_awesome');
    }, 350);
  };

  const handleGenerate = async (params: PlannerFormState, opts: { forceOffline?: boolean } = {}) => {
    setGenerationError(null);
    const offline = IS_STATIC_BUILD || !online || !aiReady || !!opts.forceOffline;
    setGenerating({ progress: 20, status: t(offline ? 'modal.offline.status' : 'modal.status.contacting', { location: params.startingLocation }), offline });

    if (offline) {
      const trip = planTrip(params, language);
      setTimeout(() => finishWith(trip, 'toast.offlineGenerated'), 450);
      return;
    }

    const timer = setTimeout(() => setGenerating((g) => (g ? { ...g, progress: 60, status: t('modal.status.synthesizing') } : g)), 900);
    try {
      const data = await apiPost<any>('/api/itinerary/generate', { ...params, currency: params.currency || 'USD', language });
      clearTimeout(timer);
      if (data === null) {
        // Server not reachable (static hosting, network): build the route on the device.
        finishWith(planTrip(params, language), 'toast.offlineGenerated');
        return;
      }
      if (!data.success) {
        const code = String(data.code || '');
        throw new Error(code === 'NO_API_KEY' ? t('error.noKey') : code === 'RATE_LIMITED' ? t('error.rateLimited') : t('error.busy'));
      }
      finishWith(transformGeminiItinerary(data.itinerary, params, language), 'toast.generatedSuccess');
    } catch (err: any) {
      clearTimeout(timer);
      setGenerating(null);
      setGenerationError({ message: err?.message || t('error.general'), params });
    }
  };

  // ---- saving
  const toggleSaveCurrent = () => {
    if (isTripSaved) {
      setTrips((list) => list.filter((tr) => tr.id !== current.id));
      showToast(t('toast.removed'), 'bookmark_border');
    } else {
      setTrips((list) => [{ ...current, createdAt: Date.now() }, ...list.filter((tr) => tr.id !== current.id)].slice(0, MAX_SAVED));
      showToast(t('toast.saved'), 'bookmark');
    }
  };

  const toggleBookmark = (placeId: string) => {
    const name = PLACE_BY_ID[placeId]?.name[language] ?? placeId;
    setBookmarks((list) => {
      const has = list.includes(placeId);
      showToast(t(has ? 'details.removedToast' : 'details.savedToast', { name }), has ? 'bookmark_border' : 'bookmark');
      return has ? list.filter((id) => id !== placeId) : [placeId, ...list];
    });
  };

  // ---- header
  const back = (fallback: SubViewType) => () => {
    const target = (['explore', 'my-trip', 'home', 'saved'] as SubViewType[]).includes(previousSubView) ? previousSubView : fallback;
    go(target, target as TabType);
  };

  const header = useMemo(() => {
    switch (subView) {
      case 'planner':
        return { title: t('header.tripPlanner'), showBack: true, onBack: () => go('home', 'home') };
      case 'my-trip':
        return {
          title: t('header.myTrip'),
          onShare: async () => {
            if (await copyTripShareText(current, t)) showToast(t('toast.shared'), 'share');
          },
        };
      case 'explore':
        return { title: t('header.explore') };
      case 'details':
        return {
          title: t('header.details'),
          showBack: true,
          onBack: back('my-trip'),
          onShare: async () => {
            const place = detail.placeId ? PLACE_BY_ID[detail.placeId] : undefined;
            const name = place?.name[language] ?? detail.destinationName ?? '';
            if (await copyDestinationShareText({ name, region: place ? place.region : '', altitude: place ? `${place.altitude} m` : undefined }, t))
              showToast(t('toast.sharedDest', { name }), 'share');
          },
        };
      case 'saved':
        return { title: t('header.saved') };
      case 'profile':
        return { title: t('header.profile') };
      default:
        return { title: t('header.home') };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subView, t, current, detail, language, previousSubView]);

  return (
    <div className="min-h-screen bg-[#e9ece9] lg:flex antialiased text-[#1b1c1a]">
      <a href="#main" className="skip-link">
        {t('a11y.skip')}
      </a>

      <SideRail
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onPlan={() => go('planner')}
        themeMode={themeMode}
        onThemeChange={setThemeMode}
        online={online}
      />

      <div className="flex-1 flex justify-center min-w-0">
        <div className="relative w-full max-w-[760px] min-h-screen bg-[#fbf9f6] flex flex-col lg:shadow-[0_0_40px_rgba(0,0,0,0.08)]">
          <Toast message={toast.message} icon={toast.icon} visible={toast.visible} />
          <AISynthesisModal visible={!!generating} progress={generating?.progress ?? 0} statusText={generating?.status ?? ''} offline={generating?.offline} />

          {generationError && (
            <div className="fixed inset-0 z-50 bg-[#0e1e2e]/85 backdrop-blur-md flex items-center justify-center p-5" role="alertdialog" aria-modal="true" aria-labelledby="gen-error-title">
              <div className="bg-white rounded-2xl p-5 max-w-sm w-full shadow-2xl flex flex-col gap-4 border border-[#e4e2df]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#ba1a1a]/10 flex items-center justify-center text-[#ba1a1a] shrink-0">
                    <span className="material-symbols-outlined text-[24px]" aria-hidden="true">cloud_off</span>
                  </div>
                  <h2 id="gen-error-title" className="text-[17px] font-bold text-[#000308]">
                    {t('error.noticeTitle')}
                  </h2>
                </div>
                <p className="text-[13px] text-[#44474c] leading-relaxed bg-[#f5f3f0] p-3 rounded-xl">{generationError.message}</p>
                <div className="flex flex-col gap-2">
                  <button type="button" onClick={() => handleGenerate(generationError.params, { forceOffline: true })} className="btn-primary">
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">route</span>
                    <span>{t('error.useOffline')}</span>
                  </button>
                  <button type="button" onClick={() => handleGenerate(generationError.params)} className="btn-dark">
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">refresh</span>
                    <span>{t('error.retryWithAI')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPlannerSeed(generationError.params);
                      setGenerationError(null);
                      go('planner');
                    }}
                    className="w-full py-2.5 rounded-xl bg-[#efeeeb] text-[#1b1c1a] text-[13px] font-semibold hover:bg-[#eae8e5]"
                  >
                    {t('error.adjust')}
                  </button>
                </div>
              </div>
            </div>
          )}

          <Header
            title={header.title}
            showBack={'showBack' in header ? header.showBack : false}
            onBack={'onBack' in header ? header.onBack : undefined}
            onShare={'onShare' in header ? header.onShare : undefined}
            onLogoClick={() => go('home', 'home')}
            online={online}
          />

          <main id="main" tabIndex={-1} className="flex flex-col relative w-full pt-3 px-5 md:px-8 flex-1 pb-24 lg:pb-10 outline-none">
            {subView === 'home' && (
              <HomeView
                onStartPlanning={(seed) => {
                  setPlannerSeed(seed ? { ...DEFAULT_PARAMS, ...seed } : null);
                  go('planner');
                }}
                onOpenPlace={(placeId) => openDetails({ placeId }, 'home')}
                onOpenPreset={(params) => showTrip(planTrip({ ...DEFAULT_PARAMS, travelMonth: defaultTravelMonth(), ...params }, language))}
                onExploreMap={() => {
                  setPreviousSubView('home');
                  go('explore', 'explore');
                }}
                hasCurrentTrip={trips.length > 0}
                onOpenCurrentTrip={() => go('my-trip', 'my-trip')}
              />
            )}

            {subView === 'planner' && (
              <PlannerView
                key={plannerSeed ? JSON.stringify(plannerSeed) : 'blank'}
                initial={plannerSeed ?? current.params ?? DEFAULT_PARAMS}
                onGenerate={(p) => handleGenerate(p)}
                onShowToast={showToast}
                aiAvailable={aiReady}
              />
            )}

            {subView === 'my-trip' && (
              <TripView
                itinerary={current}
                isSaved={isTripSaved}
                onToggleSave={toggleSaveCurrent}
                onReplan={(trip) => {
                  setCurrent(trip);
                  if (isTripSaved) setTrips((list) => list.map((tr) => (tr.id === current.id ? trip : tr)));
                }}
                onViewRouteOnMap={() => {
                  setPreviousSubView('my-trip');
                  go('explore', 'explore');
                }}
                onOpenDay={(target) => openDetails(target, 'my-trip')}
                onPlanAnother={() => {
                  setPlannerSeed(current.params ?? null);
                  go('planner');
                }}
                onShowToast={showToast}
              />
            )}

            {subView === 'explore' && (
              <Suspense fallback={<div className="py-24 text-center text-[#74777d]" role="status">{t('common.loading')}</div>}>
                <ExploreMapView
                  itinerary={current}
                  onBack={back('home')}
                  onOpenDetails={(info: any) =>
                    openDetails(
                      {
                        placeId: info?.dayData?.placeId,
                        destinationName: info?.destinationName,
                        dayData: info?.dayData,
                        previousStop: info?.previousStop,
                      },
                      'explore'
                    )
                  }
                  onShowToast={showToast}
                />
              </Suspense>
            )}

            {subView === 'details' && (
              <PassDetailsView
                key={`${detail.placeId}-${detail.dayData?.dayNumber ?? ''}-${detail.destinationName ?? ''}`}
                placeId={detail.placeId ?? detail.dayData?.placeId}
                destinationName={detail.destinationName}
                dayData={detail.dayData}
                previousStop={detail.previousStop}
                itinerary={current}
                isBookmarked={!!(detail.placeId ?? detail.dayData?.placeId) && bookmarks.includes((detail.placeId ?? detail.dayData?.placeId)!)}
                onToggleBookmark={toggleBookmark}
                onBack={back('my-trip')}
                onPlanHere={(placeId) => {
                  setPlannerSeed({ ...(current.params ?? DEFAULT_PARAMS), mustInclude: [placeId], modifiers: undefined });
                  go('planner');
                }}
                onShowToast={showToast}
              />
            )}

            {subView === 'saved' && (
              <SavedView
                trips={trips}
                currentId={current.id}
                bookmarks={bookmarks}
                onOpenTrip={showTrip}
                onDeleteTrip={(id) => {
                  setTrips((list) => list.filter((tr) => tr.id !== id));
                  showToast(t('toast.removed'), 'delete');
                }}
                onOpenPlace={(placeId) => openDetails({ placeId }, 'saved')}
                onRemoveBookmark={toggleBookmark}
                onStartPlanning={() => go('planner')}
                onShowToast={showToast}
              />
            )}

            {subView === 'profile' && (
              <ProfileView
                trips={trips}
                bookmarks={bookmarks}
                themeMode={themeMode}
                onThemeChange={(m: ThemeMode) => setThemeMode(m)}
                onClearData={() => {
                  setTrips([]);
                  setBookmarks([]);
                  showToast(t('profile.cleared'), 'delete_sweep');
                }}
                onShowToast={showToast}
              />
            )}
          </main>

          <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />
        </div>
      </div>
    </div>
  );
}
