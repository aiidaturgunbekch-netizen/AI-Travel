import type { Language } from '../i18n';
import type { DayItinerary, GeneratedItinerary, PlannerFormState } from '../types';
import { findPlaceByName } from '../data/places';
import { findCoordinates } from '../utils/gazetteer';
import { formatCurrencyAmount } from '../utils/currencyUtils';

const BASE: string = ((import.meta as any).env?.BASE_URL as string | undefined) ?? '/';
export const FALLBACK_IMAGE = `${BASE}img/homeHeroAlaKul.webp`;

const str = (v: unknown, fallback = '') => (typeof v === 'string' && v.trim() ? v.trim() : fallback);

/** Converts the Gemini JSON answer into the app's itinerary shape, matching places to the knowledge base. */
export function transformGeminiItinerary(data: any, params: PlannerFormState, lang: Language): GeneratedItinerary {
  const people = Math.max(1, params.companionsCount || 2);
  const rawDays: any[] = Array.isArray(data?.days) ? data.days : [];
  const daysCount = rawDays.length || params.daysCount || 5;
  const currency = str(data?.currency, params.currency || 'USD').toUpperCase();
  const totalBudget = Math.max(0, Math.round(Number(data?.totalEstimatedBudget) || 0));

  const days: DayItinerary[] = rawDays.map((day, idx) => {
    const name = str(day?.destinationName, `#${idx + 1}`);
    const place = findPlaceByName(name);
    const coords = place ? { lat: place.lat, lng: place.lng } : findCoordinates(name);
    const cost = Math.max(0, Math.round(Number(day?.estimatedDailyCost) || totalBudget / daysCount || 0));
    const travel = str(day?.estimatedTravelTime);
    return {
      dayNumber: Number(day?.dayNumber) || idx + 1,
      location: name,
      subtitle: str(day?.subtitle, place?.tagline[lang] ?? ''),
      image: place?.image || FALLBACK_IMAGE,
      distanceTime: travel,
      approxTravelTime: travel,
      cost: `~${formatCurrencyAmount(cost, currency)}`,
      dailyBudget: cost,
      accommodation: str(day?.accommodationSuggestion, place?.stays.comfort[lang] ?? ''),
      transportation: str(day?.transportation),
      activities: Array.isArray(day?.activities)
        ? day.activities.slice(0, 5).map((a: any) => ({
            icon: str(a?.icon, 'explore'),
            title: str(a?.title),
            description: str(a?.description),
          }))
        : [],
      expanded: idx === 0,
      placeId: place?.id,
      lat: coords?.lat,
      lng: coords?.lng,
    };
  });

  const total = totalBudget || days.reduce((s, d) => s + d.dailyBudget, 0);
  return {
    id: `ai-${Date.now().toString(36)}`,
    title: str(data?.tripTitle, `${daysCount}`),
    badge: '',
    routeSummary: str(data?.summary, days.map((d) => d.location).join(' → ')),
    durationDays: daysCount,
    travelers: String(people),
    travelersCount: people,
    travelStyle: params.travelStyle,
    totalDistance: str(data?.totalDistance, '—'),
    totalBudget: total,
    currency,
    budgetWarning: str(data?.budgetWarning) || undefined,
    perPersonBudget: Math.round(total / people),
    transportationSummary: params.preferredTransportation,
    usefulTravelTips: Array.isArray(data?.usefulTravelTips) ? data.usefulTravelTips.filter((t: unknown) => typeof t === 'string').slice(0, 7) : [],
    isAiGenerated: true,
    isCustomBudget: params.isCustomBudget,
    days,
    params,
    source: 'ai',
    language: lang,
    createdAt: Date.now(),
  };
}
