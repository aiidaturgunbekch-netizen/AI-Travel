/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, Suspense, lazy } from 'react';
import { TabType, SubViewType, GeneratedItinerary, PlannerFormState, DayItinerary } from './types';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { HomeView } from './components/HomeView';
import { PlannerView } from './components/PlannerView';
import { TripView } from './components/TripView';
const ExploreMapView = lazy(() =>
  import('./components/ExploreMapView').then((m) => ({ default: m.ExploreMapView }))
);
import { PassDetailsView } from './components/PassDetailsView';
import { SavedView } from './components/SavedView';
import { ProfileView } from './components/ProfileView';
import { Toast } from './components/Toast';
import { AISynthesisModal } from './components/AISynthesisModal';
import { generateCustomItinerary, transformGeminiItinerary, DESTINATION_DETAILS } from './data/mockData';
import { copyTripShareText, copyDestinationShareText } from './utils/shareUtils';
import { useI18n } from './i18n';
import { apiPost } from './utils/api';

// Initial canonical 5-day itinerary (Default test scenario: 2 travelers, 5 days, Bishkek, $420, Comfort, Nature+Adventure, Car)
const INITIAL_PLANNER_PARAMS: PlannerFormState = {
  duration: '4–7 days (5 Days)',
  daysCount: 5,
  startingLocation: 'Bishkek',
  budgetTier: 'Comfort Alpine ($420)',
  interests: ['Mountains', 'Lakes', 'Hiking', 'Adventure'],
  travelCompanions: 'Couple (2 Travelers)',
  companionsCount: 2,
  preferredTransportation: 'Car (4x4 Rental)',
  travelStyle: 'Comfort',
};

