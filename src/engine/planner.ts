/**
 * Offline trip planner.
 *
 * Deterministic: the same input always gives the same route, so a trip can be
 * re-built in another language or with modifiers without a server.
 *
 * 1. Pick a start hub from the origin.
 * 2. Score every in-season place by interests, travel style, transport and modifiers.
 * 3. Greedy cheapest-insertion into a loop (or a Bishkek ⇄ Osh one-way with a flight
 *    back), splitting legs longer than a day's drive at a place on the way.
 * 4. Spend spare days as second nights at the best places.
 * 5. Estimate costs per day from the comfort level, group size and transport.
 */
import type { Language } from '../i18n';
import type { DayActivity, DayItinerary, GeneratedItinerary, PlannerFormState } from '../types';
import { PLACE_BY_ID, PLACES, REGION_NAMES, type Interest, type L10n, type Place, type RegionKey } from '../data/places';
import { FLIGHT_BISHKEK_OSH, JUNCTIONS, shortestLeg, type Leg } from './roads';
import { formatCurrencyAmount } from '../utils/currencyUtils';

export type Tier = 'budget' | 'comfort' | 'luxury';
export type TransportMode = 'car' | 'driver' | 'transit';

/** Approximate exchange rates from USD (for estimates only). */
export const RATES: Record<string, number> = { USD: 1, KGS: 87.5, EUR: 0.86, RUB: 80 };

const fmt = (s: string, p: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => (p[k] !== undefined ? String(p[k]) : `{${k}}`));

const S = {
  arrivalSub: { en: 'Arrival day · {tagline}', ru: 'День приезда · {tagline}', ky: 'Келген күн · {tagline}' },
  secondDay: { en: 'Second day · {tagline}', ru: 'Второй день · {tagline}', ky: 'Экинчи күн · {tagline}' },
  extraDay: { en: 'Extra day · {tagline}', ru: 'Ещё один день · {tagline}', ky: 'Дагы бир күн · {tagline}' },
  transitSub: { en: 'Overnight on the way · {tagline}', ru: 'Ночёвка в пути · {tagline}', ky: 'Жолдо түнөө · {tagline}' },
  returnSub: { en: 'Return to {hub}', ru: 'Возвращение в {hub}', ky: '{hub} шаарына кайтуу' },
  flyBackSub: { en: 'Flight back to {hub}', ru: 'Перелёт обратно в {hub}', ky: '{hub} шаарына учуп кайтуу' },
  dayTripSub: { en: 'Day trip ({hub}) · {tagline}', ru: 'Однодневная поездка ({hub}) · {tagline}', ky: 'Бир күндүк сапар ({hub}) · {tagline}' },
  drive: { en: '~{km} km · {h} h on the road', ru: '~{km} км · {h} ч в пути', ky: '~{km} км · {h} саат жолдо' },
  roundTrip: { en: '~{km} km there and back · {h} h', ru: '~{km} км туда-обратно · {h} ч', ky: '~{km} км барып-келүү · {h} саат' },
  noDrive: { en: 'No long drives today', ru: 'Без долгих переездов', ky: 'Бүгүн узак жол жок' },
  flight: { en: 'Flight ~1 h (Osh ⇄ Bishkek)', ru: 'Перелёт ~1 ч (Ош ⇄ Бишкек)', ky: 'Учуу ~1 саат (Ош ⇄ Бишкек)' },
  trCarRough: { en: 'Rental car — 4×4 essential: rough mountain road', ru: 'Арендованная машина — нужен 4×4: горная грунтовка', ky: 'Ижара унаа — 4×4 зарыл: тоо шагыл жолу' },
  trCar: { en: 'Rental car (self-drive)', ru: 'Арендованная машина (сами за рулём)', ky: 'Ижара унаа (өзүңүз айдайсыз)' },
  trDriverRough: { en: 'Private driver with a 4×4 — rough mountain road', ru: 'Частный водитель на 4×4 — горная грунтовка', ky: '4×4 менен жеке айдоочу — тоо шагыл жолу' },
  trDriver: { en: 'Private driver', ru: 'Частный водитель', ky: 'Жеке айдоочу' },
  trTransitRough: { en: 'Minibus / shared taxi, then a hired local 4×4 for the last stretch', ru: 'Маршрутка или такси «на места», затем нанятый местный 4×4', ky: 'Маршрутка же такси, андан кийин жалданган жергиликтүү 4×4' },
  trTransit: { en: 'Minibus (marshrutka) or shared taxi from the bus station', ru: 'Маршрутка или такси «на места» с автовокзала', ky: 'Автобекеттен маршрутка же жалпы такси' },
  trLocal: { en: 'Walking and local taxis', ru: 'Пешком и на местном такси', ky: 'Жөө жана жергиликтүү такси' },
  trArrival: { en: 'Airport transfer or taxi', ru: 'Трансфер из аэропорта или такси', ky: 'Аэропорттон трансфер же такси' },
  trFlight: { en: 'Domestic flight Osh ⇄ Bishkek', ru: 'Внутренний рейс Ош ⇄ Бишкек', ky: 'Ош ⇄ Бишкек ички каттамы' },
  departDay: { en: 'Departure day — no overnight needed', ru: 'День отъезда — ночёвка не нужна', ky: 'Жөнөй турган күн — түнөө керек эмес' },
  departAct: { en: 'Souvenirs and departure', ru: 'Сувениры и отъезд', ky: 'Белектер жана жөнөө' },
  departDesc: {
    en: 'Pick up felt crafts or dried fruit, and leave time for the trip to the airport.',
    ru: 'Купите войлочные изделия или сухофрукты и заложите время на дорогу в аэропорт.',
    ky: 'Кийиз буюмдарын же кургатылган жемиштерди сатып алып, аэропортко жолго убакыт калтырыңыз.',
  },
  roadAct: { en: 'Scenic drive', ru: 'Живописная дорога', ky: 'Кооз жол' },
  roadDesc: {
    en: 'Stop at viewpoints and roadside kymyz yurts on the way.',
    ru: 'Останавливайтесь на смотровых и у придорожных юрт с кымызом.',
    ky: 'Жолдогу көрүү аянтчаларына жана кымыз саткан боз үйлөргө токтоңуз.',
  },
  title: { en: '{n}-day route: {regions}', ru: 'Маршрут на {n} дн.: {regions}', ky: '{n} күндүк маршрут: {regions}' },
  why: {
    en: 'Chosen for {interests}; season: {month}; {transport}.',
    ru: 'Подобрано под интересы: {interests}; поездка в {month}; {transport}.',
    ky: 'Кызыкчылыктарыңызга ылайык: {interests}; мезгил: {month} айы; {transport}.',
  },
  warnLow: {
    en: 'Your budget of {amount} is about {diff} below the estimate of {est}. To fit it: choose the budget level, travel by minibus and stay in guesthouses or yurts.',
    ru: 'Ваш бюджет {amount} примерно на {diff} меньше оценки {est}. Чтобы уложиться: выберите эконом-уровень, ездите на маршрутках и живите в гестхаусах или юртах.',
    ky: 'Бюджетиңиз {amount} болжолдуу {est} баасынан {diff} аз. Батыруу үчүн: үнөмдүү деңгээлди тандаңыз, маршрутка менен жүрүп, конок үйлөрдө же боз үйлөрдө жашаңыз.',
  },
  warnOk: {
    en: 'Your budget of {amount} covers the estimate of {est}, leaving about {diff} for extras.',
    ru: 'Бюджет {amount} покрывает оценку {est}, остаётся около {diff} на непредвиденное.',
    ky: '{amount} бюджети {est} баасын жабат, күтүлбөгөн чыгымдарга болжол менен {diff} калат.',
  },
  offSeason: {
    en: '{name} is usually closed by snow in {month} — check the road before you go.',
    ru: '{name} в {month} обычно закрыт снегом — уточните состояние дороги перед поездкой.',
    ky: '{name} {month} айында адатта кар менен жабык — жолго чыгардан мурун жолдун абалын тактаңыз.',
  },
  mustMissing: {
    en: '{name} did not fit into this number of days — add a day or two to include it.',
    ru: '{name} не поместился в это число дней — добавьте день-два, чтобы включить его.',
    ky: '{name} бул күндөргө батпады — аны кошуу үчүн бир-эки күн кошуңуз.',
  },
  noSeason: {
    en: 'In {month} high mountain places (Song-Kul, Tash-Rabat, Altyn-Arashan) are closed by snow, so the route stays on open roads.',
    ru: 'В {month} высокогорье (Сон-Куль, Таш-Рабат, Алтын-Арашан) закрыто снегом, поэтому маршрут идёт по открытым дорогам.',
    ky: '{month} айында бийик тоолуу жерлер (Соң-Көл, Таш-Рабат, Алтын-Арашан) кар менен жабык, ошондуктан маршрут ачык жолдор менен өтөт.',
  },
} satisfies Record<string, L10n>;

