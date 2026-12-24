export type TabType = 'home' | 'explore' | 'my-trip' | 'saved' | 'profile';

export type SubViewType = 'home' | 'planner' | 'my-trip' | 'explore' | 'details' | 'saved' | 'profile';

export interface DayActivity {
  icon: string;
  title: string;
  description: string;
}

export interface DayItinerary {
  dayNumber: number;
  location: string;
  subtitle: string;
  image: string;
  distanceTime: string;
  approxTravelTime: string;
  cost: string;
  dailyBudget: number;
  accommodation: string;
  transportation: string;
  activities: DayActivity[];
  expanded?: boolean;
  /** Knowledge-base place id (offline engine, or matched from an AI answer). */
  placeId?: string;
  lat?: number;
  lng?: number;
  /** Overnight stop added only to break up a long drive. */
  isTransit?: boolean;
  /** Place where the night is spent (none on the departure day). */
  stayPlaceId?: string;
  stayYurt?: boolean;
  /** How the traveller gets here from the previous night's place. */
  move?: DayMove;
}

export interface DayMove {
  fromId: string;
  toId: string;
  km: number;
  hours: number;
  flight?: boolean;
  /** Day trip from the base and back the same day. */
  roundTrip?: boolean;
  /** Rough price of a car with driver for this leg, in the trip currency. */
  driverPrice?: string;
}

export interface DestinationDetail {
  id: number;
  name: string;
  nativeName?: string;
  region: string;
  statusBadge?: string;
  altitude: string;
  season: string;
  duration: string;
  expectedCost: string;
  description: string;
  coverImage: string;
  gallery: string[];
  guideTips: {
    photoTip: string;
    localTip: string;
  };
  curatedExperiences: {
    title: string;
    duration: string;
    description: string;
    tags: string[];
    image: string;
    icon?: string;
  }[];
  practicalInfo: {
    roadAccess: string;
    connectivity: string;
  };
  coordinates: string;
  // Factual verification fields (only shown when verified)
  rating?: number;
  reviewCount?: number;
  isRatingVerified?: boolean;
  openingHours?: string;
  isOpeningHoursVerified?: boolean;
  // Dynamic fields from Gemini & active itinerary context
  topThingsToSee?: string[];
  howToGetThere?: string;
  approxTravelTimeAndDistance?: string;
  safetyAndRoadNotes?: string;
  practicalTips?: string[];
  photoViewpointIdeas?: string;
  bestTimeToVisit?: string;
  previousStop?: string;
  dayNumber?: number;
  isAiEnhanced?: boolean;
  budgetBreakdown?: DestinationBudgetBreakdown;
}

export interface DestinationBudgetBreakdown {
  entranceFee?: string;
  isEntranceFeeVerified?: boolean;
  transport?: string;
  meals?: string;
  accommodation?: string;
  totalPerPerson?: string;
  totalGroup?: string;
  isGroupEstimate?: boolean;
  notes?: string;
}

export interface MapStop {
  id: number;
  name: string;
  region: string;
  coordinates: { x: number; y: number };
  duration: string;
  cost: string;
  altitude: string;
  bestSeason: string;
  description: string;
  image: string;
  gallery: string[];
  badges: string[];
}

export interface RegionCard {
  id: string;
  name: string;
  tag: string;
  altitude: string;
  rating: number;
  image: string;
  description: string;
  stopId?: number;
}

export interface CuratedTrip {
  id: string;
  title: string;
  category: string;
  days: number;
  rating: number;
  reviewsCount: number;
  pricePerPerson: number;
  routeSummary: string;
  highlights: string;
  maxAlt?: string;
  stayType?: string;
  badge?: string;
}

export interface PlannerFormState {
  duration: string;
  daysCount: number;
  startingLocation: string;
  budgetTier: string;
  budgetAmount?: number;
  currency?: string;
  isCustomBudget?: boolean;
  interests: string[];
  travelCompanions: string;
  companionsCount: number;
  preferredTransportation: string;
  travelStyle: string;
  /** Month of travel, 1–12 (affects which mountain places are open). */
  travelMonth?: number;
  modifiers?: TripModifiers;
  /** Place ids the route must visit. */
  mustInclude?: string[];
}

export interface TripModifiers {
  cheaper?: boolean;
  lessDrive?: boolean;
  adventure?: boolean;
  food?: boolean;
  yurt?: boolean;
  nature?: boolean;
}

export interface GeneratedItinerary {
  id: string;
  title: string;
  badge: string;
  routeSummary: string;
  durationDays: number;
  travelers: string;
  travelersCount: number;
  travelStyle: string;
  totalDistance: string;
  totalBudget: number;
  currency?: string;
  budgetWarning?: string;
  perPersonBudget: number;
  transportationSummary: string;
  usefulTravelTips?: string[];
  isAiGenerated?: boolean;
  isCustomBudget?: boolean;
  days: DayItinerary[];
  /** Planner input, kept so the trip can be re-planned (modifiers, language switch). */
  params?: PlannerFormState;
  source?: 'offline' | 'ai';
  /** Offline planner version that produced the trip. */
  engine?: number;
  language?: 'en' | 'ru' | 'ky';
  createdAt?: number;
  /** Road geometry for the map (places and junctions along the way). */
  path?: { lat: number; lng: number }[];
  /** One-line explanation of why these stops were chosen. */
  whyThisRoute?: string;
}