export default function App() {
  const { language, t } = useI18n();
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [subView, setSubView] = useState<SubViewType>('home');
  const [initialVibe, setInitialVibe] = useState<string | undefined>(undefined);
  const [selectedDestinationId, setSelectedDestinationId] = useState<number>(5);
  const [selectedDestinationInfo, setSelectedDestinationInfo] = useState<{
    destinationName: string;
    dayData?: DayItinerary;
    dayIndex?: number;
    previousStop?: string;
    stopId?: number;
  } | null>(null);

  // Active itinerary state
  const [currentItinerary, setCurrentItinerary] = useState<GeneratedItinerary>(() =>
    generateCustomItinerary(INITIAL_PLANNER_PARAMS)
  );
  const [isTripSaved, setIsTripSaved] = useState<boolean>(true);
  const [savedItinerary, setSavedItinerary] = useState<GeneratedItinerary | null>(() =>
    generateCustomItinerary(INITIAL_PLANNER_PARAMS)
  );
  const [previousSubView, setPreviousSubView] = useState<SubViewType>('home');
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuota = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  // Toast Notification state
  const [toastMessage, setToastMessage] = useState('');
  const [toastIcon, setToastIcon] = useState('check_circle');
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimerRef = React.useRef<NodeJS.Timeout | null>(null);

  // AI Synthesis Loading Modal state
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiProgress, setAiProgress] = useState(0);
  const [aiStatusText, setAiStatusText] = useState('Planning routes and itinerary...');

  // AI Error state
  const [generationError, setGenerationError] = useState<{
    message: string;
    params: PlannerFormState;
  } | null>(null);

  const showToast = (message: string, icon = 'check_circle') => {
    setToastMessage(message);
    setToastIcon(icon);
    setToastVisible(true);

    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastVisible(false);
    }, 2500);
  };

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    setSubView(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startPlanning = (vibe?: string) => {
    setInitialVibe(vibe);
    setSubView('planner');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGenerateItinerary = async (params: PlannerFormState) => {
    setGenerationError(null);
    setAiGenerating(true);
    setAiProgress(15);
    setAiStatusText(t('modal.status.contacting', { location: params.startingLocation }));

    const progressTimer1 = setTimeout(() => {
      setAiProgress(45);
      setAiStatusText(t('modal.status.calibrating', { party: params.travelCompanions, transport: params.preferredTransportation }));
    }, 500);

    const progressTimer2 = setTimeout(() => {
      setAiProgress(75);
      setAiStatusText(t('modal.status.synthesizing'));
    }, 1200);

    try {
      const budgetAmount =
        typeof params.budgetAmount === 'number' && params.budgetAmount > 0
          ? params.budgetAmount
          : (params.budgetTier.match(/\$?(\d+)/) ? parseInt(params.budgetTier.match(/\$?(\d+)/)![1], 10) : 420);
      const currency = params.currency || 'USD';

      const data = await apiPost<any>('/api/itinerary/generate', {
        ...params,
        budgetAmount,
        currency,
        language,
      });

      clearTimeout(progressTimer1);
      clearTimeout(progressTimer2);

      // No backend reachable (static GitHub Pages build): build the plan offline.
      if (data === null) {
        const offline = generateCustomItinerary({ ...params, budgetAmount, currency });
        setAiProgress(100);
        setCurrentItinerary(offline);
        setSavedItinerary(offline);
        setIsTripSaved(true);
        setTimeout(() => {
          setAiGenerating(false);
          setAiProgress(0);
          setActiveTab('my-trip');
          setSubView('my-trip');
          showToast(t('toast.offlineGenerated', { days: offline.durationDays }), 'auto_awesome');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 400);
        return;
      }

      if (!data.success) {
        const rawMsg = String(data.error || '');
        const isTemporaryBusy =
          rawMsg.includes('503') ||
          rawMsg.toLowerCase().includes('unavailable') ||
          rawMsg.toLowerCase().includes('overload') ||
          rawMsg.toLowerCase().includes('high demand') ||
          rawMsg.toLowerCase().includes('busy') ||
          data.code === 'TEMPORARILY_BUSY' ||
          !rawMsg;

        const friendlyMsg = isTemporaryBusy
          ? t('error.busy')
          : rawMsg;

        throw new Error(friendlyMsg);
      }

      setAiProgress(100);
      setAiStatusText(t('modal.status.finalizing'));

      const generated = transformGeminiItinerary(data.itinerary, params);
      setCurrentItinerary(generated);
      setSavedItinerary(generated);
      setIsTripSaved(true);

      setTimeout(() => {
        setAiGenerating(false);
        setAiProgress(0);
        setActiveTab('my-trip');
        setSubView('my-trip');
        showToast(t('toast.generatedSuccess', { days: generated.durationDays }), 'auto_awesome');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 400);
    } catch (err: any) {
      clearTimeout(progressTimer1);
      clearTimeout(progressTimer2);
      setAiGenerating(false);
      setAiProgress(0);
      console.error('Itinerary generation error:', err);

      const rawMsg = String(err.message || '');
      const isTemporaryBusy =
        rawMsg.includes('503') ||
        rawMsg.toLowerCase().includes('unavailable') ||
        rawMsg.toLowerCase().includes('overload') ||
        rawMsg.toLowerCase().includes('high demand') ||
        rawMsg.toLowerCase().includes('busy') ||
        rawMsg.includes('fetch') ||
        !rawMsg;

      const friendlyMsg = isTemporaryBusy
        ? t('error.busy')
        : rawMsg;

      setGenerationError({
        message: friendlyMsg,
        params,
      });
    }
  };

  const handleApplyFallbackPlan = () => {
    if (generationError) {
      const fallback = generateCustomItinerary(generationError.params);
      setCurrentItinerary(fallback);
      setSavedItinerary(fallback);
      setIsTripSaved(true);
      setGenerationError(null);
      setActiveTab('my-trip');
      setSubView('my-trip');
      showToast(t('toast.fallbackLoaded', { days: fallback.durationDays }), 'auto_awesome');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleToggleSaveTrip = () => {
    if (isTripSaved) {
      setIsTripSaved(false);
      setSavedItinerary(null);
      showToast(t('toast.removed'), 'bookmark_border');
    } else {
      setIsTripSaved(true);
      setSavedItinerary(currentItinerary);
      showToast(t('toast.saved'), 'bookmark');
    }
  };

  // Header Title and Subtitle determination
  const getHeaderProps = () => {
    switch (subView) {
      case 'home':
        return {
          title: t('header.home'),
          subtitle: t('app.brand'),
          showBack: false,
        };
      case 'planner':
        return {
          title: t('header.tripPlanner'),
          subtitle: t('app.brand'),
          showBack: true,
          onBack: () => setSubView('home'),
        };
      case 'my-trip':
        return {
          title: t('header.myTrip'),
          subtitle: t('app.brand'),
          showBack: false,
          showShare: true,
          onShare: async () => {
            await copyTripShareText(currentItinerary);
            showToast(t('toast.shared'), 'share');
          },
        };
      case 'explore':
        return {
          title: t('header.explore'),
          subtitle: t('app.brand'),
          showBack: false,
        };
      case 'details':
        return {
          title: t('header.details'),
          subtitle: t('app.brand'),
          showBack: true,
          onBack: () => {
            const target = previousSubView === 'explore' ? 'explore' : 'my-trip';
            setActiveTab(target);
            setSubView(target);
          },
          showShare: true,
          onShare: async () => {
            const dest = DESTINATION_DETAILS[selectedDestinationId] || DESTINATION_DETAILS[5];
            await copyDestinationShareText(dest);
            showToast(t('toast.sharedDest', { name: selectedDestinationInfo?.destinationName || dest.name }), 'share');
          },
        };
      case 'saved':
        return {
          title: t('header.saved'),
          subtitle: t('app.brand'),
          showBack: false,
        };
      case 'profile':
        return {
          title: t('header.profile'),
          subtitle: t('app.brand'),
          showBack: false,
        };
      default:
        return {
          title: t('header.home'),
          subtitle: t('app.brand'),
          showBack: false,
        };
    }
  };

  const headerProps = getHeaderProps();

  return (
    <div className="min-h-screen bg-[#121316] text-[#1b1c1a] flex justify-center items-start sm:py-6 antialiased">
      {/* Mobile Frame Container */}
      <div className="relative w-full max-w-[430px] min-h-screen bg-[#fbf9f6] shadow-2xl flex flex-col overflow-hidden sm:rounded-[2.5rem] sm:border-[8px] sm:border-[#0e1e2e]/20">
        {/* Google Maps Demo Key Quota Defense Banner */}
        {gmpQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        {/* Toast Notification */}
        <Toast message={toastMessage} icon={toastIcon} visible={toastVisible} />

        {/* AI Synthesis Loading Modal */}
        <AISynthesisModal
          visible={aiGenerating}
          progress={aiProgress}
          statusText={aiStatusText}
        />

        {/* Friendly AI Error State Modal */}
        {generationError && (
          <div className="fixed inset-0 z-50 bg-[#0e1e2e]/85 backdrop-blur-md flex items-center justify-center p-5 animate-fadeIn">
            <div className="bg-white rounded-2xl p-5 max-w-sm w-full shadow-2xl flex flex-col space-y-4 border border-[#e4e2df]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#ba1a1a]/10 flex items-center justify-center text-[#ba1a1a] shrink-0">
                  <span className="material-symbols-outlined text-[24px]">cloud_off</span>
                </div>
                <div>
                  <h3 className="text-[17px] font-bold text-[#000308]">{t('error.noticeTitle')}</h3>
                  <span className="text-[11px] font-bold text-[#74777d] uppercase tracking-wider">
                    {t('error.tripEngine')}
                  </span>
                </div>
              </div>

              <p className="text-[13px] text-[#44474c] leading-relaxed bg-[#f5f3f0] p-3 rounded-xl">
                {generationError.message}
              </p>

              <div className="flex flex-col gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleGenerateItinerary(generationError.params)}
                  className="w-full py-3 rounded-xl bg-[#00696d] text-white text-[13px] font-bold flex items-center justify-center gap-2 shadow-sm hover:bg-[#00696d]/90 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">refresh</span>
                  <span>{t('error.retryWithAI')}</span>
                </button>

                <button
                  type="button"
                  onClick={handleApplyFallbackPlan}
                  className="w-full py-3 rounded-xl bg-[#0e1e2e] text-white text-[13px] font-bold flex items-center justify-center gap-2 shadow-sm hover:bg-[#0e1e2e]/90 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">route</span>
                  <span>{t('error.viewCurated')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setGenerationError(null);
                    setSubView('planner');
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#efeeeb] text-[#1b1c1a] text-[13px] font-semibold hover:bg-[#eae8e5] transition-all cursor-pointer"
                >
                  {t('error.adjust')}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Header */}
        <Header
          title={headerProps.title}
          subtitle={headerProps.subtitle}
          showBack={headerProps.showBack}
          onBack={headerProps.onBack}
          onLogoClick={() => {
            setActiveTab('home');
            setSubView('home');
          }}
          showShare={headerProps.showShare}
          onShare={headerProps.onShare}
          onNotificationClick={() =>
            showToast(t('toast.mountainAdvisory'), 'info')
          }
          onProfileClick={() => {
            setActiveTab('profile');
            setSubView('profile');
          }}
        />

        {/* Main Content Area */}
        <main className="flex flex-col relative w-full pt-3 px-5 flex-1">
          {subView === 'home' && (
            <HomeView
              onStartPlanning={startPlanning}
              onSelectRegion={(regionId, stopId) => {
                if (stopId) {
                  setSelectedDestinationId(stopId);
                  setSelectedDestinationInfo(null);
                } else if (regionId === 'song-kul') {
                  setSelectedDestinationId(6);
                  setSelectedDestinationInfo({ destinationName: 'Song-Kul High Alpine Lake' });
                } else if (regionId === 'osh') {
                  setSelectedDestinationId(7);
                  setSelectedDestinationInfo({ destinationName: 'Osh Silk Road Heritage' });
                } else if (regionId === 'ala-archa') {
                  setSelectedDestinationId(2);
                  setSelectedDestinationInfo({ destinationName: 'Ala-Archa National Park' });
                } else if (regionId === 'bokonbaevo') {
                  setSelectedDestinationId(3);
                  setSelectedDestinationInfo({ destinationName: 'Bokonbaevo' });
                } else if (regionId === 'karakol') {
                  setSelectedDestinationId(4);
                  setSelectedDestinationInfo({ destinationName: 'Karakol' });
                } else if (regionId === 'jeti-oguz') {
                  setSelectedDestinationId(5);
                  setSelectedDestinationInfo({ destinationName: 'Jeti-Oguz Gorge' });
                } else {
                  setSelectedDestinationId(5);
                  setSelectedDestinationInfo(null);
                }
                setPreviousSubView('home');
                setSubView('details');
              }}
              onSelectTrip={(tripId) => {
                if (tripId === '3-days-issyk-kul') {
                  const threeDayParams: PlannerFormState = {
                    ...INITIAL_PLANNER_PARAMS,
                    duration: '2–3 days',
                    daysCount: 3,
                  };
                  setCurrentItinerary(generateCustomItinerary(threeDayParams));
                } else {
                  setCurrentItinerary(generateCustomItinerary(INITIAL_PLANNER_PARAMS));
                }
                setActiveTab('my-trip');
                setSubView('my-trip');
                showToast('Loaded trip itinerary', 'route');
              }}
              onExploreMap={() => {
                setPreviousSubView('home');
                setActiveTab('explore');
                setSubView('explore');
              }}
              onShowToast={showToast}
            />
          )}

          {subView === 'planner' && (
            <PlannerView
              initialVibe={initialVibe}
              onBack={() => setSubView('home')}
              onGenerate={handleGenerateItinerary}
              onShowToast={showToast}
            />
          )}

          {subView === 'my-trip' && (
            <TripView
              itinerary={currentItinerary}
              isSaved={isTripSaved}
              onToggleSave={handleToggleSaveTrip}
              onViewRouteOnMap={() => {
                setPreviousSubView('my-trip');
                setActiveTab('explore');
                setSubView('explore');
              }}
              onExploreDayDetails={(info: any) => {
                if (typeof info === 'object' && info !== null) {
                  setSelectedDestinationInfo(info);
                  if (info.stopId) setSelectedDestinationId(info.stopId);
                } else if (typeof info === 'number') {
                  setSelectedDestinationId(info);
                  setSelectedDestinationInfo(null);
                }
                setPreviousSubView('my-trip');
                setSubView('details');
              }}
              onPlanAnother={() => {
                setSubView('planner');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onShowToast={showToast}
            />
          )}

          {subView === 'explore' && (
            <Suspense fallback={<div className="py-24 text-center text-[#74777d]">…</div>}>
            <ExploreMapView
              itinerary={currentItinerary}
              onBack={() => {
                const target = previousSubView === 'my-trip' ? 'my-trip' : 'home';
                setActiveTab(target);
                setSubView(target);
              }}
              onOpenDetails={(info: any) => {
                if (typeof info === 'object' && info !== null) {
                  setSelectedDestinationInfo(info);
                  if (info.stopId) setSelectedDestinationId(info.stopId);
                } else if (typeof info === 'number') {
                  setSelectedDestinationId(info);
                  setSelectedDestinationInfo(null);
                }
                setPreviousSubView('explore');
                setSubView('details');
              }}
              onShowToast={showToast}
            />
            </Suspense>
          )}

          {subView === 'details' && (
            <PassDetailsView
              destinationId={selectedDestinationId}
              destinationName={selectedDestinationInfo?.destinationName}
              dayData={selectedDestinationInfo?.dayData}
              previousStop={selectedDestinationInfo?.previousStop}
              itinerary={currentItinerary}
              onBack={() => {
                const target = previousSubView === 'explore' ? 'explore' : 'my-trip';
                setActiveTab(target);
                setSubView(target);
              }}
              onShowToast={showToast}
            />
          )}

          {subView === 'saved' && (
            <SavedView
              savedItinerary={savedItinerary}
              onOpenTrip={() => {
                setActiveTab('my-trip');
                setSubView('my-trip');
              }}
              onOpenPlaceDetails={(stopId) => {
                setSelectedDestinationId(stopId || 5);
                setSubView('details');
              }}
              onShowToast={showToast}
            />
          )}

          {subView === 'profile' && <ProfileView onShowToast={showToast} />}
        </main>

        {/* Global Bottom Navigation Dock */}
        <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />
      </div>
    </div>
  );
}