const TIPS = {
  cash: {
    en: 'Carry Kyrgyz som in cash: cards work in Bishkek, Osh and Karakol but rarely in villages and yurt camps.',
    ru: 'Возьмите наличные сомы: карты принимают в Бишкеке, Оше и Караколе, но редко в сёлах и юрточных лагерях.',
    ky: 'Накталай сом алыңыз: карталар Бишкекте, Ошто жана Караколдо иштейт, бирок айылдарда жана боз үй лагерлеринде сейрек.',
  },
  sim: {
    en: 'Buy a local SIM card on arrival (passport needed) and download offline maps before the mountains.',
    ru: 'Купите местную SIM-карту по прилёту (нужен паспорт) и скачайте офлайн-карты до выезда в горы.',
    ky: 'Келгенде жергиликтүү SIM-карта алыңыз (паспорт керек) жана тоого чыкканга чейин оффлайн карталарды жүктөңүз.',
  },
  altitude: {
    en: 'You will sleep above 2,800 m: go slowly on the first evening, drink plenty of water and descend if a headache gets worse.',
    ru: 'Ночёвки выше 2800 м: в первый вечер не спешите, пейте много воды и спускайтесь, если головная боль усиливается.',
    ky: '2800 мден бийик түнөйсүз: биринчи кечте шашпаңыз, көп суу ичиңиз, баш оорусу күчөсө ылдый түшүңүз.',
  },
  fourByFour: {
    en: 'Some roads on this route are gravel mountain tracks — use a 4×4 and avoid driving them in the dark.',
    ru: 'Часть дорог маршрута — горные грунтовки: нужен 4×4, не ездите по ним в темноте.',
    ky: 'Маршруттагы айрым жолдор тоо шагыл жолдору: 4×4 керек, караңгыда жүрбөңүз.',
  },
  winter: {
    en: 'Winter: passes such as Too-Ashuu can close after snowfall — check the road status before long drives.',
    ru: 'Зима: перевалы вроде Тоо-Ашуу закрывают после снегопадов — проверяйте состояние дорог перед долгими переездами.',
    ky: 'Кыш: Төө-Ашуу сыяктуу ашуулар кар жааган соң жабылат — узак жолдун алдында жолдун абалын текшериңиз.',
  },
  summer: {
    en: 'July–August is peak season: book yurt camps and guesthouses a few days ahead.',
    ru: 'Июль–август — пик сезона: бронируйте юрточные лагеря и гестхаусы за несколько дней.',
    ky: 'Июль–август — эң кызуу мезгил: боз үй лагерлерин жана конок үйлөрдү бир нече күн мурун брондоңуз.',
  },
  other: {
    en: 'Most international flights land at Manas airport in Bishkek, so the route starts there.',
    ru: 'Большинство международных рейсов прилетают в аэропорт «Манас» в Бишкеке, поэтому маршрут начинается там.',
    ky: 'Эл аралык каттамдардын көбү Бишкектеги «Манас» аэропортуна конот, ошондуктан маршрут ошол жерден башталат.',
  },
  emergency: {
    en: 'Emergency numbers: 112 (general), 103 (ambulance), 102 (police).',
    ru: 'Экстренные номера: 112 (единый), 103 (скорая), 102 (полиция).',
    ky: 'Шашылыш номерлер: 112 (бирдиктүү), 103 (тез жардам), 102 (милиция).',
  },
} satisfies Record<string, L10n>;

