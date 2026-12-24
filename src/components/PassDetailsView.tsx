import React, { useState, useEffect, useMemo } from 'react';
import { DESTINATION_DETAILS, resolveDestinationDetails } from '../data/mockData';
import { DestinationDetail, DayItinerary, GeneratedItinerary } from '../types';
import { copyDestinationShareText } from '../utils/shareUtils';
import { useI18n } from '../i18n';

interface PassDetailsViewProps {
  destinationId?: number;
  destinationName?: string;
  dayData?: DayItinerary;
  previousStop?: string;
  itinerary?: GeneratedItinerary;
  onBack: () => void;
  onShowToast: (msg: string, icon?: string) => void;
}

export const PassDetailsView: React.FC<PassDetailsViewProps> = ({
  destinationId = 5,
  destinationName,
  dayData,
  previousStop,
  itinerary,
  onBack,
  onShowToast,
}) => {
  const { language, t } = useI18n();
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isPlanned, setIsPlanned] = useState(false);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [customQuestion, setCustomQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [loadingAi, setLoadingAi] = useState(false);

  // Initial canonical or resolved destination data
  const initialData = useMemo(() => {
    if (destinationName || dayData) {
      return resolveDestinationDetails(destinationName, dayData, previousStop, itinerary);
    }
    return DESTINATION_DETAILS[destinationId] || DESTINATION_DETAILS[5];
  }, [destinationId, destinationName, dayData, previousStop, itinerary]);

  const [destination, setDestination] = useState<DestinationDetail>(initialData);

  // Re-synchronize when props change
  useEffect(() => {
    const updated = resolveDestinationDetails(destinationName, dayData, previousStop, itinerary);
    setDestination(updated);
    setActivePhotoIdx(0);
  }, [destinationName, dayData, previousStop, itinerary]);

  // Fetch real dynamic Gemini AI details for any selected destination with current language
  useEffect(() => {
    let isCancelled = false;
    const currentName = destination.name;
    if (!currentName) return;

    setLoadingAi(true);

    fetch('/api/destination/details', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        destinationName: currentName,
        region: destination.region,
        dayNumber: dayData?.dayNumber || destination.dayNumber || 1,
        previousStop: previousStop || destination.previousStop || '',
        transportation: dayData?.transportation || itinerary?.transportationSummary || 'Car (4x4 Rental)',
        travelStyle: itinerary?.travelStyle || 'Comfort',
        currency: itinerary?.currency || 'USD',
        existingSubtitle: dayData?.subtitle || destination.description,
        language,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (isCancelled) return;
        setLoadingAi(false);
        if (data.success && data.details) {
          const d = data.details;
          setDestination((prev) => ({
            ...prev,
            name: d.destinationName || prev.name,
            nativeName: d.nativeName || prev.nativeName,
            region: d.region || prev.region,
            description: d.overview || prev.description,
            altitude: d.altitude || prev.altitude,
            coordinates: d.coordinates || prev.coordinates,
            duration: d.recommendedDuration || prev.duration,
            expectedCost: d.estimatedExpenses || prev.expectedCost,
            howToGetThere: d.howToGetThere || prev.howToGetThere,
            approxTravelTimeAndDistance: d.approxTravelTimeAndDistance || prev.approxTravelTimeAndDistance,
            season: d.bestTimeToVisit || prev.season,
            safetyAndRoadNotes: d.safetyAndRoadNotes || prev.safetyAndRoadNotes,
            photoViewpointIdeas: d.photoViewpointIdeas || prev.photoViewpointIdeas,
            topThingsToSee: Array.isArray(d.topThingsToSee) && d.topThingsToSee.length > 0
              ? d.topThingsToSee
              : prev.topThingsToSee,
            budgetBreakdown: d.budgetBreakdown || prev.budgetBreakdown,
            practicalTips: Array.isArray(d.practicalTips) && d.practicalTips.length > 0
              ? d.practicalTips
              : prev.practicalTips,
            curatedExperiences: Array.isArray(d.recommendedActivities) && d.recommendedActivities.length > 0
              ? d.recommendedActivities.map((act: any, idx: number) => ({
                  title: act.title,
                  duration: act.duration || '1–2 hrs',
                  description: act.description,
                  tags: Array.isArray(act.tags) ? act.tags : ['Activity'],
                  image: prev.gallery[idx % prev.gallery.length] || prev.coverImage,
                  icon: act.icon || 'explore',
                }))
              : prev.curatedExperiences,
            isAiEnhanced: true,
          }));
        }
      })
      .catch((err) => {
        if (isCancelled) return;
        setLoadingAi(false);
        console.warn('Destination details fetch notice:', err.message);
      });

    return () => {
      isCancelled = true;
    };
  }, [destination.name, dayData, previousStop, itinerary, language]);

  const galleryImages =
    destination.gallery && destination.gallery.length > 0
      ? destination.gallery
      : [destination.coverImage];

  const handleBookmarkToggle = () => {
    const next = !isBookmarked;
    setIsBookmarked(next);
    onShowToast(
      next
        ? t('details.savedToast', { name: destination.name })
        : t('details.removedToast', { name: destination.name }),
      next ? 'bookmark' : 'bookmark_border'
    );
  };

  const handlePlanToggle = () => {
    const next = !isPlanned;
    setIsPlanned(next);
    onShowToast(
      next
        ? t('details.markedActiveToast', { name: destination.name })
        : t('details.removedActiveToast'),
      next ? 'done' : 'remove'
    );
  };

  const handleAskPredefined = (topic: string) => {
    if (topic === 'photography') {
      setAiAnswer(
        destination.photoViewpointIdeas ||
          destination.guideTips?.photoTip ||
          `Early morning between 6:30 AM and 8:30 AM and late afternoon golden hour provide the best lighting on ${destination.name}.`
      );
    } else if (topic === 'local') {
      setAiAnswer(
        destination.guideTips?.localTip ||
          `Local guesthouses, yurt stays, and guides can be arranged with resident Kyrgyz families at ${destination.name}. Cash Som is preferred.`
      );
    } else {
      setAiAnswer(
        destination.safetyAndRoadNotes ||
          destination.practicalInfo?.roadAccess ||
          `Paved road for the main highway section; high clearance 4WD recommended for mountain canyon tracks.`
      );
    }
  };

  const handleAskCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customQuestion.trim()) return;
    setAiAnswer(
      `Based on local guide notes for ${destination.name}: best travel season is ${destination.season}. ${destination.safetyAndRoadNotes || 'Roads are accessible with careful mountain driving.'} Local residents offer warm Kyrgyz hospitality and traditional tea.`
    );
    setCustomQuestion('');
  };

  const handleNextPhoto = () => {
    setActivePhotoIdx((prev) => (prev + 1) % galleryImages.length);
  };

  // Top things to see fallback
  const topThings = destination.topThingsToSee && destination.topThingsToSee.length > 0
    ? destination.topThingsToSee
    : [
        `Scenic viewpoints across ${destination.name}`,
        'Local nomadic cultural heritage & felt crafts',
        'Pristine Tian Shan alpine rivers and ridges',
      ];

  // Practical tips fallback
  const practicalTipsList = destination.practicalTips && destination.practicalTips.length > 0
    ? destination.practicalTips
    : [
        'Carry local cash in Kyrgyz Som (KGS) as card terminals are rare outside major cities.',
        'Sturdy hiking shoes or trekking boots with good ankle support recommended.',
        'Pack warm layers and a windproof jacket as mountain weather changes quickly.',
        'Respect local traditions; ask permission before photographing shepherds or families.',
      ];

  return (
    <div className="flex flex-col w-full pb-24">
      {/* Navigation Return Bar */}
      <div className="flex items-center justify-between mb-3 px-1">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white shadow-xs border border-[#e4e2df] text-[12px] font-bold text-[#0e1e2e] hover:bg-[#f5f3f0] active:scale-95 transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px] text-[#00696d]">arrow_back</span>
          <span>{t('details.back')}</span>
        </button>

        <div className="flex items-center gap-2">
          {loadingAi && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#00696d]/10 text-[#00696d] text-[10px] font-bold animate-pulse">
              <span className="material-symbols-outlined text-[12px]">sync</span>
              <span>{t('details.refining')}</span>
            </span>
          )}
          {destination.isAiEnhanced && !loadingAi && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#00696d]/10 text-[#00696d] text-[10px] font-bold">
              <span className="material-symbols-outlined text-[13px]">auto_awesome</span>
              <span>{t('details.verified')}</span>
            </span>
          )}
        </div>
      </div>

      {/* Hero Gallery Section */}
      <div className="relative w-full rounded-2xl overflow-hidden shadow-md">
        <div
          onClick={handleNextPhoto}
          className="w-full h-72 bg-cover bg-center transition-transform duration-700 hover:scale-105 cursor-pointer relative"
          style={{
            backgroundImage: `url('${galleryImages[activePhotoIdx]}')`,
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-[#0e1e2e]/85 via-[#0e1e2e]/25 to-transparent"></div>
        </div>

        {/* Floating Action Pills (Top of Card) */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-auto">
          <div className="flex items-center gap-2">
            {destination.isRatingVerified && destination.rating && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-md shadow-xs border border-white/40">
                <span
                  className="material-symbols-outlined text-[16px] text-[#eec14b]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  star
                </span>
                <span className="text-[11px] font-bold text-[#1b1c1a] uppercase tracking-wider">
                  {destination.rating} {destination.reviewCount ? `(${destination.reviewCount} reviews)` : ''}
                </span>
              </div>
            )}
            {!destination.isRatingVerified && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-md shadow-xs border border-white/40">
                <span className="material-symbols-outlined text-[15px] text-[#00696d]">
                  explore
                </span>
                <span className="text-[11px] font-bold text-[#1b1c1a] uppercase tracking-wider">
                  {t('details.highlightStop')}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleBookmarkToggle}
              aria-label="Bookmark"
              className="w-9 h-9 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-[#000308] shadow-sm hover:bg-white active:scale-95 transition-all cursor-pointer"
            >
              <span
                className={`material-symbols-outlined text-[18px] ${
                  isBookmarked ? 'text-[#00696d]' : ''
                }`}
                style={isBookmarked ? { fontVariationSettings: "'FILL' 1" } : undefined}
              >
                {isBookmarked ? 'bookmark' : 'bookmark_border'}
              </span>
            </button>

            <button
              type="button"
              onClick={async () => {
                await copyDestinationShareText(destination);
                onShowToast(t('details.sharedToast', { name: destination.name }), 'share');
              }}
              aria-label="Share"
              className="w-9 h-9 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-[#000308] shadow-sm hover:bg-white active:scale-95 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">ios_share</span>
            </button>
          </div>
        </div>

        {/* Image Footer Meta Glass */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#00696d] text-white text-[11px] font-bold uppercase tracking-wider shadow-sm">
            <span className="material-symbols-outlined text-[14px]">landscape</span>
            {t('details.featured')}
          </span>

          <button
            type="button"
            onClick={handleNextPhoto}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/85 backdrop-blur-md text-[#1b1c1a] text-[11px] font-bold cursor-pointer"
          >
            <span className="material-symbols-outlined text-[14px]">photo_library</span>
            <span>
              {activePhotoIdx + 1} / {galleryImages.length}
            </span>
          </button>
        </div>
      </div>

      {/* 1. Destination Name & 2. Region / Location */}
      <div className="flex flex-col mt-4 mb-3">
        <div className="flex items-center gap-1.5 text-[#00696d] text-[12px] font-bold mb-1">
          <span className="material-symbols-outlined text-[18px]">location_on</span>
          <span>{destination.region}</span>
        </div>

        <h2 className="text-[28px] font-extrabold text-[#000308] tracking-tight leading-tight">
          {destination.name}
        </h2>

        <div className="flex items-center gap-2 mt-1">
          {destination.nativeName && (
            <span className="text-[13px] text-[#74777d]">{destination.nativeName}</span>
          )}
          {destination.statusBadge && (
            <>
              <span className="w-1 h-1 rounded-full bg-[#c4c6cc]"></span>
              <span className="text-[11px] font-bold uppercase text-[#00696d] tracking-wider bg-[#94f2f7]/50 px-2 py-0.5 rounded-full">
                {destination.statusBadge}
              </span>
            </>
          )}
        </div>

        {/* 3. Short Overview */}
        <p className="text-[14px] text-[#44474c] mt-2.5 leading-relaxed bg-[#f5f3f0] p-3.5 rounded-xl border border-[#e4e2df]/60">
          {destination.description}
        </p>
      </div>

      {/* Key Facts Bento Grid (6. Duration, 7. Cost, 11. Season, Altitude) */}
      <div className="grid grid-cols-2 gap-2 my-2">
        {/* Season / Best Time to Visit */}
        <div className="flex flex-col p-3 rounded-xl bg-white shadow-xs border border-[#e4e2df]/70">
          <div className="flex items-center gap-1.5 text-[#00696d] mb-1">
            <span className="material-symbols-outlined text-[18px]">calendar_month</span>
            <span className="text-[11px] uppercase font-bold text-[#74777d]">{t('details.bestSeason')}</span>
          </div>
          <p className="text-[16px] font-bold text-[#000308] tracking-tight leading-tight">
            {destination.season}
          </p>
          <span className="text-[11px] text-[#74777d] mt-0.5">{t('details.optimalWeather')}</span>
        </div>

        {/* Recommended Duration */}
        <div className="flex flex-col p-3 rounded-xl bg-white shadow-xs border border-[#e4e2df]/70">
          <div className="flex items-center gap-1.5 text-[#00696d] mb-1">
            <span className="material-symbols-outlined text-[18px]">timer</span>
            <span className="text-[11px] uppercase font-bold text-[#74777d]">{t('details.timeToSpend')}</span>
          </div>
          <p className="text-[16px] font-bold text-[#000308] tracking-tight leading-tight">
            {destination.duration}
          </p>
          <span className="text-[11px] text-[#74777d] mt-0.5">{t('details.recommendedStay')}</span>
        </div>

        {/* Estimated Local Expenses */}
        <div className="flex flex-col p-3 rounded-xl bg-white shadow-xs border border-[#e4e2df]/70">
          <div className="flex items-center gap-1.5 text-[#00696d] mb-1">
            <span className="material-symbols-outlined text-[18px]">payments</span>
            <span className="text-[11px] uppercase font-bold text-[#74777d]">{t('details.estExpenses')}</span>
          </div>
          <p className="text-[16px] font-bold text-[#000308] tracking-tight leading-tight">
            {destination.expectedCost}
          </p>
          <span className="text-[11px] text-[#74777d] mt-0.5">{t('details.perPersonDay')}</span>
        </div>

        {/* Altitude */}
        <div className="flex flex-col p-3 rounded-xl bg-white shadow-xs border border-[#e4e2df]/70">
          <div className="flex items-center gap-1.5 text-[#00696d] mb-1">
            <span className="material-symbols-outlined text-[18px]">altitude</span>
            <span className="text-[11px] uppercase font-bold text-[#74777d]">{t('details.altitude')}</span>
          </div>
          <p className="text-[16px] font-bold text-[#000308] tracking-tight leading-tight">
            {destination.altitude}
          </p>
          <span className="text-[11px] text-[#74777d] mt-0.5">{t('details.tianShan')}</span>
        </div>
      </div>

      {/* 8. How to get there from previous stop & 9. Approx Travel Time/Distance */}
      {(destination.howToGetThere || destination.approxTravelTimeAndDistance || destination.previousStop) && (
        <div className="flex flex-col my-2 p-4 rounded-2xl bg-white shadow-xs border border-[#e4e2df]/80">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#00696d] text-[20px]">
                directions_car
              </span>
              <h3 className="text-[16px] font-bold text-[#000308]">
                {destination.previousStop
                  ? t('details.howToGetFrom', { from: destination.previousStop })
                  : t('details.howToGetHere')}
              </h3>
            </div>
            {destination.approxTravelTimeAndDistance && (
              <span className="px-2.5 py-1 rounded-full bg-[#00696d]/10 text-[#00696d] text-[11px] font-bold">
                {destination.approxTravelTimeAndDistance}
              </span>
            )}
          </div>

          <p className="text-[13px] text-[#44474c] leading-relaxed">
            {destination.howToGetThere ||
              `Follow scenic regional mountain routes into ${destination.name}. Drive times vary depending on mountain pass weather.`}
          </p>

          {/* 12. Safety and road conditions */}
          {destination.safetyAndRoadNotes && (
            <div className="mt-3 p-3 rounded-xl bg-[#fff8e1] border border-[#ffe082]/60 flex items-start gap-2.5">
              <span className="material-symbols-outlined text-[#b78103] text-[18px] shrink-0 mt-0.5">
                warning
              </span>
              <div className="flex flex-col">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#795548]">
                  {t('details.roadAdvisory')}
                </span>
                <p className="text-[12px] text-[#5d4037] mt-0.5 leading-snug">
                  {destination.safetyAndRoadNotes}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. Top Things to See */}
      <div className="flex flex-col my-3">
        <div className="flex items-center justify-between mb-2 px-1">
          <h3 className="text-[18px] font-bold text-[#000308] tracking-tight">
            {t('details.topThings')}
          </h3>
          <span className="text-[11px] font-bold text-[#00696d] uppercase">
            {t('details.highlights', { count: topThings.length })}
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {topThings.map((thing, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3 p-3 rounded-xl bg-white shadow-xs border border-[#e4e2df]/60"
            >
              <div className="w-7 h-7 rounded-lg bg-[#00696d]/10 text-[#00696d] flex items-center justify-center shrink-0 mt-0.5 font-bold text-[12px]">
                {idx + 1}
              </div>
              <div className="flex flex-col">
                <p className="text-[13px] font-bold text-[#1b1c1a]">{thing}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Recommended Activities */}
      <div className="flex flex-col my-3">
        <div className="flex items-center justify-between mb-2 px-1">
          <h3 className="text-[18px] font-bold text-[#000308] tracking-tight">
            {t('details.curatedExp')}
          </h3>
          <span className="text-[11px] font-bold text-[#00696d] uppercase">
            {t('details.curatedSubtitle')}
          </span>
        </div>

        <div className="flex flex-col gap-2.5">
          {destination.curatedExperiences.map((exp, idx) => (
            <div
              key={idx}
              onClick={() => onShowToast(t('details.selectedActivityToast', { title: exp.title }), 'location_on')}
              className="flex items-center gap-3 p-3 rounded-xl bg-white shadow-xs border border-[#e4e2df]/60 hover:bg-[#f5f3f0] transition-colors cursor-pointer"
            >
              <div
                className="w-16 h-16 rounded-lg bg-cover bg-center shrink-0 overflow-hidden"
                style={{ backgroundImage: `url('${exp.image || destination.coverImage}')` }}
              ></div>
              <div className="flex flex-col min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <h4 className="text-[13px] font-bold text-[#1b1c1a] truncate">
                    {exp.title}
                  </h4>
                  <span className="text-[11px] font-bold text-[#00696d] shrink-0">
                    {exp.duration}
                  </span>
                </div>
                <p className="text-[12px] text-[#44474c] line-clamp-2 mt-0.5">
                  {exp.description}
                </p>
                {exp.tags && exp.tags.length > 0 && (
                  <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                    {exp.tags.map((tag, tIdx) => (
                      <span
                        key={tIdx}
                        className="text-[10px] font-bold uppercase text-[#74777d] bg-[#f5f3f0] px-1.5 py-0.5 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 13. Suggested Photo & Viewpoint Ideas */}
      <div className="flex flex-col rounded-2xl bg-[#0e1e2e] text-white p-4 my-3 shadow-md relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-36 h-36 bg-[#94f2f7]/20 rounded-full blur-2xl pointer-events-none"></div>

        <div className="flex items-center justify-between mb-3 relative z-10">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#00696d] flex items-center justify-center text-white shadow-sm">
              <span className="material-symbols-outlined text-[18px]">camera_alt</span>
            </div>
            <div>
              <span className="text-[15px] font-bold text-white leading-none block">
                {t('details.photoIdeas')}
              </span>
              <p className="text-[10px] font-bold text-[#77d5da] uppercase tracking-wider mt-0.5">
                {t('details.localGuide')}
              </p>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-white/20 text-white text-[10px] font-bold uppercase">
            {t('details.scenicSpots')}
          </span>
        </div>

        <div className="space-y-2 relative z-10">
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-white/10 backdrop-blur-md">
            <span className="material-symbols-outlined text-[#94f2f7] text-[20px] shrink-0 mt-0.5">
              wb_twilight
            </span>
            <div className="flex flex-col">
              <p className="text-[13px] font-bold text-[#94f2f7]">{t('details.vantagePoint')}</p>
              <p className="text-[12px] text-[#e4e2df] mt-0.5 leading-relaxed">
                {destination.photoViewpointIdeas ||
                  destination.guideTips?.photoTip ||
                  'Ascend surrounding ridges at 5:00 PM for warm golden lighting across the mountains.'}
              </p>
            </div>
          </div>

          {destination.guideTips?.localTip && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-white/10 backdrop-blur-md">
              <span className="material-symbols-outlined text-[#ffdf98] text-[20px] shrink-0 mt-0.5">
                handshake
              </span>
              <div className="flex flex-col">
                <p className="text-[13px] font-bold text-[#ffdf98]">{t('details.culturalEtiquette')}</p>
                <p className="text-[12px] text-[#e4e2df] mt-0.5 leading-relaxed">
                  {destination.guideTips.localTip}
                </p>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setAiDrawerOpen(true)}
          className="mt-3 w-full py-2.5 rounded-xl bg-[#00696d] hover:bg-[#00696d]/90 text-white text-[12px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px]">chat</span>
          <span>{t('details.askAiGuide', { name: destination.name })}</span>
        </button>
      </div>

      {/* 10. Practical Travel Tips */}
      <div className="flex flex-col my-2 p-4 rounded-2xl bg-[#efeeeb] shadow-xs border border-[#e4e2df]/70">
        <h3 className="text-[16px] font-bold text-[#000308] tracking-tight mb-2.5 flex items-center gap-2">
          <span className="material-symbols-outlined text-[#00696d] text-[20px]">info</span>
          <span>{t('details.practicalTips')}</span>
        </h3>

        <div className="flex flex-col gap-2">
          {practicalTipsList.map((tip, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <span className="material-symbols-outlined text-[#00696d] text-[16px] shrink-0 mt-0.5">
                check_circle
              </span>
              <p className="text-[12px] text-[#44474c] leading-snug">{tip}</p>
            </div>
          ))}
        </div>

        {destination.coordinates && (
          <div className="mt-3 pt-2.5 border-t border-[#e4e2df] flex items-center gap-2 text-[11px] text-[#74777d]">
            <span className="material-symbols-outlined text-[16px] text-[#00696d]">explore</span>
            <span>{t('details.gpsCoordinates')}: {destination.coordinates}</span>
          </div>
        )}

        {/* Opening Hours (Only displayed when verified) */}
        {destination.isOpeningHoursVerified && destination.openingHours && (
          <div className="mt-2.5 pt-2.5 border-t border-[#e4e2df] flex items-center gap-2 text-[11px] text-[#74777d]">
            <span className="material-symbols-outlined text-[16px] text-[#00696d]">schedule</span>
            <span>
              <strong className="text-[#0e1e2e]">{t('details.verifiedHours')}:</strong> {destination.openingHours}
            </span>
          </div>
        )}
      </div>

      {/* 7. Enhanced Dedicated Estimated Budget Section */}
      {(() => {
        const breakdown = destination.budgetBreakdown;
        const companions = itinerary?.travelersCount || 1;
        const displayTotalPerPerson = breakdown?.totalPerPerson || (destination.expectedCost.includes('/person') ? destination.expectedCost : `${destination.expectedCost}/person`);
        
        return (
          <div className="flex flex-col my-3 p-4 rounded-2xl bg-white shadow-xs border border-[#e4e2df]/80">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#00696d]/10 text-[#00696d] flex items-center justify-center">
                  <span className="material-symbols-outlined text-[18px]">payments</span>
                </div>
                <div>
                  <h3 className="text-[16px] font-bold text-[#000308] leading-tight">
                    {t('details.budgetCard.title')}
                  </h3>
                  <p className="text-[11px] text-[#74777d]">
                    {companions > 1
                      ? t('details.budgetCard.subGroup', { count: companions })
                      : t('details.budgetCard.subSingle')}
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#f5f3f0] text-[#74777d] text-[10px] font-bold uppercase tracking-wider">
                {t('details.budgetCard.badge')}
              </span>
            </div>

            {/* Clean, readable responsive rows */}
            <div className="flex flex-col divide-y divide-[#f0ede8] mt-1 text-[13px]">
              {/* Entrance fee */}
              <div className="flex items-center justify-between py-2.5 gap-3">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="material-symbols-outlined text-[16px] text-[#74777d] shrink-0">
                    confirmation_number
                  </span>
                  <span className="text-[#44474c] font-medium truncate">{t('details.budgetCard.entrance')}</span>
                  {breakdown?.isEntranceFeeVerified && (
                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-700 shrink-0">
                      {t('details.budgetCard.verified')}
                    </span>
                  )}
                </div>
                <span className="font-bold text-[#0e1e2e] text-right shrink-0">
                  {breakdown?.entranceFee || t('details.freeAccess')}
                </span>
              </div>

              {/* Transport */}
              <div className="flex items-center justify-between py-2.5 gap-3">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="material-symbols-outlined text-[16px] text-[#74777d] shrink-0">
                    directions_car
                  </span>
                  <span className="text-[#44474c] font-medium truncate">{t('details.budgetCard.transport')}</span>
                </div>
                <span className="font-bold text-[#0e1e2e] text-right shrink-0">
                  {breakdown?.transport || '$10 – $20 (Fuel / transit est.)'}
                </span>
              </div>

              {/* Meals */}
              <div className="flex items-center justify-between py-2.5 gap-3">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="material-symbols-outlined text-[16px] text-[#74777d] shrink-0">
                    restaurant
                  </span>
                  <span className="text-[#44474c] font-medium truncate">{t('details.budgetCard.meals')}</span>
                </div>
                <span className="font-bold text-[#0e1e2e] text-right shrink-0">
                  {breakdown?.meals || '$10 – $18/person'}
                </span>
              </div>

              {/* Accommodation */}
              <div className="flex items-center justify-between py-2.5 gap-3">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="material-symbols-outlined text-[16px] text-[#74777d] shrink-0">
                    bed
                  </span>
                  <span className="text-[#44474c] font-medium truncate">{t('details.budgetCard.accommodation')}</span>
                </div>
                <span className="font-bold text-[#0e1e2e] text-right shrink-0">
                  {breakdown?.accommodation || 'Day excursion / Guesthouse est.'}
                </span>
              </div>

              {/* Total estimated cost row */}
              <div className="flex items-center justify-between py-3 gap-3 bg-[#f5f3f0]/50 -mx-4 px-4 rounded-xl mt-1">
                <div className="flex flex-col min-w-0">
                  <span className="text-[13px] font-bold text-[#000308]">
                    {t('details.budgetCard.total')}
                  </span>
                  <span className="text-[10px] text-[#74777d]">
                    {breakdown?.isGroupEstimate ? t('details.budgetCard.groupEst') : t('details.budgetCard.perPersonEst')}
                  </span>
                </div>
                <div className="flex flex-col items-end shrink-0">
                  <span className="text-[16px] font-extrabold text-[#00696d]">
                    {displayTotalPerPerson}
                  </span>
                  {companions > 1 && (
                    <span className="text-[10px] text-[#74777d]">
                      ~${(parseInt(destination.expectedCost.replace(/\D+/g, '') || '25') * companions)} for {companions} people
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Budget advisory note */}
            <p className="text-[11px] text-[#74777d] mt-2.5 leading-snug">
              {breakdown?.notes || t('details.budgetCard.disclaimer')}
            </p>
          </div>
        );
      })()}

      {/* Sticky Bottom Action Bar */}
      <div className="sticky bottom-2 w-full mt-4 z-40">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3.5 rounded-2xl bg-white/95 backdrop-blur-xl shadow-xl border border-[#e4e2df]/80 gap-3">
          <div className="flex items-baseline justify-between sm:justify-start gap-2 pl-0.5">
            <span className="text-[11px] uppercase font-bold text-[#74777d]">
              {t('details.sticky.label')}
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-[17px] font-extrabold text-[#000308] tracking-tight">
                {destination.expectedCost}
              </span>
              <span className="text-[11px] text-[#74777d]">{t('details.sticky.perPerson')}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handlePlanToggle}
              className={`flex-1 sm:flex-none h-11 px-4 rounded-xl text-[13px] font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer whitespace-nowrap ${
                isPlanned
                  ? 'bg-[#94f2f7] text-[#007074]'
                  : 'bg-[#eae8e5] hover:bg-[#e4e2df] text-[#000308]'
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">
                {isPlanned ? 'done' : 'bookmark'}
              </span>
              <span>{isPlanned ? t('details.sticky.saved') : t('details.sticky.save')}</span>
            </button>

            <button
              type="button"
              onClick={onBack}
              className="flex-1 sm:flex-none h-11 px-5 rounded-xl bg-[#00696d] hover:bg-[#00696d]/90 text-white text-[13px] font-bold flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              <span>{t('details.sticky.backToRoute')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* AI Guide Drawer */}
      {aiDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-[#000308]/60 backdrop-blur-sm flex flex-col justify-end animate-fadeIn">
          <div className="bg-white rounded-t-3xl p-5 pb-8 flex flex-col space-y-4 max-w-lg mx-auto w-full shadow-2xl border-t border-[#00696d]/30">
            <div className="w-12 h-1 bg-[#c4c6cc]/60 rounded-full mx-auto"></div>

            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#00696d] flex items-center justify-center text-white">
                  <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                </div>
                <div>
                  <h3 className="text-[16px] font-bold text-[#000308]">
                    {t('drawer.title', { name: destination.name })}
                  </h3>
                  <span className="text-[12px] text-[#44474c]">
                    {t('drawer.subtitle')}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAiDrawerOpen(false)}
                className="w-8 h-8 rounded-full bg-[#efeeeb] flex items-center justify-center text-[#44474c] cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Quick Questions */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => handleAskPredefined('photography')}
                className="w-full text-left p-2.5 rounded-xl bg-[#efeeeb] hover:bg-[#00696d]/10 text-[12px] font-semibold text-[#000308] transition-colors flex items-center justify-between cursor-pointer"
              >
                <span>{t('drawer.q1')}</span>
                <span className="material-symbols-outlined text-[16px] text-[#00696d]">
                  arrow_forward_ios
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleAskPredefined('local')}
                className="w-full text-left p-2.5 rounded-xl bg-[#efeeeb] hover:bg-[#00696d]/10 text-[12px] font-semibold text-[#000308] transition-colors flex items-center justify-between cursor-pointer"
              >
                <span>{t('drawer.q2')}</span>
                <span className="material-symbols-outlined text-[16px] text-[#00696d]">
                  arrow_forward_ios
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleAskPredefined('roads')}
                className="w-full text-left p-2.5 rounded-xl bg-[#efeeeb] hover:bg-[#00696d]/10 text-[12px] font-semibold text-[#000308] transition-colors flex items-center justify-between cursor-pointer"
              >
                <span>{t('drawer.q3')}</span>
                <span className="material-symbols-outlined text-[16px] text-[#00696d]">
                  arrow_forward_ios
                </span>
              </button>
            </div>

            {/* Answer Display */}
            {aiAnswer && (
              <div className="p-3.5 rounded-xl bg-[#00696d]/10 border border-[#00696d]/20 text-[#000308] text-[13px] leading-relaxed animate-fadeIn">
                <div className="flex items-center gap-1.5 text-[#00696d] font-bold text-[11px] mb-1 uppercase">
                  <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
                  <span>{t('drawer.intel')}</span>
                </div>
                {aiAnswer}
              </div>
            )}

            {/* Custom Question Input */}
            <form onSubmit={handleAskCustom} className="flex gap-2 pt-1">
              <input
                type="text"
                value={customQuestion}
                onChange={(e) => setCustomQuestion(e.target.value)}
                placeholder={t('drawer.placeholder', { name: destination.name })}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#f5f3f0] border border-[#e4e2df] text-[13px] text-[#000308] focus:outline-none focus:border-[#00696d]"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-[#00696d] text-white text-[13px] font-bold hover:bg-[#00696d]/90 cursor-pointer"
              >
                {t('drawer.ask')}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
