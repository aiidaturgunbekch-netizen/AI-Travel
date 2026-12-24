import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  app.use(express.json());

  // Server-side Gemini AI client initialization
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  // Health check endpoint
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      hasApiKey: Boolean(process.env.GEMINI_API_KEY),
      product: 'AI Travel Kyrgyzstan',
    });
  });

  // Model configuration
  const PRIMARY_MODEL = 'gemini-3.8-flash';
  const FALLBACK_MODELS = ['gemini-3.1-flash-lite', 'gemini-flash-latest'];

  // Helper to detect temporary / transient 503 / UNAVAILABLE / overloaded errors
  function isTransientError(err: any): boolean {
    if (!err) return false;
    const status = err.status || err.statusCode || err.code;
    if (status === 503 || status === 429 || status === 'UNAVAILABLE' || status === 'RESOURCE_EXHAUSTED') {
      return true;
    }
    const msg = String(err.message || err.error || err || '').toLowerCase();
    return (
      msg.includes('503') ||
      msg.includes('unavailable') ||
      msg.includes('overload') ||
      msg.includes('high demand') ||
      msg.includes('temporarily') ||
      msg.includes('resource_exhausted') ||
      msg.includes('rate limit') ||
      msg.includes('timeout') ||
      msg.includes('fetch failed')
    );
  }

  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  // POST /api/itinerary/generate endpoint
  app.post('/api/itinerary/generate', async (req, res) => {
    try {
      const {
        startingLocation = 'Bishkek',
        daysCount = 5,
        travelCompanions = 'Couple (2 Travelers)',
        companionsCount = 2,
        budgetTier = 'Comfort Alpine ($420)',
        budgetAmount = 420,
        currency = 'USD',
        interests = ['Mountains', 'Lakes', 'Hiking', 'Adventure'],
        preferredTransportation = 'Car (4x4 Rental)',
        travelStyle = 'Comfort',
        language = 'ru',
        simulateScenario,
      } = req.body || {};

      const testScenario = (req.headers['x-simulate-scenario'] as string) || simulateScenario;

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
          success: false,
          error: 'GEMINI_API_KEY is not configured on the server. Please check the Secrets panel in AI Studio.',
        });
      }

      const langCode = String(language || 'ru').toLowerCase();
      const languageInstruction =
        langCode === 'ky' || langCode === 'kg'
          ? 'CRITICAL LANGUAGE REQUIREMENT: Output ALL user-facing text (tripTitle, summary, budgetWarning, usefulTravelTips, day subtitles, activity titles, descriptions, accommodation descriptions) strictly in Kyrgyz language (Кыргыз тилинде). Preserve geographical proper place names (e.g., Ысык-Көл, Ала-Арча, Соң-Көл, Каракол, Жети-Өгүз, Бөкөнбаев).'
          : langCode === 'en'
          ? 'CRITICAL LANGUAGE REQUIREMENT: Output ALL user-facing text (tripTitle, summary, budgetWarning, usefulTravelTips, day subtitles, activity titles, descriptions, accommodation descriptions) strictly in English language. Preserve geographical proper place names.'
          : 'CRITICAL LANGUAGE REQUIREMENT: Output ALL user-facing text (tripTitle, summary, budgetWarning, usefulTravelTips, day subtitles, activity titles, descriptions, accommodation descriptions) strictly in Russian language (на русском языке). Preserve geographical proper place names.';

      const formattedInterests = Array.isArray(interests) ? interests.join(', ') : interests;
      const targetCurrency = String(currency || 'USD').toUpperCase();
      const targetBudget = Math.max(1, Number(budgetAmount) || 420);

      const systemInstruction = `You are a master expedition and travel planning expert specialized exclusively in Kyrgyzstan (Kyrgyz Republic).
You construct realistic, geographically accurate, and culturally authentic travel itineraries within Kyrgyzstan.
${languageInstruction}

Strict Travel Planning & Budget Rules:
1. Target Budget: The traveler has set an exact target budget of ${targetBudget} ${targetCurrency} total for ${companionsCount} travelers over ${daysCount} days.
2. CRITICAL BUDGET CONSTRAINT: The 'totalEstimatedBudget' must NOT exceed the user's custom budget of ${targetBudget} ${targetCurrency} unless physically impossible for minimal basic transportation and meals.
3. If the target budget is tight or unrealistic for the chosen trip duration (${targetBudget} ${targetCurrency} for ${daysCount} days with ${companionsCount} people), provide a clear, practical advisory in 'budgetWarning' detailing how to make it feasible (e.g. recommending shared marshrutkas, hostel dorms, self-cooking) or explaining the realistic minimum cost. If the budget is well-suited or comfortable, provide a reassuring note in 'budgetWarning'.
4. Ensure 'estimatedDailyCost' for each day reflects the daily spending in ${targetCurrency} such that their sum aligns with 'totalEstimatedBudget'.
5. Prefer realistic routes within Kyrgyzstan. Avoid impossible travel distances on the same day (mountain roads typically average 40–50 km/h due to topography).
6. Consider the traveler's chosen transportation: ${preferredTransportation}.
7. Match destinations and activities directly to their interests: ${formattedInterests}.
8. Exactly match the requested number of days (${daysCount} days). Plan Day 1 through Day ${daysCount} starting from ${startingLocation}.
9. Do NOT invent live prices, hotel availability, weather, road conditions, or real-time transit telemetry. Clearly label estimates as estimates.
10. Suggest realistic accommodations suited to their budget and style (e.g. felt yurt camps near Song-Kul or Issyk-Kul south shore, family homestays in Bokonbaevo or Tamga, boutique hotels or guesthouses in Bishkek or Karakol).
11. Return clean, structured JSON strictly adhering to the specified schema with currency code '${targetCurrency}'.`;

      const userPrompt = `Create a realistic personalized travel itinerary for Kyrgyzstan with the following traveler preferences:
- Starting Point: ${startingLocation}
- Trip Duration: ${daysCount} days
- Party: ${travelCompanions} (${companionsCount} traveler${companionsCount > 1 ? 's' : ''})
- Target Budget: ${targetBudget} ${targetCurrency} total for all travelers
- Preferred Currency: ${targetCurrency}
- Travel Style: ${travelStyle}
- Preferred Transportation: ${preferredTransportation}
- Travel Interests: ${formattedInterests}

Generate Day 1 to Day ${daysCount} in a logical geographic route with destinations, transportation, realistic drive times, daily budget estimates in ${targetCurrency}, accommodation recommendations, activities, practical Kyrgyz travel tips, and a budget feasibility analysis.`;

      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          tripTitle: {
            type: Type.STRING,
            description: "Inspiring title for the trip (e.g. '5-Day Classic Kyrgyz Alpine Circuit')",
          },
          summary: {
            type: Type.STRING,
            description: "Route summary with arrows (e.g. 'Bishkek → Ala-Archa → Issyk-Kul → Karakol → Jeti-Oguz')",
          },
          totalEstimatedBudget: {
            type: Type.NUMBER,
            description: "Total estimated budget in the requested currency for all travelers combined. Must not exceed user's budget unless physically impossible.",
          },
          currency: {
            type: Type.STRING,
            description: "Currency code matching user's requested currency (e.g. 'USD', 'KGS', 'EUR', 'RUB')",
          },
          budgetWarning: {
            type: Type.STRING,
            description: "Practical budget feasibility analysis. If budget is tight, clearly warn the user and explain how to make it work (e.g. public marshrutkas, hostel dorms, self-cooking) or state realistic minimum cost; if comfortable, note feasibility.",
          },
          totalDistance: {
            type: Type.STRING,
            description: "Estimated total route distance (e.g. '~540 km')",
          },
          usefulTravelTips: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "3 to 5 practical travel tips for Kyrgyzstan (cash, altitude acclimation, packing, culture)",
          },
          days: {
            type: Type.ARRAY,
            description: "Day-by-day itinerary matching the requested duration",
            items: {
              type: Type.OBJECT,
              properties: {
                dayNumber: {
                  type: Type.INTEGER,
                  description: "Day number starting from 1",
                },
                destinationName: {
                  type: Type.STRING,
                  description: "Main destination or stop for the day (e.g. 'Bishkek', 'Ala-Archa National Park', 'Issyk-Kul (South Shore)', 'Karakol', 'Jeti-Oguz Gorge')",
                },
                subtitle: {
                  type: Type.STRING,
                  description: "Short thematic description of the day's highlights",
                },
                transportation: {
                  type: Type.STRING,
                  description: "Transportation mode used this day with context",
                },
                estimatedTravelTime: {
                  type: Type.STRING,
                  description: "Approximate travel time and distance for this day (e.g. '1.5 hrs (~45 km)')",
                },
                estimatedDailyCost: {
                  type: Type.NUMBER,
                  description: `Estimated daily cost in ${targetCurrency} for meals, entrance, and local transit`,
                },
                accommodationSuggestion: {
                  type: Type.STRING,
                  description: "Realistic accommodation suggestion (e.g. 'Lakeside felt yurt camp in Bokonbaevo')",
                },
                activities: {
                  type: Type.ARRAY,
                  description: "2 to 4 activities for this day",
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      icon: {
                        type: Type.STRING,
                        description: "Material symbol icon name (landscape, hiking, water, temple_buddhist, directions_car, photo_camera, cabin, restaurant, flag, star)",
                      },
                      title: {
                        type: Type.STRING,
                        description: "Activity title",
                      },
                      description: {
                        type: Type.STRING,
                        description: "Descriptive detail of the activity",
                      },
                    },
                    required: ['title', 'description'],
                  },
                },
              },
              required: [
                'dayNumber',
                'destinationName',
                'subtitle',
                'transportation',
                'estimatedTravelTime',
                'estimatedDailyCost',
                'accommodationSuggestion',
                'activities',
              ],
            },
          },
        },
        required: [
          'tripTitle',
          'summary',
          'totalEstimatedBudget',
          'currency',
          'days',
        ],
      };

      // Helper function to call a model with exponential backoff retry (up to maxRetries)
      const callModelWithRetry = async (
        modelName: string,
        maxRetries: number
      ): Promise<{ text: string; modelUsed: string; attempts: number }> => {
        let attempts = 0;
        let lastErr: any = null;

        while (attempts <= maxRetries) {
          attempts++;
          const retryCount = attempts - 1;

          // Simulation logic for scenarios B, C, D
          if (testScenario === 'B') {
            // Scenario B: Primary Gemini returns 503 on first try, then succeeds on retry
            if (modelName === PRIMARY_MODEL && attempts === 1) {
              console.warn(`[Gemini Engine] [Simulation B] Model '${modelName}' returned 503 UNAVAILABLE on attempt ${attempts}.`);
              lastErr = new Error('503 UNAVAILABLE: The model is overloaded. Please try again later.');
              const backoffMs = Math.min(1000 * Math.pow(2, retryCount), 4000);
              console.log(`[Gemini Engine] Backing off for ${backoffMs}ms before retry ${attempts}/${maxRetries}...`);
              await sleep(backoffMs);
              continue;
            }
          } else if (testScenario === 'C') {
            // Scenario C: Primary Gemini remains unavailable across all retries, so fallback model takes over
            if (modelName === PRIMARY_MODEL) {
              console.warn(`[Gemini Engine] [Simulation C] Primary model '${modelName}' returned 503 UNAVAILABLE on attempt ${attempts}.`);
              lastErr = new Error('503 UNAVAILABLE: gemini-3.8-flash high demand.');
              if (attempts <= maxRetries) {
                const backoffMs = Math.min(500 * Math.pow(2, retryCount), 2000);
                console.log(`[Gemini Engine] Backing off for ${backoffMs}ms before retry ${attempts}/${maxRetries}...`);
                await sleep(backoffMs);
                continue;
              } else {
                throw lastErr;
              }
            }
          } else if (testScenario === 'D') {
            // Scenario D: Both models fail
            console.warn(`[Gemini Engine] [Simulation D] Model '${modelName}' returned 503 UNAVAILABLE on attempt ${attempts}.`);
            lastErr = new Error('503 UNAVAILABLE: High demand across all clusters.');
            if (attempts <= maxRetries) {
              const backoffMs = Math.min(300 * Math.pow(2, retryCount), 1000);
              await sleep(backoffMs);
              continue;
            } else {
              throw lastErr;
            }
          }

          try {
            console.log(`[Gemini Engine] Executing model '${modelName}' (attempt ${attempts}/${maxRetries + 1})...`);
            const response = await ai.models.generateContent({
              model: modelName,
              contents: userPrompt,
              config: {
                systemInstruction,
                responseMimeType: 'application/json',
                responseSchema,
              },
            });

            if (!response?.text) {
              throw new Error('Gemini returned an empty response body.');
            }

            console.log(`[Gemini Engine] ✓ Model '${modelName}' completed successfully on attempt ${attempts}.`);
            return {
              text: response.text,
              modelUsed: modelName,
              attempts,
            };
          } catch (modelErr: any) {
            lastErr = modelErr;
            const isTransient = isTransientError(modelErr);
            console.warn(
              `[Gemini Engine] Model '${modelName}' attempt ${attempts} failed: ${modelErr.message || modelErr} (transient: ${isTransient})`
            );

            if (isTransient && attempts <= maxRetries) {
              // Exponential backoff: 1000ms * 2^(retryCount) + jitter
              const backoffMs = Math.min(1000 * Math.pow(2, retryCount), 5000) + Math.floor(Math.random() * 200);
              console.log(
                `[Gemini Engine] Waiting ${backoffMs}ms before retry ${attempts}/${maxRetries}...`
              );
              await sleep(backoffMs);
            } else {
              // Fatal error or exhausted retries
              break;
            }
          }
        }

        throw lastErr;
      };

      let executionResult: { text: string; modelUsed: string; attempts: number } | null = null;
      let primaryFailure: any = null;

      // 1. Primary Model: gemini-3.8-flash with maximum 3 retries (1 initial + 3 retries)
      try {
        executionResult = await callModelWithRetry(PRIMARY_MODEL, 3);
      } catch (err: any) {
        primaryFailure = err;
        console.warn(
          `[Gemini Engine] Primary model '${PRIMARY_MODEL}' remained unavailable after 3 retries: ${err.message}. Initiating fallback model...`
        );
      }

      // 2. Fallback Model: if Primary model fails, try supported fallback models with exact same user prompt & parameters
      if (!executionResult) {
        for (const fallbackModel of FALLBACK_MODELS) {
          try {
            console.log(`[Gemini Engine] Engaging fallback model '${fallbackModel}' with identical preferences...`);
            executionResult = await callModelWithRetry(fallbackModel, 2);
            if (executionResult) {
              console.log(
                `[Gemini Engine] ✓ Fallback model '${fallbackModel}' successfully generated the itinerary.`
              );
              break;
            }
          } catch (fbErr: any) {
            console.warn(`[Gemini Engine] Fallback model '${fallbackModel}' failed: ${fbErr.message}`);
          }
        }
      }

      // 3. If both primary and fallback models fail
      if (!executionResult) {
        console.error(
          '[Gemini Engine] Both primary and fallback models failed to generate itinerary. Returning friendly status to user.'
        );
        return res.status(503).json({
          success: false,
          error: 'AI itinerary generation is temporarily busy. Please try again in a few minutes.',
          code: 'TEMPORARILY_BUSY',
        });
      }

      const parsedItinerary = JSON.parse(executionResult.text);

      return res.status(200).json({
        success: true,
        itinerary: parsedItinerary,
        source: 'gemini',
        model: executionResult.modelUsed,
        attempts: executionResult.attempts,
      });
    } catch (err: any) {
      console.error('Server Gemini generation unexpected error:', err.message || err);
      // Clean, sanitized friendly error message. Never expose raw API keys or internal stack traces to the user.
      return res.status(503).json({
        success: false,
        error: 'AI itinerary generation is temporarily busy. Please try again in a few minutes.',
        code: 'TEMPORARILY_BUSY',
      });
    }
  });

  // In-memory cache for dynamic destination details
  const destinationDetailsCache = new Map<string, any>();

  // POST /api/destination/details endpoint
  app.post('/api/destination/details', async (req, res) => {
    try {
      const {
        destinationName,
        region = '',
        dayNumber = 1,
        previousStop = '',
        transportation = 'Car (4x4 Rental)',
        travelStyle = 'Comfort',
        currency = 'USD',
        budgetAmount = 60,
        existingSubtitle = '',
        language = 'ru',
      } = req.body || {};

      if (!destinationName || typeof destinationName !== 'string') {
        return res.status(400).json({ success: false, error: 'destinationName is required' });
      }

      const langCode = String(language || 'ru').toLowerCase();
      const cacheKey = `${destinationName.toLowerCase().trim()}__${langCode}`;
      if (destinationDetailsCache.has(cacheKey)) {
        return res.json({
          success: true,
          details: destinationDetailsCache.get(cacheKey),
          cached: true,
        });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.json({
          success: true,
          details: null,
          message: 'No GEMINI_API_KEY configured, using local destination dataset',
        });
      }

      const langInstruction =
        langCode === 'ky' || langCode === 'kg'
          ? 'CRITICAL LANGUAGE REQUIREMENT: Output ALL text (overview, topThingsToSee, recommendedActivities title and description, recommendedDuration, howToGetThere, approxTravelTimeAndDistance, practicalTips, bestTimeToVisit, safetyAndRoadNotes, photoViewpointIdeas) in Kyrgyz language (Кыргыз тилинде). Keep geographic proper names accurate.'
          : langCode === 'en'
          ? 'CRITICAL LANGUAGE REQUIREMENT: Output ALL text (overview, topThingsToSee, recommendedActivities title and description, recommendedDuration, howToGetThere, approxTravelTimeAndDistance, practicalTips, bestTimeToVisit, safetyAndRoadNotes, photoViewpointIdeas) in English language.'
          : 'CRITICAL LANGUAGE REQUIREMENT: Output ALL text (overview, topThingsToSee, recommendedActivities title and description, recommendedDuration, howToGetThere, approxTravelTimeAndDistance, practicalTips, bestTimeToVisit, safetyAndRoadNotes, photoViewpointIdeas) in Russian language (на русском языке).';

      const prompt = `You are a Kyrgyzstan expedition and cultural travel expert.
${langInstruction}
Provide comprehensive, authentic, destination-specific details for the following place in Kyrgyzstan:
Destination: "${destinationName}"
${previousStop ? `Previous Stop on itinerary: "${previousStop}"` : ''}
${region ? `Region: "${region}"` : ''}
Itinerary Day: Day ${dayNumber}
Transportation chosen by traveler: "${transportation}"
Travel Style: "${travelStyle}"
Target Currency: "${currency}"
${existingSubtitle ? `Context: "${existingSubtitle}"` : ''}

Generate rich, highly specific details for this EXACT place in Kyrgyzstan.
Strict Requirements:
1. Destination name: Clean canonical name of the destination
2. Region: Province/valley in Kyrgyzstan (e.g. Issyk-Kul Province, Chuy Province, Naryn Region, Osh Province, Jalal-Abad)
3. Overview: 2-3 sentences explaining why this exact place is worth visiting, its unique landscape or history
4. Top things to see: 3 to 5 specific sights, rock formations, monuments, or viewpoints at this location
5. Recommended activities: 3 to 4 distinct activities at this place with title, duration, description, tags, and icon (Material symbol name like 'hiking', 'landscape', 'photo_camera', 'storefront', 'history_edu', 'temple_buddhist', 'directions_car')
6. Recommended duration: e.g. "Full Day", "2–3 Hours", "Half Day", "Overnight Yurt Stay"
7. Estimated local expenses & budget breakdown:
   - entranceFee: Known checkpoint or entrance fee if verified (e.g. '~700 KGS (~$8) / vehicle' for Ala-Archa, or 'Free access' / 'None'), or note if free.
   - transport: Local transport or fuel estimate for this day in ${currency}.
   - meals: Approximate dining and tea estimate in ${currency} per person.
   - accommodation: Stay estimate if overnight, or 'Day excursion' if day trip.
   - totalPerPerson: Concise estimate per person (e.g. '$25–$35/person').
   - totalGroup: Total estimate for the group in ${currency}.
   - Do NOT invent official fees or present estimates as official prices. Clearly state approximate estimates.
8. How to get there from ${previousStop || 'previous stop'}: Specific road/highway route advice from ${previousStop || 'the previous stop'} using ${transportation}
9. Approximate travel time and distance: Realistic travel time and distance (e.g. "140 km • ~2.5 hrs drive")
10. Practical travel tips: 3 to 4 specific tips (cash in KGS som, sturdy footwear, yurt etiquette, packing)
11. Best time to visit: Season, weather window, best months
12. Safety and road conditions: Exact road surface, mountain passes, cellular coverage, seasonal warnings
13. Suggested photo and viewpoint ideas: Specific scenic viewpoints, photography tips, and optimal light hours
14. Altitude: Approximate elevation in meters (e.g. "2,250 m")
15. Coordinates: Approximate GPS coordinates (e.g. "42.1528° N, 76.9942° E")

Return clean, structured JSON strictly adhering to the schema.`;

      const destinationSchema = {
        type: Type.OBJECT,
        properties: {
          destinationName: { type: Type.STRING },
          nativeName: { type: Type.STRING, description: 'Cyrillic/Kyrgyz or Russian local name' },
          region: { type: Type.STRING },
          overview: { type: Type.STRING },
          altitude: { type: Type.STRING },
          coordinates: { type: Type.STRING },
          recommendedDuration: { type: Type.STRING },
          estimatedExpenses: { type: Type.STRING },
          budgetBreakdown: {
            type: Type.OBJECT,
            properties: {
              entranceFee: { type: Type.STRING },
              isEntranceFeeVerified: { type: Type.BOOLEAN },
              transport: { type: Type.STRING },
              meals: { type: Type.STRING },
              accommodation: { type: Type.STRING },
              totalPerPerson: { type: Type.STRING },
              totalGroup: { type: Type.STRING },
              notes: { type: Type.STRING },
            },
          },
          howToGetThere: { type: Type.STRING },
          approxTravelTimeAndDistance: { type: Type.STRING },
          bestTimeToVisit: { type: Type.STRING },
          safetyAndRoadNotes: { type: Type.STRING },
          photoViewpointIdeas: { type: Type.STRING },
          topThingsToSee: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          practicalTips: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          recommendedActivities: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                duration: { type: Type.STRING },
                description: { type: Type.STRING },
                tags: { type: Type.ARRAY, items: { type: Type.STRING } },
                icon: { type: Type.STRING },
              },
              required: ['title', 'duration', 'description'],
            },
          },
        },
        required: [
          'destinationName',
          'region',
          'overview',
          'topThingsToSee',
          'recommendedActivities',
          'recommendedDuration',
          'estimatedExpenses',
          'howToGetThere',
          'approxTravelTimeAndDistance',
          'practicalTips',
          'bestTimeToVisit',
          'safetyAndRoadNotes',
          'photoViewpointIdeas',
        ],
      };

      // Try primary model then fallback models
      const modelsToTry = [PRIMARY_MODEL, ...FALLBACK_MODELS];
      let resultDetails: any = null;

      for (const modelName of modelsToTry) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: destinationSchema,
              temperature: 0.2,
            },
          });

          if (response.text) {
            resultDetails = JSON.parse(response.text);
            destinationDetailsCache.set(cacheKey, resultDetails);
            break;
          }
        } catch (modelErr: any) {
          console.warn(`Destination details generation with ${modelName} encountered error:`, modelErr.message);
        }
      }

      if (resultDetails) {
        return res.json({
          success: true,
          details: resultDetails,
        });
      }

      return res.json({
        success: true,
        details: null,
        message: 'Could not generate dynamic details with Gemini, falling back to local dataset',
      });
    } catch (err: any) {
      console.warn('Destination details route error:', err.message || err);
      return res.json({
        success: true,
        details: null,
        message: 'Using local destination data',
      });
    }
  });

  // In-memory cache for geocoded locations to minimize quota consumption
  const geocodeCache = new Map<string, { lat: number; lng: number; formattedAddress: string; found: boolean }>();

  // Maps Configuration Endpoint
  app.get('/api/maps/config', (_req, res) => {
    const mapsKey = process.env.VITE_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY || '';
    res.json({
      hasKey: Boolean(mapsKey),
      apiKey: mapsKey,
    });
  });

  // Maps Geocoding Proxy Endpoint
  app.post('/api/maps/geocode', async (req, res) => {
    try {
      const mapsKey = process.env.VITE_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY;
      if (!mapsKey) {
        return res.status(503).json({
          success: false,
          error: 'Google Maps API key is not configured on the server.',
        });
      }

      const { destinations = [] } = req.body || {};
      if (!Array.isArray(destinations) || destinations.length === 0) {
        return res.status(400).json({ success: false, error: 'Destinations array is required.' });
      }

      const results: Array<{
        name: string;
        lat?: number;
        lng?: number;
        formattedAddress?: string;
        found: boolean;
        warning?: string;
      }> = [];

      for (const dest of destinations) {
        const rawName = String(dest || '').trim();
        if (!rawName) continue;

        // Check in-memory cache first
        const cacheKey = rawName.toLowerCase();
        if (geocodeCache.has(cacheKey)) {
          const cached = geocodeCache.get(cacheKey)!;
          results.push({ name: rawName, ...cached });
          continue;
        }

        // Clean name for high-accuracy geocoding in Kyrgyzstan
        const cleanedQuery = rawName
          .replace(/\b(day\s*\d+|return\s*via|and\s*arrival|departure\s*transfer)\b/gi, '')
          .replace(/[()]/g, '')
          .trim();

        const searchQuery = `${cleanedQuery}, Kyrgyzstan`;

        try {
          const geoUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
            searchQuery
          )}&key=${mapsKey}`;

          const geoRes = await fetch(geoUrl);
          const geoData: any = await geoRes.json();

          if (geoData.status === 'OK' && geoData.results?.length > 0) {
            const first = geoData.results[0];
            const loc = first.geometry?.location;

            // Verify coordinate roughly sits in or near Central Asia / Kyrgyzstan (lat 39–44, lng 69–81)
            const isValidKyrgyzstanCoord =
              loc &&
              typeof loc.lat === 'number' &&
              typeof loc.lng === 'number' &&
              loc.lat >= 39.0 &&
              loc.lat <= 44.5 &&
              loc.lng >= 68.0 &&
              loc.lng <= 81.5;

            if (isValidKyrgyzstanCoord) {
              const item = {
                lat: loc.lat,
                lng: loc.lng,
                formattedAddress: first.formatted_address || rawName,
                found: true,
              };
              geocodeCache.set(cacheKey, item);
              results.push({ name: rawName, ...item });
            } else {
              // Location out of region or uncertain
              results.push({
                name: rawName,
                found: false,
                warning: `Could not pinpoint precise coordinates for "${rawName}" in Kyrgyzstan.`,
              });
            }
          } else {
            results.push({
              name: rawName,
              found: false,
              warning: `Could not resolve "${rawName}" via Google Maps Geocoding.`,
            });
          }
        } catch (fetchErr: any) {
          console.warn(`Geocoding error for ${rawName}:`, fetchErr.message);
          results.push({
            name: rawName,
            found: false,
            warning: `Geocoding lookup temporarily unavailable for "${rawName}".`,
          });
        }
      }

      return res.json({
        success: true,
        results,
      });
    } catch (err: any) {
      console.error('Geocode batch error:', err);
      return res.status(500).json({
        success: false,
        error: 'Failed to geocode itinerary destinations.',
      });
    }
  });

  // Maps Routes API Proxy Endpoint
  app.post('/api/maps/route', async (req, res) => {
    try {
      const mapsKey = process.env.VITE_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY;
      if (!mapsKey) {
        return res.status(503).json({
          success: false,
          error: 'Google Maps API key is not configured on the server.',
        });
      }

      const { waypoints = [], travelMode = 'DRIVE' } = req.body || {};
      if (!Array.isArray(waypoints) || waypoints.length < 2) {
        return res.status(400).json({ success: false, error: 'At least 2 waypoints are required.' });
      }

      const origin = waypoints[0];
      const destination = waypoints[waypoints.length - 1];
      const intermediates = waypoints.slice(1, waypoints.length - 1).map((w: any) => ({
        location: { latLng: { latitude: w.lat, longitude: w.lng } },
      }));

      // Direct call to Routes API REST endpoint
      const routesUrl = 'https://routes.googleapis.com/directions/v2:computeRoutes';
      const bodyPayload = {
        origin: { location: { latLng: { latitude: origin.lat, longitude: origin.lng } } },
        destination: { location: { latLng: { latitude: destination.lat, longitude: destination.lng } } },
        intermediates,
        travelMode: travelMode === 'TRANSIT' ? 'TRANSIT' : 'DRIVE',
        routingPreference: 'TRAFFIC_UNAWARE',
      };

      const routeRes = await fetch(routesUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': mapsKey,
          'X-Goog-FieldMask': 'routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline',
        },
        body: JSON.stringify(bodyPayload),
      });

      const routeData: any = await routeRes.json();
      if (routeData.routes && routeData.routes.length > 0) {
        const bestRoute = routeData.routes[0];
        return res.json({
          success: true,
          distanceMeters: bestRoute.distanceMeters,
          duration: bestRoute.duration,
          encodedPolyline: bestRoute.polyline?.encodedPolyline || '',
        });
      }

      return res.json({
        success: false,
        fallbackPoints: waypoints,
        message: 'No single road route found across mountain passes; rendering direct segments.',
      });
    } catch (err: any) {
      console.warn('Routes calculation error:', err.message);
      return res.status(500).json({
        success: false,
        error: 'Failed to compute Google Maps route.',
      });
    }
  });

  // Serve static files in production or hook into Vite dev middlewares
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        host: '0.0.0.0',
        port: PORT,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Travel Kyrgyzstan server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