/** Bump when planner output changes: stored offline trips are rebuilt. */
export const PLANNER_VERSION = 3;

export const MONTH_NAMES: L10n[] = [
  { en: 'January', ru: 'январе', ky: 'январь' },
  { en: 'February', ru: 'феврале', ky: 'февраль' },
  { en: 'March', ru: 'марте', ky: 'март' },
  { en: 'April', ru: 'апреле', ky: 'апрель' },
  { en: 'May', ru: 'мае', ky: 'май' },
  { en: 'June', ru: 'июне', ky: 'июнь' },
  { en: 'July', ru: 'июле', ky: 'июль' },
  { en: 'August', ru: 'августе', ky: 'август' },
  { en: 'September', ru: 'сентябре', ky: 'сентябрь' },
  { en: 'October', ru: 'октябре', ky: 'октябрь' },
  { en: 'November', ru: 'ноябре', ky: 'ноябрь' },
  { en: 'December', ru: 'декабре', ky: 'декабрь' },
];

const INTEREST_NAMES: Record<Interest, L10n> = {
  Mountains: { en: 'mountains', ru: 'горы', ky: 'тоолор' },
  Lakes: { en: 'lakes', ru: 'озёра', ky: 'көлдөр' },
  Hiking: { en: 'hiking', ru: 'походы', ky: 'жөө жүрүш' },
  Adventure: { en: 'adventure', ru: 'приключения', ky: 'укмуштуу окуялар' },
  'Nomadic Culture': { en: 'nomadic culture', ru: 'кочевая культура', ky: 'көчмөн маданияты' },
  'Silk Road History': { en: 'Silk Road history', ru: 'история Шёлкового пути', ky: 'Жибек жолунун тарыхы' },
  'Local Food': { en: 'local food', ru: 'местная кухня', ky: 'жергиликтүү тамак' },
  Photography: { en: 'photography', ru: 'фотография', ky: 'сүрөт тартуу' },
};

const TRANSPORT_NAMES: Record<TransportMode, L10n> = {
  car: { en: 'rental car', ru: 'арендованная машина', ky: 'ижара унаа' },
  driver: { en: 'private driver', ru: 'частный водитель', ky: 'жеке айдоочу' },
  transit: { en: 'minibuses and shared taxis', ru: 'маршрутки и такси «на места»', ky: 'маршрутка жана жалпы такси' },
};

export const TIER_NAMES: Record<Tier, L10n> = {
  budget: { en: 'Budget', ru: 'Эконом', ky: 'Үнөмдүү' },
  comfort: { en: 'Comfort', ru: 'Комфорт', ky: 'Комфорт' },
  luxury: { en: 'Premium', ru: 'Премиум', ky: 'Премиум' },
};

const REGION_SHORT: Record<RegionKey, L10n> = {
  chuy: { en: 'Chuy valley', ru: 'Чуйская долина', ky: 'Чүй өрөөнү' },
  'issyk-kul': { en: 'Issyk-Kul', ru: 'Иссык-Куль', ky: 'Ысык-Көл' },
  naryn: { en: 'Naryn', ru: 'Нарын', ky: 'Нарын' },
  'jalal-abad': { en: 'Jalal-Abad', ru: 'Джалал-Абад', ky: 'Жалал-Абад' },
  osh: { en: 'Osh', ru: 'Ош', ky: 'Ош' },
};

// ---------------------------------------------------------------- input parsing

export function tierFromParams(p: PlannerFormState): Tier {
  const b = (p.budgetTier || '').toLowerCase();
  let tier: Tier = 'comfort';
  if (b.includes('nomad') || b.includes('budget')) tier = 'budget';
  else if (b.includes('signature') || b.includes('luxury') || b.includes('premium')) tier = 'luxury';
  else if (b.includes('custom') || p.isCustomBudget) {
    const usd = (p.budgetAmount || 0) / (RATES[(p.currency || 'USD').toUpperCase()] || 1);
    const perDay = usd / Math.max(1, p.companionsCount || 1) / Math.max(1, p.daysCount || 1);
    tier = perDay < 60 ? 'budget' : perDay < 160 ? 'comfort' : 'luxury';
  }
  if (p.modifiers?.cheaper) tier = tier === 'luxury' ? 'comfort' : 'budget';
  return tier;
}

export function transportFromParams(p: PlannerFormState): TransportMode {
  const t = (p.preferredTransportation || '').toLowerCase();
  if (t.includes('marshrutka') || t.includes('transit') || t.includes('shared')) return 'transit';
  if (t.includes('driver')) return 'driver';
  return 'car';
}

export function hubFromOrigin(origin: string): string {
  const o = (origin || '').toLowerCase();
  if (o.includes('osh')) return 'osh';
  if (o.includes('issyk') || o.includes('cholpon')) return 'cholpon-ata';
  if (o.includes('karakol')) return 'karakol';
  return 'bishkek';
}

export function defaultTravelMonth(now = new Date()): number {
  const m = now.getMonth() + 1;
  // Outside the main season suggest next July, but keep the user's choice editable.
  return m >= 5 && m <= 9 ? m : 7;
}

const inSeason = (p: Place, month: number) => {
  const [a, b] = p.season;
  return a <= b ? month >= a && month <= b : month >= a || month <= b;
};

// ---------------------------------------------------------------- scoring

function scorePlace(place: Place, p: PlannerFormState, mode: TransportMode): number {
  const interests = new Set(p.interests || []);
  const m = p.modifiers || {};
  let s = place.popularity * 0.6;
  for (const tag of place.tags) if (interests.has(tag)) s += 2;
  const style = (p.travelStyle || '').toLowerCase();
  if (style.includes('nomad') && place.tags.includes('Nomadic Culture')) s += 1.5;
  if (style.includes('adventure')) {
    if (place.tags.includes('Adventure') || place.tags.includes('Hiking')) s += 1.5;
    if (place.needs4x4) s += 0.5;
  }
  if (style.includes('comfort') && place.needs4x4) s -= 1;
  if (m.nature && (place.tags.includes('Mountains') || place.tags.includes('Lakes'))) s += 1;
  if (m.adventure && (place.tags.includes('Adventure') || place.tags.includes('Hiking'))) s += 1.5;
  if (m.food && place.tags.includes('Local Food')) s += 1.5;
  if (m.yurt && place.stays.yurt) s += 1.5;
  if (mode === 'transit' && place.needs4x4) s -= 1.2;
  return s;
}

// ---------------------------------------------------------------- routing

interface Stop {
  id: string;
  nights: number;
  transit?: boolean;
}

interface Ctx {
  hub: string;
  month: number;
  maxDrive: number;
  avoidRough: boolean;
  slow: number;
}

const legBetween = (a: string, b: string, ctx: Ctx): Leg | null => shortestLeg(a, b, ctx.avoidRough);

/** Splits legs longer than a day's drive by adding an overnight at a place on the way. */
function repair(nodes: Stop[], ctx: Ctx, closeLoop: boolean): Stop[] | null {
  const list = [...nodes];
  for (let guard = 0; guard < 8; guard++) {
    const seq = [ctx.hub, ...list.map((s) => s.id), ...(closeLoop ? [ctx.hub] : [])];
    let fixed = true;
    for (let i = 0; i < seq.length - 1; i++) {
      const leg = legBetween(seq[i], seq[i + 1], ctx);
      if (!leg) return null;
      if (leg.hours * ctx.slow <= ctx.maxDrive) continue;
      const mids = leg.path.slice(1, -1).filter((n) => PLACE_BY_ID[n] && inSeason(PLACE_BY_ID[n], ctx.month));
      let best: { id: string; worst: number } | null = null;
      for (const mid of mids) {
        const a = legBetween(seq[i], mid, ctx);
        const b = legBetween(mid, seq[i + 1], ctx);
        if (!a || !b) continue;
        const worst = Math.max(a.hours, b.hours);
        if (!best || worst < best.worst) best = { id: mid, worst };
      }
      if (!best) return null;
      list.splice(i, 0, { id: best.id, nights: 1, transit: true });
      fixed = false;
      break;
    }
    if (fixed) return list;
  }
  return null;
}

function tourHours(stops: Stop[], ctx: Ctx, closeLoop: boolean): number {
  const seq = [ctx.hub, ...stops.map((s) => s.id), ...(closeLoop ? [ctx.hub] : [])];
  let h = 0;
  for (let i = 0; i < seq.length - 1; i++) h += legBetween(seq[i], seq[i + 1], ctx)?.hours ?? 99;
  return h;
}

const nightsOf = (stops: Stop[]) => stops.reduce((n, s) => n + s.nights, 0);

/** Reorders stops (2-opt) to cut driving time; transit stops are re-derived. */
function twoOpt(stops: Stop[], ctx: Ctx, closeLoop: boolean, flyBack: boolean, days: number): Stop[] {
  let core = stops.filter((s) => !s.transit).map((s) => ({ ...s }));
  let best = repair(core, ctx, closeLoop) ?? stops;
  let bestHours = tourHours(best, ctx, closeLoop);
  const last = flyBack ? core.length - 1 : core.length; // keep the flight city at the end
  for (let improved = true, guard = 0; improved && guard < 20; guard++) {
    improved = false;
    for (let i = 0; i < last - 1; i++) {
      for (let j = i + 1; j < last; j++) {
        const cand = [...core.slice(0, i), ...core.slice(i, j + 1).reverse(), ...core.slice(j + 1)];
        const trial = repair(cand, ctx, closeLoop);
        if (!trial || 2 + nightsOf(trial) > days) continue;
        const h = tourHours(trial, ctx, closeLoop);
        if (h < bestHours - 0.05) {
          core = cand;
          best = trial;
          bestHours = h;
          improved = true;
        }
      }
    }
    // Or-opt: move a single stop to its best position.
    for (let i = 0; i < last; i++) {
      for (let j = 0; j < last; j++) {
        if (i === j) continue;
        const cand = [...core];
        const [moved] = cand.splice(i, 1);
        cand.splice(j, 0, moved);
        const trial = repair(cand, ctx, closeLoop);
        if (!trial || 2 + nightsOf(trial) > days) continue;
        const h = tourHours(trial, ctx, closeLoop);
        if (h < bestHours - 0.05) {
          core = cand;
          best = trial;
          bestHours = h;
          improved = true;
        }
      }
    }
  }
  return best;
}

interface Variant {
  stops: Stop[];
  flyBack: boolean;
  value: number;
}

function buildVariant(
  days: number,
  candidates: { place: Place; score: number }[],
  ctx: Ctx,
  flyBack: boolean,
  hoursPenalty: number,
  must: string[] = []
): Variant | null {
  const partner = ctx.hub === 'bishkek' ? 'osh' : ctx.hub === 'osh' ? 'bishkek' : null;
  const closeLoop = !flyBack;
  let stops: Stop[] = [];
  if (flyBack) {
    if (!partner) return null;
    const seeded = repair([{ id: partner, nights: 1 }], ctx, false);
    if (!seeded || 2 + nightsOf(seeded) > days) return null;
    stops = seeded;
  }
  const scoreOf = (id: string) => candidates.find((c) => c.place.id === id)?.score ?? 1;

  // Places the traveller asked for go in first, each at its cheapest position.
  for (const id of must) {
    if (id === ctx.hub || stops.some((s) => s.id === id) || !PLACE_BY_ID[id]) continue;
    let best: { trial: Stop[]; hours: number } | null = null;
    const maxPos = flyBack ? stops.length - 1 : stops.length;
    for (let pos = 0; pos <= Math.max(0, maxPos); pos++) {
      const trial = repair([...stops.slice(0, pos), { id, nights: 1 }, ...stops.slice(pos)], ctx, closeLoop);
      if (!trial || 2 + nightsOf(trial) > days) continue;
      const hours = tourHours(trial, ctx, closeLoop);
      if (!best || hours < best.hours) best = { trial, hours };
    }
    if (best) stops = best.trial;
  }

  for (;;) {
    let best: { trial: Stop[]; value: number } | null = null;
    const usedDays = 2 + nightsOf(stops);
    const baseHours = tourHours(stops, ctx, closeLoop);
    for (const { place, score } of candidates) {
      if (stops.some((s) => s.id === place.id)) continue;
      const maxPos = flyBack ? stops.length - 1 : stops.length;
      for (let pos = 0; pos <= maxPos; pos++) {
        const inserted = [...stops.slice(0, pos), { id: place.id, nights: 1 }, ...stops.slice(pos)];
        const trial = repair(inserted, ctx, closeLoop);
        if (!trial) continue;
        const d = 2 + nightsOf(trial);
        if (d > days) continue;
        const addedDays = Math.max(1, d - usedDays);
        const addedHours = tourHours(trial, ctx, closeLoop) - baseHours;
        const transitBonus = trial.filter((s) => s.transit && !stops.some((o) => o.id === s.id)).length * 0.5;
        const value = (score + transitBonus - hoursPenalty * addedHours) / addedDays;
        if (!best || value > best.value) best = { trial, value };
      }
    }
    if (!best || best.value <= 0.2) break;
    stops = best.trial;
  }

  stops = twoOpt(stops, ctx, closeLoop, flyBack, days);

  // Spend spare days as second nights at the best places.
  let spare = days - (2 + nightsOf(stops));
  const ranked = stops
    .map((s, i) => ({ i, s, score: scoreOf(s.id) }))
    .filter((x) => !x.s.transit)
    .sort((a, b) => b.score - a.score);
  for (const limit of [2, 3]) {
    for (const r of ranked) {
      if (spare <= 0) break;
      const max = Math.min(limit, limit === 2 ? PLACE_BY_ID[r.s.id].maxNights : 3);
      if (r.s.nights < max) {
        r.s.nights += 1;
        spare -= 1;
      }
    }
  }

  const value =
    stops.reduce((v, s) => v + (s.transit ? 0.5 : 1) * scoreOf(s.id) * s.nights, 0) -
    0.05 * tourHours(stops, ctx, closeLoop) -
    (flyBack ? 1 : 0);
  return { stops, flyBack, value };
}

// ---------------------------------------------------------------- costs

interface DayCost {
  usd: number;
}

function lodgingUsd(place: Place, tier: Tier, people: number, yurt: boolean): number {
  const solo = people === 1;
  if (yurt) return { budget: 20, comfort: 32, luxury: 60 }[tier] * (solo ? 1.3 : 1);
  const base = { budget: 14, comfort: 40, luxury: 110 }[tier];
  return base * (solo ? (tier === 'budget' ? 1.2 : 1.6) : 1) * (place.id === 'bishkek' || place.id === 'osh' ? 1.1 : 1);
}

const foodUsd = (tier: Tier) => ({ budget: 9, comfort: 20, luxury: 40 })[tier];
const activityMul = (tier: Tier) => ({ budget: 0.6, comfort: 1, luxury: 1.5 })[tier];

function transportUsd(mode: TransportMode, km: number, rough: boolean, people: number, flight: boolean): number {
  if (flight) return FLIGHT_BISHKEK_OSH.costUsd * people + 10;
  if (mode === 'car') return 60 + km * 0.09 + (rough ? 10 : 0);
  if (mode === 'driver') return km === 0 ? 35 : 45 + km * 0.3 + (rough ? 25 : 0);
  return (km * 0.045 + 3) * people + (rough ? 55 : 0);
}

const roundMoney = (amount: number, currency: string) => {
  const step = currency === 'KGS' || currency === 'RUB' ? 100 : 5;
  return Math.max(step, Math.round(amount / step) * step);
};

// ---------------------------------------------------------------- main

function pickActivities(place: Place, p: PlannerFormState, lang: Language, skip: number, count: number): DayActivity[] {
  const interests = new Set<string>(p.interests || []);
  if (p.modifiers?.food) interests.add('Local Food');
  if (p.modifiers?.adventure) {
    interests.add('Hiking');
    interests.add('Adventure');
  }
  const ranked = place.activities
    .map((a, i) => ({ a, i, s: a.tags.filter((t) => interests.has(t)).length }))
    .sort((x, y) => y.s - x.s || x.i - y.i)
    .map((x) => x.a);
  const chosen = [...ranked.slice(skip), ...ranked.slice(0, skip)].slice(0, count);
  return chosen.map((a) => ({ icon: a.icon, title: a.title[lang], description: a.desc[lang] }));
}

export function planTrip(params: PlannerFormState, lang: Language): GeneratedItinerary {
  const N = Math.max(1, Math.min(21, Math.round(params.daysCount || 5)));
  const people = Math.max(1, Math.min(12, params.companionsCount || 2));
  const currency = (params.currency || 'USD').toUpperCase();
  const rate = RATES[currency] || 1;
  const tier = tierFromParams(params);
  const mode = transportFromParams(params);
  const month = params.travelMonth || defaultTravelMonth();
  const hub = hubFromOrigin(params.startingLocation);
  const hubPlace = PLACE_BY_ID[hub];
  const m = params.modifiers || {};
  const preferYurt = !!m.yurt || (params.travelStyle || '').toLowerCase().includes('nomad');

  const ctx: Ctx = {
    hub,
    month,
    maxDrive: m.lessDrive ? 4.5 : mode === 'transit' ? 6.5 : 7,
    avoidRough: false,
    slow: mode === 'transit' ? 1.25 : 1,
  };
  const hoursPenalty = m.lessDrive ? 0.7 : 0.3;

  const must = (params.mustInclude || []).filter((id) => PLACE_BY_ID[id] && id !== hub);
  const candidates = PLACES.filter((pl) => pl.id !== hub && (inSeason(pl, month) || must.includes(pl.id)))
    .map((place) => ({ place, score: scorePlace(place, params, mode) }))
    .sort((a, b) => b.score - a.score);

  // ---- choose stops
  type DayPlan = { placeId: string; kind: 'arrival' | 'stop' | 'second' | 'extra' | 'transit' | 'return' | 'fly' | 'daytrip'; leg?: Leg | null; flight?: boolean };
  const plan: DayPlan[] = [];

  if (N <= 2) {
    plan.push({ placeId: hub, kind: 'arrival' });
    const dayTrip = candidates.find((c) => {
      const leg = legBetween(hub, c.place.id, ctx);
      return leg && leg.hours * ctx.slow <= (N === 1 ? 1.5 : 2);
    });
    if (dayTrip) {
      const leg = legBetween(hub, dayTrip.place.id, ctx);
      if (N === 1) plan[0] = { placeId: dayTrip.place.id, kind: 'daytrip', leg };
      else plan.push({ placeId: dayTrip.place.id, kind: 'daytrip', leg });
    } else if (N === 2) {
      plan.push({ placeId: hub, kind: 'extra' });
    }
  } else {
    const variants = [buildVariant(N, candidates, ctx, false, hoursPenalty, must), N >= 5 ? buildVariant(N, candidates, ctx, true, hoursPenalty, must) : null].filter(
      (v): v is Variant => !!v
    );
    const coversMust = (v: Variant) => must.every((id) => v.stops.some((st) => st.id === id));
    const best = variants.sort((a, b) => Number(coversMust(b)) - Number(coversMust(a)) || b.value - a.value)[0] || { stops: [], flyBack: false, value: 0 };
    plan.push({ placeId: hub, kind: 'arrival' });
    let prev = hub;
    for (const s of best.stops) {
      const leg = legBetween(prev, s.id, ctx);
      plan.push({ placeId: s.id, kind: s.transit ? 'transit' : 'stop', leg });
      for (let k = 1; k < s.nights; k++) plan.push({ placeId: s.id, kind: k === 1 ? 'second' : 'extra' });
      prev = s.id;
    }
    // Fill any remaining days in the hub (short seasons, few open places).
    while (plan.length < N - 1) plan.splice(1, 0, { placeId: hub, kind: 'extra' });
    if (best.flyBack) plan.push({ placeId: hub, kind: 'fly', flight: true });
    else plan.push({ placeId: hub, kind: 'return', leg: legBetween(prev, hub, ctx) });
  }

  // ---- build days
  const days: DayItinerary[] = [];
  const path: { lat: number; lng: number }[] = [];
  const coordsOf = (id: string) => PLACE_BY_ID[id] ?? JUNCTIONS[id];
  const activityOffset: Record<string, number> = {};
  let totalKm = 0;
  let totalUsd = 0;
  let anyRough = false;
  let maxAlt = hubPlace.altitude;
  const tierMul = activityMul(tier);

  let prevSleepId = hub;
  plan.forEach((d, idx) => {
    const place = PLACE_BY_ID[d.placeId];
    const leg = d.leg ?? null;
    const isDayTrip = d.kind === 'daytrip';
    const km = leg ? leg.km * (isDayTrip ? 2 : 1) : d.flight ? FLIGHT_BISHKEK_OSH.km : 0;
    const hours = leg ? Math.round(leg.hours * ctx.slow * (isDayTrip ? 2 : 1) * 10) / 10 : 0;
    const rough = !!leg?.rough;
    anyRough = anyRough || rough;
    if (!d.flight) totalKm += km;
    maxAlt = Math.max(maxAlt, place.altitude);

    // map path
    if (leg && !isDayTrip) for (const n of leg.path) {
      const c = coordsOf(n);
      if (c) path.push({ lat: c.lat, lng: c.lng });
    } else if (idx === 0 || d.flight || isDayTrip) {
      path.push({ lat: place.lat, lng: place.lng });
    }

    // texts
    const tagline = place.tagline[lang];
    const hubName = hubPlace.name[lang];
    let subtitle = tagline;
    if (d.kind === 'arrival') subtitle = fmt(S.arrivalSub[lang], { tagline });
    else if (d.kind === 'second') subtitle = fmt(S.secondDay[lang], { tagline });
    else if (d.kind === 'extra') subtitle = fmt(S.extraDay[lang], { tagline });
    else if (d.kind === 'transit') subtitle = fmt(S.transitSub[lang], { tagline });
    else if (d.kind === 'return') subtitle = fmt(S.returnSub[lang], { hub: hubName });
    else if (d.kind === 'fly') subtitle = fmt(S.flyBackSub[lang], { hub: hubName });
    else if (d.kind === 'daytrip') subtitle = fmt(S.dayTripSub[lang], { hub: hubName, tagline });

    const distanceTime = d.flight
      ? S.flight[lang]
      : km > 0
        ? fmt(isDayTrip ? S.roundTrip[lang] : S.drive[lang], { km: Math.round(km / 5) * 5, h: lang === 'en' ? hours : String(hours).replace('.', ',') })
        : S.noDrive[lang];

    let transportation: string;
    if (d.flight) transportation = S.trFlight[lang];
    else if (d.kind === 'arrival') transportation = S.trArrival[lang];
    else if (km === 0) transportation = S.trLocal[lang];
    else if (mode === 'car') transportation = rough ? S.trCarRough[lang] : S.trCar[lang];
    else if (mode === 'driver') transportation = rough ? S.trDriverRough[lang] : S.trDriver[lang];
    else transportation = rough ? S.trTransitRough[lang] : S.trTransit[lang];

    const sleepPlace = isDayTrip ? hubPlace : place;
    const useYurt = !!sleepPlace.stays.yurt && (preferYurt || sleepPlace.needs4x4 === true);
    const stay = useYurt ? sleepPlace.stays.yurt! : sleepPlace.stays[tier];
    const accommodation = (d.kind === 'return' || d.kind === 'fly') && idx === plan.length - 1 ? S.departDay[lang] : stay[lang];

    let activities: DayActivity[];
    if (d.kind === 'return' || d.kind === 'fly') {
      activities = [
        ...(d.kind === 'return' && hours > 2 ? [{ icon: 'directions_car', title: S.roadAct[lang], description: S.roadDesc[lang] }] : []),
        ...pickActivities(hubPlace, params, lang, activityOffset[hub] ?? 2, 1),
        { icon: 'flight_takeoff', title: S.departAct[lang], description: S.departDesc[lang] },
      ];
    } else {
      const offset = activityOffset[place.id] ?? 0;
      const count = d.kind === 'transit' ? 2 : 3;
      activities = pickActivities(place, params, lang, offset, count);
      activityOffset[place.id] = offset + count;
    }

    // cost (group, USD)
    const yurtHalfBoard = useYurt && d.kind !== 'return' && d.kind !== 'fly';
    const costUsd =
      (lodgingUsd(sleepPlace, tier, people, yurtHalfBoard) + foodUsd(tier) * (yurtHalfBoard ? 0.5 : 1)) * people +
      (d.kind === 'return' || d.kind === 'fly' ? 0 : place.activityCost * tierMul * people) +
      transportUsd(mode, km, rough, people, !!d.flight);
    // Departure day: no last night's lodging.
    const dayUsd = idx === plan.length - 1 && N > 1 ? costUsd - lodgingUsd(hubPlace, tier, people, false) * people : costUsd;
    totalUsd += dayUsd;
    const dayAmount = roundMoney(dayUsd * rate, currency);

    days.push({
      dayNumber: idx + 1,
      location: place.name[lang],
      subtitle,
      image: place.image || '',
      distanceTime,
      approxTravelTime: distanceTime,
      cost: `~${formatCurrencyAmount(dayAmount, currency)}`,
      dailyBudget: dayAmount,
      accommodation,
      transportation,
      activities,
      expanded: idx === 0,
      placeId: place.id,
      lat: place.lat,
      lng: place.lng,
      isTransit: d.kind === 'transit',
      stayPlaceId: accommodation === S.departDay[lang] ? undefined : sleepPlace.id,
      stayYurt: useYurt,
      move: d.flight
        ? { fromId: prevSleepId, toId: place.id, km: FLIGHT_BISHKEK_OSH.km, hours: 1, flight: true }
        : leg && km > 0
          ? {
              fromId: prevSleepId,
              toId: place.id,
              km: Math.round(km / 5) * 5,
              hours,
              roundTrip: isDayTrip,
              driverPrice: formatCurrencyAmount(roundMoney(transportUsd('driver', km, rough, people, false) * rate, currency), currency),
            }
          : undefined,
    });
    prevSleepId = sleepPlace.id;
  });

  // ---- summary
  const totalBudget = roundMoney(totalUsd * rate, currency);
  const visited = plan.map((d) => d.placeId);
  const uniqueStops = visited.filter((id, i) => visited.indexOf(id) === i);
  const regions = uniqueStops
    .filter((id) => id !== hub || uniqueStops.length === 1)
    .map((id) => PLACE_BY_ID[id].region)
    .filter((r, i, arr) => arr.indexOf(r) === i)
    .slice(0, 3)
    .map((r) => REGION_SHORT[r][lang]);
  const routeNames = [...uniqueStops, ...(plan[plan.length - 1]?.kind === 'return' || plan[plan.length - 1]?.kind === 'fly' ? [hub] : [])]
    .filter((id, i, arr) => i === 0 || arr[i - 1] !== id)
    .map((id) => PLACE_BY_ID[id].name[lang]);

  const tips: string[] = [];
  if ((params.startingLocation || '').toLowerCase() === 'other') tips.push(TIPS.other[lang]);
  tips.push(TIPS.cash[lang]);
  if (maxAlt >= 2800) tips.push(TIPS.altitude[lang]);
  if (anyRough) tips.push(TIPS.fourByFour[lang]);
  if (month >= 11 || month <= 3) tips.push(TIPS.winter[lang], fmt(S.noSeason[lang], { month: MONTH_NAMES[month - 1][lang] }));
  if (month === 7 || month === 8) tips.push(TIPS.summer[lang]);
  for (const id of must) {
    const pl = PLACE_BY_ID[id];
    if (!inSeason(pl, month)) tips.unshift(fmt(S.offSeason[lang], { name: pl.name[lang], month: MONTH_NAMES[month - 1][lang] }));
    if (!uniqueStops.includes(id)) tips.unshift(fmt(S.mustMissing[lang], { name: pl.name[lang] }));
  }
  for (const id of uniqueStops.filter((id) => id !== hub).slice(0, 3)) {
    const tip = PLACE_BY_ID[id].tips[0];
    if (tip) tips.push(tip[lang]);
  }
  tips.push(TIPS.sim[lang], TIPS.emergency[lang]);

  let budgetWarning: string | undefined;
  const isCustom = !!params.isCustomBudget || (params.budgetTier || '').toLowerCase().includes('custom');
  if (isCustom && params.budgetAmount && params.budgetAmount > 0) {
    const diff = params.budgetAmount - totalBudget;
    const f = (n: number) => formatCurrencyAmount(roundMoney(Math.abs(n), currency), currency);
    budgetWarning = fmt(diff < 0 ? S.warnLow[lang] : S.warnOk[lang], {
      amount: formatCurrencyAmount(params.budgetAmount, currency),
      est: f(totalBudget),
      diff: f(diff),
    });
  }

  const chosenInterests = (params.interests || []).filter((i): i is Interest => i in INTEREST_NAMES);
  const whyThisRoute = fmt(S.why[lang], {
    interests: chosenInterests.map((i) => INTEREST_NAMES[i][lang]).join(', ') || '—',
    month: MONTH_NAMES[month - 1][lang],
    transport: TRANSPORT_NAMES[mode][lang],
  });

  return {
    id: `trip-${hashParams(params)}`,
    title: fmt(S.title[lang], { n: N, regions: regions.join(' · ') }),
    badge: '',
    routeSummary: routeNames.join(' → '),
    durationDays: N,
    travelers: String(people),
    travelersCount: people,
    travelStyle: `${TIER_NAMES[tier][lang]} • ${TRANSPORT_NAMES[mode][lang]}`,
    totalDistance: `~${Math.round(totalKm / 10) * 10} ${lang === 'en' ? 'km' : 'км'}`,
    totalBudget,
    currency,
    budgetWarning,
    perPersonBudget: roundMoney(totalBudget / people, currency),
    transportationSummary: TRANSPORT_NAMES[mode][lang],
    usefulTravelTips: tips.slice(0, 7),
    isAiGenerated: false,
    isCustomBudget: isCustom,
    days,
    params: { ...params, travelMonth: month },
    source: 'offline',
    engine: PLANNER_VERSION,
    language: lang,
    createdAt: Date.now(),
    path,
    whyThisRoute,
  };
}

function hashParams(p: PlannerFormState): string {
  const s = JSON.stringify([p.daysCount, p.startingLocation, p.budgetTier, p.budgetAmount, p.currency, p.interests, p.companionsCount, p.preferredTransportation, p.travelStyle, p.travelMonth, p.modifiers]);
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

/** Region display name of a place, for UI. */
export const regionName = (place: Place, lang: Language) => REGION_NAMES[place.region][lang];
