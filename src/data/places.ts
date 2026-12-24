/**
 * Offline knowledge base: destinations of Kyrgyzstan in three languages.
 * Figures (altitudes, distances, prices) are rounded estimates for planning,
 * not live data.
 */
import type { Language as Lang } from '../i18n';

export type L10n = Record<Lang, string>;

export type Interest =
  | 'Mountains'
  | 'Lakes'
  | 'Hiking'
  | 'Adventure'
  | 'Nomadic Culture'
  | 'Silk Road History'
  | 'Local Food'
  | 'Photography';

export type RegionKey = 'chuy' | 'issyk-kul' | 'naryn' | 'jalal-abad' | 'osh';

export interface Activity {
  icon: string;
  tags: Interest[];
  title: L10n;
  desc: L10n;
}

export interface Place {
  id: string;
  name: L10n;
  aliases: string[];
  region: RegionKey;
  lat: number;
  lng: number;
  altitude: number;
  /** Cover photo path inside /public (optional: an illustrated cover is drawn otherwise). */
  image?: string;
  gallery?: string[];
  icon: string;
  tags: Interest[];
  popularity: number;
  needs4x4?: boolean;
  /** Months (1–12) when the place is reasonably accessible. */
  season: [number, number];
  maxNights: 1 | 2;
  /** Typical paid activities per person per day, USD. */
  activityCost: number;
  hub?: boolean;
  tagline: L10n;
  summary: L10n;
  timeNeeded: L10n;
  activities: Activity[];
  stays: { budget: L10n; comfort: L10n; luxury: L10n; yurt?: L10n };
  tips: L10n[];
  road: L10n;
}

const BASE: string = ((import.meta as any).env?.BASE_URL as string | undefined) ?? '/';
const img = (name: string) => `${BASE}img/${name}.webp`;

export const REGION_NAMES: Record<RegionKey, L10n> = {
  chuy: { en: 'Chuy Region', ru: 'Чуйская область', ky: 'Чүй облусу' },
  'issyk-kul': { en: 'Issyk-Kul Region', ru: 'Иссык-Кульская область', ky: 'Ысык-Көл облусу' },
  naryn: { en: 'Naryn Region', ru: 'Нарынская область', ky: 'Нарын облусу' },
  'jalal-abad': { en: 'Jalal-Abad Region', ru: 'Джалал-Абадская область', ky: 'Жалал-Абад облусу' },
  osh: { en: 'Osh Region', ru: 'Ошская область', ky: 'Ош облусу' },
};

export const PLACES: Place[] = [
  {
    id: 'bishkek',
    name: { en: 'Bishkek', ru: 'Бишкек', ky: 'Бишкек' },
    aliases: ['bishkek', 'бишкек', 'manas airport'],
    region: 'chuy',
    lat: 42.8746,
    lng: 74.5698,
    altitude: 800,
    image: img('day1OshBazaar'),
    gallery: [img('day1OshBazaar')],
    icon: 'location_city',
    tags: ['Local Food', 'Silk Road History', 'Nomadic Culture'],
    popularity: 4,
    season: [1, 12],
    maxNights: 1,
    activityCost: 8,
    hub: true,
    tagline: {
      en: 'Green capital at the foot of the Kyrgyz Ala-Too',
      ru: 'Зелёная столица у подножия Кыргызского Ала-Тоо',
      ky: 'Кыргыз Ала-Тоосунун этегиндеги жашыл борбор',
    },
    summary: {
      en: 'Leafy boulevards, Soviet-era architecture and lively bazaars. A convenient base: Manas airport, money exchange, SIM cards and car rental are all here.',
      ru: 'Тенистые бульвары, советская архитектура и шумные базары. Удобная база: аэропорт «Манас», обмен валюты, SIM-карты и прокат машин — всё здесь.',
      ky: 'Көлөкөлүү бульварлар, советтик архитектура жана ызы-чуулуу базарлар. Ыңгайлуу база: «Манас» аэропорту, акча алмаштыруу, SIM-карталар жана унаа ижарасы ушул жерде.',
    },
    timeNeeded: { en: '1 day', ru: '1 день', ky: '1 күн' },
    activities: [
      {
        icon: 'account_balance',
        tags: ['Silk Road History', 'Nomadic Culture'],
        title: { en: 'Ala-Too Square & History Museum', ru: 'Площадь Ала-Тоо и Исторический музей', ky: 'Ала-Тоо аянты жана Тарых музейи' },
        desc: {
          en: 'The main square with the Manas monument and the changing of the guard every hour.',
          ru: 'Главная площадь с памятником Манасу и сменой почётного караула каждый час.',
          ky: 'Манастын эстелиги турган башкы аянт, ар саат сайын ардак кароолдун алмашуусу.',
        },
      },
      {
        icon: 'storefront',
        tags: ['Local Food', 'Photography'],
        title: { en: 'Osh Bazaar', ru: 'Ошский базар', ky: 'Ош базары' },
        desc: {
          en: 'Dried fruit, mountain honey, kurut and spices — try before you buy and bargain politely.',
          ru: 'Сухофрукты, горный мёд, курут и специи — пробуйте перед покупкой и вежливо торгуйтесь.',
          ky: 'Кургатылган жемиштер, тоо балы, курут жана татымалдар — сатып алардан мурун даамын татып, сылык соодалашыңыз.',
        },
      },
      {
        icon: 'restaurant',
        tags: ['Local Food', 'Nomadic Culture'],
        title: { en: 'Dinner of Kyrgyz cuisine', ru: 'Ужин кыргызской кухни', ky: 'Кыргыз ашканасынан кечки тамак' },
        desc: {
          en: 'Beshbarmak, kuurdak and boorsok with a bowl of kymyz or tea.',
          ru: 'Бешбармак, куурдак и боорсоки с пиалой кымыза или чая.',
          ky: 'Бешбармак, куурдак жана боорсок, бир чыны кымыз же чай менен.',
        },
      },
      {
        icon: 'history_edu',
        tags: ['Silk Road History'],
        title: { en: 'Ata-Beyit memorial', ru: 'Мемориал Ата-Бейит', ky: 'Ата-Бейит мемориалы' },
        desc: {
          en: '30 km from the centre: a memorial complex where Chingiz Aitmatov is buried.',
          ru: 'В 30 км от центра: мемориальный комплекс, где похоронен Чингиз Айтматов.',
          ky: 'Борбордон 30 км: Чыңгыз Айтматов коюлган мемориалдык комплекс.',
        },
      },
    ],
    stays: {
      budget: { en: 'Central hostel or guesthouse', ru: 'Хостел или гестхаус в центре', ky: 'Борбордогу хостел же конок үй' },
      comfort: { en: 'Boutique hotel in the city centre', ru: 'Бутик-отель в центре города', ky: 'Шаардын борборундагы бутик-мейманкана' },
      luxury: { en: 'Five-star hotel near the Philharmonic', ru: 'Пятизвёздочный отель у филармонии', ky: 'Филармониянын жанындагы беш жылдыздуу мейманкана' },
    },
    tips: [
      {
        en: 'Exchange money at official exchange offices in the centre — rates are better than at the airport.',
        ru: 'Меняйте деньги в официальных обменниках в центре — курс лучше, чем в аэропорту.',
        ky: 'Акчаны борбордогу расмий алмаштыруу жайларында алмаштырыңыз — курсу аэропорттогудан жакшы.',
      },
      {
        en: 'Buy a local SIM card (passport required): mobile internet is cheap and covers most towns.',
        ru: 'Купите местную SIM-карту (нужен паспорт): мобильный интернет дешёвый и есть в большинстве городов.',
        ky: 'Жергиликтүү SIM-карта сатып алыңыз (паспорт керек): мобилдик интернет арзан жана көпчүлүк шаарларда бар.',
      },
    ],
    road: {
      en: 'Taxis via apps (Yandex Go, Namba) are cheap; Manas airport is about 30 km / 40 min away.',
      ru: 'Такси через приложения (Yandex Go, Namba) недорогие; до аэропорта «Манас» около 30 км / 40 мин.',
      ky: 'Тиркемелер аркылуу такси (Yandex Go, Namba) арзан; «Манас» аэропортуна чейин болжол менен 30 км / 40 мүн.',
    },
  },
  {
    id: 'ala-archa',
    name: { en: 'Ala-Archa National Park', ru: 'Нацпарк Ала-Арча', ky: 'Ала-Арча улуттук паркы' },
    aliases: ['ala-archa', 'ala archa', 'ала-арча', 'ак-сай', 'ak-sai'],
    region: 'chuy',
    lat: 42.5645,
    lng: 74.4828,
    altitude: 2150,
    image: img('day2AlaArcha'),
    gallery: [img('day2AlaArcha'), img('alaArchaCover')],
    icon: 'forest',
    tags: ['Mountains', 'Hiking', 'Photography'],
    popularity: 5,
    season: [1, 12],
    maxNights: 1,
    activityCost: 6,
    tagline: {
      en: 'Glacier gorge 40 km from the capital',
      ru: 'Ледниковое ущелье в 40 км от столицы',
      ky: 'Борбордон 40 км алыстыктагы мөңгүлүү капчыгай',
    },
    summary: {
      en: 'Juniper forests, a rushing river and 4,000-metre peaks right above Bishkek. Trails range from an easy riverside walk to a full day up to the Ak-Sai glacier.',
      ru: 'Арчовые леса, бурная река и четырёхтысячники прямо над Бишкеком. Тропы — от лёгкой прогулки вдоль реки до целого дня подъёма к леднику Ак-Сай.',
      ky: 'Арча токойлору, шар аккан дарыя жана Бишкектин дал үстүндөгү төрт миң метрлик чокулар. Жолдор — дарыянын боюндагы жеңил сейилдөөдөн Ак-Сай мөңгүсүнө чейинки бир күндүк жүрүшкө чейин.',
    },
    timeNeeded: { en: 'Half day to full day', ru: 'От полудня до целого дня', ky: 'Жарым күндөн бир күнгө чейин' },
    activities: [
      {
        icon: 'hiking',
        tags: ['Hiking', 'Mountains', 'Adventure'],
        title: { en: 'Hike to the Ak-Sai waterfall', ru: 'Поход к водопаду Ак-Сай', ky: 'Ак-Сай шаркыратмасына жүрүш' },
        desc: {
          en: 'About 3 hours up from the alpine camp through juniper slopes; take water and layers.',
          ru: 'Около 3 часов подъёма от альплагеря по арчовым склонам; возьмите воду и тёплую одежду.',
          ky: 'Альплагерден арча баскан капталдар аркылуу болжол менен 3 саат өйдө; суу жана жылуу кийим алыңыз.',
        },
      },
      {
        icon: 'nature_people',
        tags: ['Photography', 'Mountains'],
        title: { en: 'Riverside walk', ru: 'Прогулка вдоль реки', ky: 'Дарыянын боюнда сейилдөө' },
        desc: {
          en: 'An easy flat trail along the Ala-Archa river with views of the Korona peaks.',
          ru: 'Лёгкая ровная тропа вдоль реки Ала-Арча с видом на пики Короны.',
          ky: 'Ала-Арча дарыясын бойлогон жеңил, түз жол, Корона чокуларына көрүнүш.',
        },
      },
      {
        icon: 'landscape',
        tags: ['Hiking', 'Adventure', 'Mountains'],
        title: { en: 'Ratsek hut & Ak-Sai glacier', ru: 'Хижина Рацека и ледник Ак-Сай', ky: 'Рацек үйчөсү жана Ак-Сай мөңгүсү' },
        desc: {
          en: 'A demanding full-day climb to 3,350 m for fit hikers; start early.',
          ru: 'Сложный подъём на 3350 м на целый день для подготовленных; выходите рано.',
          ky: 'Даярдыгы бар адамдар үчүн 3350 м бийиктикке бир күндүк оор жүрүш; эрте чыгыңыз.',
        },
      },
    ],
    stays: {
      budget: { en: 'Day trip, back to Bishkek', ru: 'Однодневная поездка, ночлег в Бишкеке', ky: 'Бир күндүк сапар, Бишкекте түнөө' },
      comfort: { en: 'Mountain hotel at the park entrance', ru: 'Горная гостиница у входа в парк', ky: 'Парктын кире беришиндеги тоо мейманканасы' },
      luxury: { en: 'Chalet-style resort in the foothills', ru: 'Курорт-шале в предгорьях', ky: 'Тоо этегиндеги шале-курорт' },
    },
    tips: [
      {
        en: 'Entry to the national park is paid; carry cash.',
        ru: 'Въезд в нацпарк платный; возьмите наличные.',
        ky: 'Улуттук паркка кирүү акылуу; накталай акча алыңыз.',
      },
      {
        en: 'Weekends are busy — come on a weekday morning.',
        ru: 'В выходные многолюдно — лучше приехать в будний день утром.',
        ky: 'Дем алыш күндөрү эл көп — иш күнү эртең менен келгениңиз жакшы.',
      },
    ],
    road: {
      en: '40 km / 50 min from Bishkek by paved road; taxi or own car (no regular bus to the camp).',
      ru: '40 км / 50 мин от Бишкека по асфальту; такси или своя машина (регулярного автобуса до лагеря нет).',
      ky: 'Бишкектен 40 км / 50 мүн асфальт жол менен; такси же өз унааңыз (лагерге туруктуу автобус жок).',
    },
  },
  {
    id: 'burana',
    name: { en: 'Burana Tower', ru: 'Башня Бурана', ky: 'Бурана мунарасы' },
    aliases: ['burana', 'бурана', 'tokmok', 'токмок', 'balasagun'],
    region: 'chuy',
    lat: 42.7472,
    lng: 75.25,
    altitude: 1050,
    image: img('photo-burana-1'),
    gallery: [img('photo-burana-2'), img('photo-burana-3')],
    icon: 'mosque',
    tags: ['Silk Road History', 'Photography'],
    popularity: 4,
    season: [1, 12],
    maxNights: 1,
    activityCost: 3,
    tagline: {
      en: 'An 11th-century minaret of ancient Balasagun',
      ru: 'Минарет XI века древнего Баласагуна',
      ky: 'Байыркы Баласагундун XI кылымдагы мунарасы',
    },
    summary: {
      en: 'What remains of the Karakhanid capital: a minaret you can climb, a field of stone balbal figures and a small museum. An easy stop on the way to Issyk-Kul.',
      ru: 'То, что осталось от столицы Караханидов: минарет, на который можно подняться, поле каменных балбалов и небольшой музей. Удобная остановка по пути на Иссык-Куль.',
      ky: 'Карахандардын борборунан калган эстеликтер: чыгууга боло турган мунара, таш балбалдар талаасы жана чакан музей. Ысык-Көлгө баратканда ыңгайлуу аялдама.',
    },
    timeNeeded: { en: '1–2 hours', ru: '1–2 часа', ky: '1–2 саат' },
    activities: [
      {
        icon: 'stairs',
        tags: ['Silk Road History', 'Photography'],
        title: { en: 'Climb the minaret', ru: 'Подъём на минарет', ky: 'Мунарага чыгуу' },
        desc: {
          en: 'A narrow dark staircase leads to a platform with views of the Chuy valley.',
          ru: 'Узкая тёмная лестница ведёт на площадку с видом на Чуйскую долину.',
          ky: 'Тар караңгы шаты Чүй өрөөнү көрүнгөн аянтчага алып чыгат.',
        },
      },
      {
        icon: 'emoji_people',
        tags: ['Silk Road History', 'Nomadic Culture'],
        title: { en: 'Balbal stone figures', ru: 'Каменные балбалы', ky: 'Таш балбалдар' },
        desc: {
          en: 'Turkic-era stone statues collected from across the region.',
          ru: 'Каменные изваяния тюркской эпохи, собранные со всего региона.',
          ky: 'Аймактын ар кайсы жеринен чогултулган түрк доорундагы таш эстеликтер.',
        },
      },
    ],
    stays: {
      budget: { en: 'Guesthouse in Tokmok', ru: 'Гестхаус в Токмоке', ky: 'Токмоктогу конок үй' },
      comfort: { en: 'Usually a stop, not an overnight', ru: 'Обычно остановка, без ночёвки', ky: 'Адатта аялдама, түнөбөйт' },
      luxury: { en: 'Usually a stop, not an overnight', ru: 'Обычно остановка, без ночёвки', ky: 'Адатта аялдама, түнөбөйт' },
    },
    tips: [
      {
        en: 'The staircase inside is steep and unlit — use a phone torch.',
        ru: 'Лестница внутри крутая и без света — пригодится фонарик телефона.',
        ky: 'Ичиндеги шаты тик жана жарыгы жок — телефондун фонары керек болот.',
      },
    ],
    road: {
      en: '80 km / 1.5 h east of Bishkek, 12 km off the Issyk-Kul highway near Tokmok.',
      ru: '80 км / 1,5 ч к востоку от Бишкека, в 12 км от трассы на Иссык-Куль у Токмока.',
      ky: 'Бишкектен чыгышты карай 80 км / 1,5 саат, Токмоктун жанында Ысык-Көл трассасынан 12 км.',
    },
  },
  {
    id: 'chong-kemin',
    name: { en: 'Chong-Kemin Valley', ru: 'Долина Чон-Кемин', ky: 'Чоң-Кемин өрөөнү' },
    aliases: ['chong-kemin', 'chong kemin', 'чон-кемин', 'чоң-кемин', 'kemin'],
    region: 'chuy',
    lat: 42.78,
    lng: 76.17,
    altitude: 1500,
    image: img('photo-chong-kemin-1'),
    gallery: [img('photo-chong-kemin-2')],
    icon: 'grass',
    tags: ['Mountains', 'Hiking', 'Nomadic Culture', 'Adventure'],
    popularity: 3,
    season: [4, 10],
    maxNights: 2,
    activityCost: 15,
    tagline: {
      en: 'Quiet national-park valley with horses and rivers',
      ru: 'Тихая долина-нацпарк с лошадьми и реками',
      ky: 'Жылкылар жана дарыялар бар тынч улуттук парк өрөөнү',
    },
    summary: {
      en: 'A long green valley between the Kungey and Zailiysky ranges. Family guesthouses offer horse riding, and rafting on the Chuy river runs nearby in summer.',
      ru: 'Длинная зелёная долина между хребтами Кунгей и Заилийский. Семейные гостевые дома предлагают конные прогулки, а летом рядом сплав по реке Чу.',
      ky: 'Күңгөй жана Иле Ала-Тоосунун ортосундагы узун жашыл өрөөн. Үй-бүлөлүк конок үйлөрү ат минүүнү сунушташат, жайында жакын жерде Чүй дарыясында рафтинг бар.',
    },
    timeNeeded: { en: '1–2 days', ru: '1–2 дня', ky: '1–2 күн' },
    activities: [
      {
        icon: 'bedroom_baby',
        tags: ['Nomadic Culture', 'Adventure'],
        title: { en: 'Horse ride into the valley', ru: 'Конная прогулка по долине', ky: 'Өрөөн боюнча ат менен сейилдөө' },
        desc: {
          en: 'Half-day ride with a local guide through meadows and spruce slopes.',
          ru: 'Полудневная прогулка с местным проводником по лугам и еловым склонам.',
          ky: 'Жергиликтүү жол көрсөткүч менен шалбаалар жана карагайлуу капталдар аркылуу жарым күндүк сейил.',
        },
      },
      {
        icon: 'kayaking',
        tags: ['Adventure'],
        title: { en: 'Rafting on the Chuy river', ru: 'Рафтинг по реке Чу', ky: 'Чүй дарыясында рафтинг' },
        desc: {
          en: 'Summer rafting trips of 2–3 hours with operators near the valley mouth.',
          ru: 'Летние сплавы на 2–3 часа с операторами у входа в долину.',
          ky: 'Өрөөндүн оозундагы операторлор менен жайкы 2–3 сааттык сүзүү.',
        },
      },
      {
        icon: 'hiking',
        tags: ['Hiking', 'Mountains'],
        title: { en: 'Walk to the spruce forest', ru: 'Пешая прогулка к ельнику', ky: 'Карагай токоюна жөө сейилдөө' },
        desc: {
          en: 'Easy trails from the village up the side valleys.',
          ru: 'Лёгкие тропы от села вверх по боковым ущельям.',
          ky: 'Айылдан каптал капчыгайларды бойлой өйдө карай жеңил жолдор.',
        },
      },
    ],
    stays: {
      budget: { en: 'Family homestay in the village', ru: 'Семейный гостевой дом в селе', ky: 'Айылдагы үй-бүлөлүк конок үй' },
      comfort: { en: 'Guest lodge with home cooking', ru: 'Гостевой лодж с домашней кухней', ky: 'Үй тамагы менен конок лоджу' },
      luxury: { en: 'Eco-lodge with private cottages', ru: 'Эко-лодж с отдельными коттеджами', ky: 'Жеке коттедждери бар эко-лодж' },
      yurt: { en: 'Yurt camp in the upper valley', ru: 'Юрточный лагерь в верхней части долины', ky: 'Өрөөндүн жогору жагындагы боз үй лагери' },
    },
    tips: [
      {
        en: 'Book riding a day ahead through your guesthouse.',
        ru: 'Конную прогулку бронируйте за день через гостевой дом.',
        ky: 'Ат менен сейилдөөнү конок үй аркылуу бир күн мурун брондоңуз.',
      },
    ],
    road: {
      en: 'About 140 km / 2.5 h from Bishkek; the last 30 km up the valley is a decent gravel road.',
      ru: 'Около 140 км / 2,5 ч от Бишкека; последние 30 км вверх по долине — сносная грунтовка.',
      ky: 'Бишкектен болжол менен 140 км / 2,5 саат; өрөөн боюнча акыркы 30 км — жакшы шагыл жол.',
    },
  },
  {
    id: 'cholpon-ata',
    name: { en: 'Cholpon-Ata', ru: 'Чолпон-Ата', ky: 'Чолпон-Ата' },
    aliases: ['cholpon-ata', 'cholpon ata', 'чолпон-ата', 'issyk-kul north', 'северный берег'],
    region: 'issyk-kul',
    lat: 42.65,
    lng: 77.08,
    altitude: 1610,
    image: img('issykKulCover'),
    gallery: [img('issykKulCover')],
    icon: 'waves',
    tags: ['Lakes', 'Silk Road History', 'Photography'],
    popularity: 4,
    season: [1, 12],
    maxNights: 2,
    activityCost: 8,
    tagline: {
      en: 'North shore of Issyk-Kul: beaches and petroglyphs',
      ru: 'Северный берег Иссык-Куля: пляжи и петроглифы',
      ky: 'Ысык-Көлдүн түндүк жээги: пляждар жана петроглифтер',
    },
    summary: {
      en: 'The resort town of the north shore. Boulders carved with ancient petroglyphs sit above the lake, and in July–August the water is warm enough to swim.',
      ru: 'Курортный город северного берега. Над озером — поле валунов с древними петроглифами, а в июле–августе вода достаточно тёплая для купания.',
      ky: 'Түндүк жээктеги курорттук шаар. Көлдүн үстүндө байыркы петроглифтер чегилген таштар талаасы, июль–августта суу сууга түшкөнгө жетиштүү жылуу.',
    },
    timeNeeded: { en: '1 day', ru: '1 день', ky: '1 күн' },
    activities: [
      {
        icon: 'history_edu',
        tags: ['Silk Road History', 'Photography'],
        title: { en: 'Open-air petroglyph museum', ru: 'Музей петроглифов под открытым небом', ky: 'Ачык асман астындагы петроглифтер музейи' },
        desc: {
          en: 'Ibex, deer and hunting scenes carved into boulders thousands of years ago.',
          ru: 'Козероги, олени и сцены охоты, высеченные на валунах тысячи лет назад.',
          ky: 'Миңдеген жыл мурун таштарга чегилген текелер, бугулар жана аңчылык көрүнүштөрү.',
        },
      },
      {
        icon: 'pool',
        tags: ['Lakes'],
        title: { en: 'Swim or a boat trip on the lake', ru: 'Купание или прогулка на катере', ky: 'Көлдө сууга түшүү же катерде сейилдөө' },
        desc: {
          en: 'The lake never freezes; swimming season peaks in July and August.',
          ru: 'Озеро не замерзает; пик купального сезона — июль и август.',
          ky: 'Көл тоңбойт; сууга түшүү мезгилинин туу чокусу — июль жана август.',
        },
      },
      {
        icon: 'theater_comedy',
        tags: ['Nomadic Culture'],
        title: { en: 'Ruh Ordo cultural centre', ru: 'Культурный центр «Рух Ордо»', ky: '«Рух Ордо» маданий борбору' },
        desc: {
          en: 'A lakeside park with chapels of world religions and a gallery about Aitmatov.',
          ru: 'Парк на берегу с часовнями мировых религий и галереей об Айтматове.',
          ky: 'Дүйнөлүк диндердин чиркөөлөрү жана Айтматов тууралуу галереясы бар жээктеги парк.',
        },
      },
    ],
    stays: {
      budget: { en: 'Guesthouse a few blocks from the shore', ru: 'Гестхаус в паре кварталов от берега', ky: 'Жээктен бир нече квартал алыстыктагы конок үй' },
      comfort: { en: 'Lakeside hotel with a private beach', ru: 'Отель на берегу с собственным пляжем', ky: 'Жеке пляжы бар жээктеги мейманкана' },
      luxury: { en: 'Resort with spa on the north shore', ru: 'Курорт со спа на северном берегу', ky: 'Түндүк жээктеги спасы бар курорт' },
    },
    tips: [
      {
        en: 'Summer weekends are crowded and prices rise — book ahead in July–August.',
        ru: 'Летом в выходные людно и цены растут — в июле–августе бронируйте заранее.',
        ky: 'Жайкы дем алыш күндөрү эл көп, баалар көтөрүлөт — июль–августта алдын ала брондоңуз.',
      },
    ],
    road: {
      en: 'About 250 km / 4 h from Bishkek via Boom gorge and Balykchy; frequent minibuses.',
      ru: 'Около 250 км / 4 ч от Бишкека через Боомское ущелье и Балыкчы; маршрутки ходят часто.',
      ky: 'Бишкектен Боом капчыгайы жана Балыкчы аркылуу болжол менен 250 км / 4 саат; маршруткалар көп жүрөт.',
    },
  },
  {
    id: 'karakol',
    name: { en: 'Karakol', ru: 'Каракол', ky: 'Каракол' },
    aliases: ['karakol', 'каракол', 'przhevalsk'],
    region: 'issyk-kul',
    lat: 42.4907,
    lng: 78.3936,
    altitude: 1750,
    image: img('day4Karakol'),
    gallery: [img('day4Karakol'), img('karakolCover')],
    icon: 'church',
    tags: ['Local Food', 'Silk Road History', 'Hiking', 'Mountains'],
    popularity: 5,
    season: [1, 12],
    maxNights: 2,
    activityCost: 8,
    hub: true,
    tagline: {
      en: 'Trekking capital with a wooden cathedral and Dungan food',
      ru: 'Столица треккинга с деревянным собором и дунганской кухней',
      ky: 'Жыгач собору жана дуңган тамагы бар треккинг борбору',
    },
    summary: {
      en: 'A calm town at the eastern end of Issyk-Kul and the base for treks to Ala-Kul and Altyn-Arashan. Famous for its wooden Orthodox cathedral, a Dungan mosque built without nails and ashlan-fu noodles.',
      ru: 'Спокойный город на восточном краю Иссык-Куля и база для походов на Ала-Куль и Алтын-Арашан. Знаменит деревянным православным собором, дунганской мечетью без единого гвоздя и лапшой ашлян-фу.',
      ky: 'Ысык-Көлдүн чыгыш четиндеги тынч шаар, Ала-Көл жана Алтын-Арашанга жүрүштөр үчүн база. Жыгач православ собору, бир да мык колдонулбай курулган дуңган мечити жана ашлямфу менен белгилүү.',
    },
    timeNeeded: { en: '1–2 days', ru: '1–2 дня', ky: '1–2 күн' },
    activities: [
      {
        icon: 'church',
        tags: ['Silk Road History', 'Photography'],
        title: { en: 'Holy Trinity Cathedral', ru: 'Свято-Троицкий собор', ky: 'Ыйык Троица собору' },
        desc: {
          en: 'A late-19th-century wooden cathedral in a quiet park.',
          ru: 'Деревянный собор конца XIX века в тихом парке.',
          ky: 'Тынч парктагы XIX кылымдын аягындагы жыгач собор.',
        },
      },
      {
        icon: 'mosque',
        tags: ['Silk Road History'],
        title: { en: 'Dungan Mosque', ru: 'Дунганская мечеть', ky: 'Дуңган мечити' },
        desc: {
          en: 'Built in the early 1900s in Chinese pagoda style without a single nail.',
          ru: 'Построена в начале 1900-х в стиле китайской пагоды без единого гвоздя.',
          ky: '1900-жылдардын башында кытай пагодасы стилинде бир да мыксыз курулган.',
        },
      },
      {
        icon: 'ramen_dining',
        tags: ['Local Food'],
        title: { en: 'Ashlan-fu at the bazaar', ru: 'Ашлян-фу на базаре', ky: 'Базарда ашлямфу' },
        desc: {
          en: 'Cold spicy noodle soup with a fried potato pirozhok — the local lunch.',
          ru: 'Холодный острый суп с лапшой и жареным пирожком с картошкой — местный обед.',
          ky: 'Ачуу муздак кесме шорпо жана картошка салынган куурулган пирожок — жергиликтүү түшкү тамак.',
        },
      },
      {
        icon: 'hiking',
        tags: ['Hiking', 'Mountains', 'Adventure'],
        title: { en: 'Day hike in Karakol gorge', ru: 'Однодневный поход в Каракольское ущелье', ky: 'Каракол капчыгайына бир күндүк жүрүш' },
        desc: {
          en: 'Spruce forest and river trails; the multi-day Ala-Kul lake trek starts here.',
          ru: 'Тропы через ельник вдоль реки; отсюда начинается многодневный поход к озеру Ала-Куль.',
          ky: 'Карагай токою аркылуу дарыянын боюндагы жолдор; Ала-Көлгө көп күндүк жүрүш ушул жерден башталат.',
        },
      },
      {
        icon: 'pets',
        tags: ['Nomadic Culture', 'Photography'],
        title: { en: 'Sunday animal market', ru: 'Воскресный скотный рынок', ky: 'Жекшембилик мал базары' },
        desc: {
          en: 'Horses, sheep and cattle traded at dawn on Sundays — a real slice of rural life.',
          ru: 'На рассвете по воскресеньям торгуют лошадьми, овцами и коровами — настоящая сельская жизнь.',
          ky: 'Жекшемби күнү таң заарда жылкы, кой жана уй сатылат — чыныгы айыл турмушу.',
        },
      },
    ],
    stays: {
      budget: { en: 'Trekkers’ guesthouse', ru: 'Гестхаус для треккеров', ky: 'Треккерлер үчүн конок үй' },
      comfort: { en: 'Family-run boutique guesthouse', ru: 'Семейный бутик-гестхаус', ky: 'Үй-бүлөлүк бутик-конок үй' },
      luxury: { en: 'Best boutique hotel in town', ru: 'Лучший бутик-отель города', ky: 'Шаардагы эң мыкты бутик-мейманкана' },
    },
    tips: [
      {
        en: 'For treks, register with the local rescue service and check the weather.',
        ru: 'Перед походом зарегистрируйтесь в местной спасательной службе и проверьте погоду.',
        ky: 'Жүрүш алдында жергиликтүү куткаруу кызматына катталып, аба ырайын текшериңиз.',
      },
      {
        en: 'The animal market is only on Sunday mornings, roughly 5–10 am.',
        ru: 'Скотный рынок работает только по воскресеньям утром, примерно с 5 до 10 часов.',
        ky: 'Мал базары жекшемби күнү эртең менен гана, болжол менен саат 5тен 10го чейин иштейт.',
      },
    ],
    road: {
      en: 'About 400 km / 6–7 h from Bishkek along either shore; minibuses from Bishkek’s Western bus station.',
      ru: 'Около 400 км / 6–7 ч от Бишкека по любому берегу; маршрутки с Западного автовокзала Бишкека.',
      ky: 'Бишкектен эки жээктин бири менен болжол менен 400 км / 6–7 саат; Бишкектин Батыш автобекетинен маршруткалар.',
    },
  },
  {
    id: 'altyn-arashan',
    name: { en: 'Altyn-Arashan', ru: 'Алтын-Арашан', ky: 'Алтын-Арашан' },
    aliases: ['altyn-arashan', 'altyn arashan', 'алтын-арашан', 'arashan'],
    region: 'issyk-kul',
    lat: 42.37,
    lng: 78.61,
    altitude: 2600,
    image: img('photo-altyn-arashan-1'),
    gallery: [img('photo-altyn-arashan-2'), img('photo-altyn-arashan-3'), img('photo-altyn-arashan-4')],
    icon: 'hot_tub',
    tags: ['Mountains', 'Hiking', 'Adventure', 'Photography'],
    popularity: 4,
    needs4x4: true,
    season: [5, 10],
    maxNights: 1,
    activityCost: 10,
    tagline: {
      en: 'Hot springs in an alpine valley under Palatka peak',
      ru: 'Горячие источники в альпийской долине под пиком Палатка',
      ky: 'Палатка чокусунун астындагы альп өрөөнүндөгү ысык булактар',
    },
    summary: {
      en: 'A high valley reached on foot or by an old 4×4 truck. Natural hot pools, a rushing river and the 4,260 m Palatka peak make it a favourite overnight trip from Karakol.',
      ru: 'Высокогорная долина, куда добираются пешком или на старом грузовике-вездеходе. Природные горячие ванны, бурная река и пик Палатка (4260 м) — любимая ночёвка у гостей Каракола.',
      ky: 'Жөө же эски жолтандабас жүк ташуучу менен жетүүчү бийик өрөөн. Табигый ысык бассейндер, шар дарыя жана 4260 м Палатка чокусу аны Караколдон түнөп келүүчү сүйүктүү жайга айлантат.',
    },
    timeNeeded: { en: '1–2 days', ru: '1–2 дня', ky: '1–2 күн' },
    activities: [
      {
        icon: 'hot_tub',
        tags: ['Mountains'],
        title: { en: 'Soak in the hot springs', ru: 'Купание в горячих источниках', ky: 'Ысык булактарда жуунуу' },
        desc: {
          en: 'Simple stone bathhouses with mineral water at about 40 °C.',
          ru: 'Простые каменные купальни с минеральной водой около 40 °C.',
          ky: 'Болжол менен 40 °C минералдык суусу бар жөнөкөй таш мончолор.',
        },
      },
      {
        icon: 'hiking',
        tags: ['Hiking', 'Adventure'],
        title: { en: 'Hike up from Ak-Suu', ru: 'Пеший подъём от Ак-Суу', ky: 'Ак-Суудан жөө көтөрүлүү' },
        desc: {
          en: 'About 5–6 hours along the river through spruce forest.',
          ru: 'Около 5–6 часов вдоль реки через ельник.',
          ky: 'Карагай токою аркылуу дарыяны бойлой болжол менен 5–6 саат.',
        },
      },
      {
        icon: 'photo_camera',
        tags: ['Photography', 'Mountains'],
        title: { en: 'Palatka peak at sunrise', ru: 'Пик Палатка на рассвете', ky: 'Таң атканда Палатка чокусу' },
        desc: {
          en: 'Walk 30 minutes up the valley for the classic view.',
          ru: 'Пройдите 30 минут вверх по долине ради классического вида.',
          ky: 'Классикалык көрүнүш үчүн өрөөн боюнча 30 мүнөт өйдө басыңыз.',
        },
      },
    ],
    stays: {
      budget: { en: 'Mountain hut or tent', ru: 'Горный приют или палатка', ky: 'Тоо башпаанеги же чатыр' },
      comfort: { en: 'Guesthouse with private hot pool', ru: 'Гестхаус с собственной купальней', ky: 'Жеке ысык бассейни бар конок үй' },
      luxury: { en: 'Best guesthouse in the valley (basic by city standards)', ru: 'Лучший гестхаус долины (скромный по городским меркам)', ky: 'Өрөөндөгү эң мыкты конок үй (шаардык өлчөм боюнча жөнөкөй)' },
      yurt: { en: 'Yurt camp by the springs', ru: 'Юрточный лагерь у источников', ky: 'Булактардын жанындагы боз үй лагери' },
    },
    tips: [
      {
        en: 'No mobile signal in the valley; tell someone your plans.',
        ru: 'В долине нет мобильной связи; предупредите близких о своих планах.',
        ky: 'Өрөөндө мобилдик байланыш жок; жакындарыңызга пландарыңызды айтыңыз.',
      },
    ],
    road: {
      en: '15 km of rough track from Ak-Suu village (near Karakol): about 2–3 h by hired 4×4 truck.',
      ru: '15 км разбитой дороги от села Ак-Суу (рядом с Караколом): около 2–3 ч на нанятом вездеходе.',
      ky: 'Ак-Суу айылынан (Караколдун жанында) 15 км бузук жол: жалданган жолтандабас менен болжол менен 2–3 саат.',
    },
  },
  {
    id: 'jeti-oguz',
    name: { en: 'Jeti-Oguz', ru: 'Джети-Огуз', ky: 'Жети-Өгүз' },
    aliases: ['jeti-oguz', 'jeti oguz', 'джети-огуз', 'жети-өгүз', 'seven bulls', 'kok-jaiyk', 'valley of flowers'],
    region: 'issyk-kul',
    lat: 42.33,
    lng: 78.2386,
    altitude: 2200,
    image: img('day5JetiOguz'),
    gallery: [img('day5JetiOguz'), img('jetiOguzCover'), img('brokenHeartView'), img('valleyOfFlowers'), img('jetiThumb1')],
    icon: 'filter_hdr',
    tags: ['Mountains', 'Photography', 'Hiking', 'Nomadic Culture'],
    popularity: 5,
    season: [4, 10],
    maxNights: 1,
    activityCost: 15,
    tagline: {
      en: 'Red cliffs of the Seven Bulls and the Valley of Flowers',
      ru: 'Красные скалы «Семь быков» и Долина цветов',
      ky: '«Жети өгүз» кызыл аскалары жана Гүлдөр өрөөнү',
    },
    summary: {
      en: 'Red sandstone cliffs against dark spruce forest, 30 km from Karakol. Above the gorge lies Kok-Jayik — the Valley of Flowers — with summer yurts and horses.',
      ru: 'Красные песчаниковые скалы на фоне тёмного ельника в 30 км от Каракола. Выше ущелья — урочище Кок-Жайык, «Долина цветов», с летними юртами и лошадьми.',
      ky: 'Караколдон 30 км алыстыкта, кара карагай токоюнун фонундагы кызыл кумдук аскалар. Капчыгайдын жогору жагында — жайкы боз үйлөр жана жылкылар бар Көк-Жайык, «Гүлдөр өрөөнү».',
    },
    timeNeeded: { en: 'Half day to 1 day', ru: 'От полудня до дня', ky: 'Жарым күндөн бир күнгө чейин' },
    activities: [
      {
        icon: 'filter_hdr',
        tags: ['Photography', 'Mountains'],
        title: { en: 'Seven Bulls & Broken Heart rocks', ru: 'Скалы «Семь быков» и «Разбитое сердце»', ky: '«Жети өгүз» жана «Жарылган жүрөк» аскалары' },
        desc: {
          en: 'Short walk to a viewpoint above the sanatorium for the classic photo.',
          ru: 'Короткая прогулка на смотровую над санаторием ради классического кадра.',
          ky: 'Классикалык сүрөт үчүн санаторийдин үстүндөгү көрүү аянтчасына кыска сейил.',
        },
      },
      {
        icon: 'bedroom_baby',
        tags: ['Nomadic Culture', 'Adventure', 'Hiking'],
        title: { en: 'Ride to the Valley of Flowers', ru: 'Верхом в Долину цветов', ky: 'Ат менен Гүлдөр өрөөнүнө' },
        desc: {
          en: 'Two hours on horseback to the Kok-Jayik meadows; best in June–July.',
          ru: 'Два часа верхом до лугов Кок-Жайык; лучше всего в июне–июле.',
          ky: 'Көк-Жайык шалбааларына чейин ат менен эки саат; июнь–июлда эң сонун.',
        },
      },
      {
        icon: 'local_cafe',
        tags: ['Nomadic Culture', 'Local Food'],
        title: { en: 'Kymyz in a shepherd’s yurt', ru: 'Кымыз в юрте пастухов', ky: 'Малчылардын боз үйүндө кымыз' },
        desc: {
          en: 'In summer, herders sell fresh kymyz and boorsok in the pastures.',
          ru: 'Летом пастухи угощают свежим кымызом и боорсоками прямо на пастбище.',
          ky: 'Жайында малчылар жайлоодо жаңы кымыз жана боорсок сатышат.',
        },
      },
    ],
    stays: {
      budget: { en: 'Homestay in Jeti-Oguz village', ru: 'Гостевой дом в селе Джети-Огуз', ky: 'Жети-Өгүз айылындагы конок үй' },
      comfort: { en: 'Guesthouse in Karakol (30 min away)', ru: 'Гестхаус в Караколе (30 минут)', ky: 'Караколдогу конок үй (30 мүнөт)' },
      luxury: { en: 'Boutique hotel in Karakol', ru: 'Бутик-отель в Караколе', ky: 'Караколдогу бутик-мейманкана' },
      yurt: { en: 'Yurt camp in the Valley of Flowers', ru: 'Юрточный лагерь в Долине цветов', ky: 'Гүлдөр өрөөнүндөгү боз үй лагери' },
    },
    tips: [
      {
        en: 'The road to the sanatorium is paved; beyond it you need a 4×4 or a horse.',
        ru: 'До санатория дорога асфальтовая; дальше — вездеход или лошадь.',
        ky: 'Санаторийге чейин асфальт жол; андан ары — жолтандабас же ат.',
      },
    ],
    road: {
      en: '30 km / 40 min from Karakol; buses from Karakol a few times a day.',
      ru: '30 км / 40 мин от Каракола; автобусы из Каракола несколько раз в день.',
      ky: 'Караколдон 30 км / 40 мүн; Караколдон күнүнө бир нече жолу автобус жүрөт.',
    },
  },
  {
    id: 'skazka',
    name: { en: 'Skazka Canyon', ru: 'Каньон Сказка', ky: 'Жомок капчыгайы' },
    aliases: ['skazka', 'сказка', 'fairy tale', 'fairytale', 'жомок', 'tosor', 'тосор'],
    region: 'issyk-kul',
    lat: 42.1583,
    lng: 77.3514,
    altitude: 1750,
    image: img('photo-skazka-1'),
    gallery: [img('photo-skazka-2'), img('photo-skazka-3')],
    icon: 'terrain',
    tags: ['Photography', 'Hiking', 'Lakes'],
    popularity: 4,
    season: [1, 12],
    maxNights: 1,
    activityCost: 3,
    tagline: {
      en: 'Wind-carved red clay towers on the south shore',
      ru: 'Выточенные ветром красные глиняные башни южного берега',
      ky: 'Түштүк жээктеги шамал чеккен кызыл чопо мунаралар',
    },
    summary: {
      en: 'A labyrinth of red and orange ridges shaped like castles and dragons, a few minutes from the lake. The colours glow in late-afternoon light.',
      ru: 'Лабиринт красно-оранжевых гребней, похожих на замки и драконов, в нескольких минутах от озера. Краски вспыхивают в предвечернем свете.',
      ky: 'Көлдөн бир нече мүнөт алыстыктагы сепилдерге жана ажыдаарларга окшош кызыл-сары кырлардын лабиринти. Кечке жуук жарыкта түстөр жаркырайт.',
    },
    timeNeeded: { en: '1–2 hours', ru: '1–2 часа', ky: '1–2 саат' },
    activities: [
      {
        icon: 'photo_camera',
        tags: ['Photography', 'Hiking'],
        title: { en: 'Ridge walk at golden hour', ru: 'Прогулка по гребням в золотой час', ky: 'Алтын саатта кырлар боюнча сейил' },
        desc: {
          en: 'Easy paths between the formations with the lake and mountains behind.',
          ru: 'Лёгкие тропы между скалами с видом на озеро и горы.',
          ky: 'Аскалардын ортосундагы жеңил жолдор, көл жана тоолор көрүнөт.',
        },
      },
      {
        icon: 'beach_access',
        tags: ['Lakes'],
        title: { en: 'Swim at a south-shore beach', ru: 'Купание на пляже южного берега', ky: 'Түштүк жээктин пляжында сууга түшүү' },
        desc: {
          en: 'Quieter, wilder beaches than the north shore.',
          ru: 'Пляжи тише и диче, чем на северном берегу.',
          ky: 'Түндүк жээкке караганда тынч жана жапайы пляждар.',
        },
      },
    ],
    stays: {
      budget: { en: 'Guesthouse in Tosor or Tamga', ru: 'Гестхаус в Тосоре или Тамге', ky: 'Тосор же Тамгадагы конок үй' },
      comfort: { en: 'Lakeside yurt camp with beds', ru: 'Юрточный лагерь на берегу с кроватями', ky: 'Керебеттери бар жээктеги боз үй лагери' },
      luxury: { en: 'Glamping domes on the south shore', ru: 'Глэмпинг на южном берегу', ky: 'Түштүк жээктеги глэмпинг' },
      yurt: { en: 'Beach yurt camp near Tosor', ru: 'Пляжный юрточный лагерь у Тосора', ky: 'Тосордун жанындагы пляждагы боз үй лагери' },
    },
    tips: [
      {
        en: 'There is little shade — bring a hat and water.',
        ru: 'Тени почти нет — возьмите головной убор и воду.',
        ky: 'Көлөкө дээрлик жок — баш кийим жана суу алыңыз.',
      },
    ],
    road: {
      en: 'On the south-shore highway between Bokonbaevo and Barskoon; a short gravel turn-off.',
      ru: 'На трассе южного берега между Боконбаевом и Барскооном; короткий съезд по грунтовке.',
      ky: 'Бөкөнбаев менен Барскоондун ортосундагы түштүк жээк трассасында; кыска шагыл бурулуш.',
    },
  },
  {
    id: 'bokonbaevo',
    name: { en: 'Bokonbaevo', ru: 'Боконбаево', ky: 'Бөкөнбаев' },
    aliases: ['bokonbaevo', 'боконбаево', 'бөкөнбаев', 'south shore', 'южный берег', 'bel-tam'],
    region: 'issyk-kul',
    lat: 42.106,
    lng: 76.993,
    altitude: 1650,
    image: img('day3IssykKul'),
    gallery: [img('day3IssykKul'), img('yurtKumisTea')],
    icon: 'cruelty_free',
    tags: ['Nomadic Culture', 'Lakes', 'Photography'],
    popularity: 4,
    season: [1, 12],
    maxNights: 2,
    activityCost: 25,
    tagline: {
      en: 'Eagle hunters and yurt camps by the lake',
      ru: 'Беркутчи и юрточные лагеря у озера',
      ky: 'Көлдүн жээгиндеги бүркүтчүлөр жана боз үй лагерлери',
    },
    summary: {
      en: 'The heart of the south shore’s nomadic traditions: eagle-hunting demonstrations, felt-making workshops and yurt camps right on the beach.',
      ru: 'Сердце кочевых традиций южного берега: показательная охота с беркутом, мастерские войлока и юрточные лагеря прямо на пляже.',
      ky: 'Түштүк жээктин көчмөн салттарынын жүрөгү: бүркүт менен аңчылыктын көргөзмөсү, кийиз устаканалары жана пляждагы боз үй лагерлери.',
    },
    timeNeeded: { en: '1 day', ru: '1 день', ky: '1 күн' },
    activities: [
      {
        icon: 'cruelty_free',
        tags: ['Nomadic Culture', 'Photography'],
        title: { en: 'Eagle-hunting demonstration', ru: 'Показ охоты с беркутом', ky: 'Бүркүт менен аңчылыктын көргөзмөсү' },
        desc: {
          en: 'A berkutchi family shows how golden eagles are trained to hunt.',
          ru: 'Семья беркутчи показывает, как беркутов учат охотиться.',
          ky: 'Бүркүтчү үй-бүлө бүркүттү кантип аңчылыкка үйрөтүшөрүн көрсөтөт.',
        },
      },
      {
        icon: 'texture',
        tags: ['Nomadic Culture'],
        title: { en: 'Felt-making workshop', ru: 'Мастер-класс по войлоку', ky: 'Кийиз жасоо боюнча мастер-класс' },
        desc: {
          en: 'Make a small shyrdak pattern with local craftswomen.',
          ru: 'Сделайте небольшой узор ширдака вместе с местными мастерицами.',
          ky: 'Жергиликтүү чеберлер менен чакан шырдак оюмун жасаңыз.',
        },
      },
      {
        icon: 'nightlight',
        tags: ['Lakes', 'Photography'],
        title: { en: 'Sunset and stars at a beach yurt camp', ru: 'Закат и звёзды в юрточном лагере', ky: 'Боз үй лагеринде күн батыш жана жылдыздар' },
        desc: {
          en: 'Dinner in a yurt and a sky full of stars over the lake.',
          ru: 'Ужин в юрте и звёздное небо над озером.',
          ky: 'Боз үйдө кечки тамак жана көлдүн үстүндөгү жылдыздуу асман.',
        },
      },
    ],
    stays: {
      budget: { en: 'Community-tourism homestay', ru: 'Гостевой дом сельского туризма', ky: 'Айылдык туризмдин конок үйү' },
      comfort: { en: 'Lakeside yurt camp with shared bathrooms', ru: 'Юрточный лагерь на берегу с общими санузлами', ky: 'Жалпы ваннасы бар жээктеги боз үй лагери' },
      luxury: { en: 'Premium yurt camp with private bathrooms', ru: 'Премиум-юрты с отдельными санузлами', ky: 'Жеке ваннасы бар премиум боз үйлөр' },
      yurt: { en: 'Beach yurt camp', ru: 'Пляжный юрточный лагерь', ky: 'Пляждагы боз үй лагери' },
    },
    tips: [
      {
        en: 'Eagle shows are arranged through yurt camps or the CBT office — agree the price in advance.',
        ru: 'Показ с беркутом организуют юрточные лагеря или офис CBT — цену обговорите заранее.',
        ky: 'Бүркүт көргөзмөсүн боз үй лагерлери же CBT кеңсеси уюштурат — баасын алдын ала сүйлөшүңүз.',
      },
    ],
    road: {
      en: 'About 270 km / 4.5 h from Bishkek via Balykchy; minibuses from Bishkek and Balykchy.',
      ru: 'Около 270 км / 4,5 ч от Бишкека через Балыкчы; маршрутки из Бишкека и Балыкчы.',
      ky: 'Бишкектен Балыкчы аркылуу болжол менен 270 км / 4,5 саат; Бишкек жана Балыкчыдан маршруткалар.',
    },
  },
  {
    id: 'kochkor',
    name: { en: 'Kochkor', ru: 'Кочкор', ky: 'Кочкор' },
    aliases: ['kochkor', 'кочкор', 'kochkorka', 'кочкорка'],
    region: 'naryn',
    lat: 42.2167,
    lng: 75.75,
    altitude: 1800,
    image: img('yurtKumisTea'),
    gallery: [img('yurtKumisTea')],
    icon: 'texture',
    tags: ['Nomadic Culture', 'Local Food'],
    popularity: 3,
    season: [1, 12],
    maxNights: 1,
    activityCost: 10,
    tagline: {
      en: 'Felt carpets and the gateway to Song-Kul',
      ru: 'Войлочные ковры и ворота к Сон-Кулю',
      ky: 'Кийиз шырдактар жана Соң-Көлгө дарбаза',
    },
    summary: {
      en: 'A village famous for shyrdak felt carpets made by local women’s cooperatives. Most Song-Kul trips are arranged from here: drivers, horses and yurt bookings.',
      ru: 'Село, знаменитое войлочными ширдаками женских кооперативов. Отсюда организуют большинство поездок на Сон-Куль: водители, лошади, бронь юрт.',
      ky: 'Жергиликтүү аялдар кооперативдеринин кийиз шырдактары менен белгилүү айыл. Соң-Көлгө сапарлардын көбү ушул жерден уюштурулат: айдоочулар, аттар, боз үйлөрдү брондоо.',
    },
    timeNeeded: { en: 'Half day', ru: 'Полдня', ky: 'Жарым күн' },
    activities: [
      {
        icon: 'texture',
        tags: ['Nomadic Culture'],
        title: { en: 'Shyrdak cooperative', ru: 'Кооператив ширдаков', ky: 'Шырдак кооперативи' },
        desc: {
          en: 'See how felt carpets are dyed, cut and stitched — and buy straight from the makers.',
          ru: 'Посмотрите, как красят, режут и сшивают войлочные ковры, — и купите прямо у мастериц.',
          ky: 'Кийиз шырдактарды кантип боёп, кесип, тигишерин көрүп, чеберлердин өзүнөн сатып алыңыз.',
        },
      },
      {
        icon: 'restaurant',
        tags: ['Local Food', 'Nomadic Culture'],
        title: { en: 'Home-cooked dinner with a family', ru: 'Домашний ужин в семье', ky: 'Үй-бүлөдө үй тамагы' },
        desc: {
          en: 'Lagman, fresh bread and jam at a community-tourism homestay.',
          ru: 'Лагман, свежий хлеб и варенье в гостевом доме сельского туризма.',
          ky: 'Айылдык туризмдин конок үйүндө лагман, жаңы нан жана кыям.',
        },
      },
    ],
    stays: {
      budget: { en: 'Community-tourism homestay', ru: 'Гостевой дом сельского туризма', ky: 'Айылдык туризмдин конок үйү' },
      comfort: { en: 'Comfortable guesthouse with garden', ru: 'Уютный гестхаус с садом', ky: 'Бакчасы бар жайлуу конок үй' },
      luxury: { en: 'Best guesthouse in the village', ru: 'Лучший гестхаус села', ky: 'Айылдагы эң мыкты конок үй' },
    },
    tips: [
      {
        en: 'Arrange Song-Kul transport here a day in advance.',
        ru: 'Транспорт на Сон-Куль договаривайтесь здесь за день.',
        ky: 'Соң-Көлгө унааны ушул жерден бир күн мурун сүйлөшүңүз.',
      },
    ],
    road: {
      en: 'About 60 km / 1 h south of Balykchy; minibuses from Bishkek (about 4 h).',
      ru: 'Около 60 км / 1 ч к югу от Балыкчы; маршрутки из Бишкека (около 4 ч).',
      ky: 'Балыкчыдан түштүктү карай болжол менен 60 км / 1 саат; Бишкектен маршруткалар (болжол менен 4 саат).',
    },
  },
  {
    id: 'song-kul',
    name: { en: 'Song-Kul Lake', ru: 'Озеро Сон-Куль', ky: 'Соң-Көл' },
    aliases: ['song-kul', 'song kul', 'son-kul', 'сон-куль', 'соң-көл', 'сонкуль'],
    region: 'naryn',
    lat: 41.83,
    lng: 75.13,
    altitude: 3016,
    image: img('songKulCover'),
    gallery: [img('songKulCover'), img('yurtKumisTea')],
    icon: 'bedroom_baby',
    tags: ['Lakes', 'Nomadic Culture', 'Mountains', 'Photography', 'Adventure'],
    popularity: 5,
    needs4x4: true,
    season: [6, 9],
    maxNights: 2,
    activityCost: 15,
    tagline: {
      en: 'Alpine lake at 3,016 m with summer yurts and horses',
      ru: 'Высокогорное озеро на 3016 м с летними юртами и лошадьми',
      ky: 'Жайкы боз үйлөр жана жылкылар бар 3016 м бийиктиктеги көл',
    },
    summary: {
      en: 'A vast high lake surrounded by summer pastures. From June to September herders live here in yurts and host travellers: horse riding, kymyz and some of the darkest night skies in Central Asia.',
      ru: 'Огромное высокогорное озеро среди летних пастбищ. С июня по сентябрь здесь живут пастухи в юртах и принимают гостей: конные прогулки, кымыз и одно из самых тёмных ночных небес Центральной Азии.',
      ky: 'Жайкы жайлоолор курчаган зор бийик тоолуу көл. Июндан сентябрга чейин бул жерде малчылар боз үйлөрдө жашап, конок кабыл алышат: ат минүү, кымыз жана Борбордук Азиядагы эң караңгы түнкү асмандардын бири.',
    },
    timeNeeded: { en: '1–2 nights', ru: '1–2 ночи', ky: '1–2 түн' },
    activities: [
      {
        icon: 'bedroom_baby',
        tags: ['Nomadic Culture', 'Adventure'],
        title: { en: 'Horse ride along the shore', ru: 'Конная прогулка по берегу', ky: 'Жээкти бойлой ат менен сейил' },
        desc: {
          en: 'Ride with herders across the pastures; no experience needed for gentle routes.',
          ru: 'Прогулка с пастухами по пастбищам; для спокойных маршрутов опыт не нужен.',
          ky: 'Малчылар менен жайлоо аралап сейилдөө; жай маршруттар үчүн тажрыйба кереги жок.',
        },
      },
      {
        icon: 'local_cafe',
        tags: ['Nomadic Culture', 'Local Food'],
        title: { en: 'Kymyz and life in a yurt', ru: 'Кымыз и жизнь в юрте', ky: 'Кымыз жана боз үйдөгү жашоо' },
        desc: {
          en: 'Watch mare milking and help prepare dinner with the host family.',
          ru: 'Посмотрите дойку кобылиц и помогите хозяйке с ужином.',
          ky: 'Бээ саашты көрүп, үй ээсине кечки тамак даярдаганга жардам бериңиз.',
        },
      },
      {
        icon: 'nights_stay',
        tags: ['Photography'],
        title: { en: 'Stargazing', ru: 'Наблюдение за звёздами', ky: 'Жылдыздарды көрүү' },
        desc: {
          en: 'No light pollution: the Milky Way is visible on clear nights.',
          ru: 'Нет засветки: в ясные ночи виден Млечный Путь.',
          ky: 'Жарык булганышы жок: ачык түндөрү Саманчынын жолу көрүнөт.',
        },
      },
      {
        icon: 'hiking',
        tags: ['Hiking', 'Mountains'],
        title: { en: 'Walk up the surrounding ridge', ru: 'Подъём на окрестный хребет', ky: 'Тегеректеги кырга чыгуу' },
        desc: {
          en: 'A two-hour walk for a panorama of the whole lake.',
          ru: 'Двухчасовая прогулка ради панорамы всего озера.',
          ky: 'Бүт көлдүн панорамасы үчүн эки сааттык сейил.',
        },
      },
    ],
    stays: {
      budget: { en: 'Shepherd family yurt (shared)', ru: 'Юрта пастушьей семьи (общая)', ky: 'Малчы үй-бүлөнүн боз үйү (жалпы)' },
      comfort: { en: 'Yurt camp with private guest yurt', ru: 'Юрточный лагерь с отдельной гостевой юртой', ky: 'Өзүнчө конок боз үйү бар лагерь' },
      luxury: { en: 'Best yurt camp with heated yurts', ru: 'Лучший юрточный лагерь с отапливаемыми юртами', ky: 'Жылытылган боз үйлөрү бар эң мыкты лагерь' },
      yurt: { en: 'Shepherd yurt camp', ru: 'Пастушеский юрточный лагерь', ky: 'Малчылардын боз үй лагери' },
    },
    tips: [
      {
        en: 'Nights are cold even in July — bring a warm jacket and hat.',
        ru: 'Ночью холодно даже в июле — возьмите тёплую куртку и шапку.',
        ky: 'Июлда да түнкүсүн суук — жылуу куртка жана баш кийим алыңыз.',
      },
      {
        en: 'At 3,000 m, take it easy on the first evening and drink plenty of water.',
        ru: 'На высоте 3000 м в первый вечер не перенапрягайтесь и пейте много воды.',
        ky: '3000 м бийиктикте биринчи кечте өзүңүздү ашыкча чарчатпай, көп суу ичиңиз.',
      },
    ],
    road: {
      en: 'About 110 km / 3 h from Kochkor over the Kalmak-Ashuu pass (3,446 m); 4×4 recommended, road closed in winter.',
      ru: 'Около 110 км / 3 ч от Кочкора через перевал Калмак-Ашуу (3446 м); нужен внедорожник, зимой дорога закрыта.',
      ky: 'Кочкордон Калмак-Ашуу ашуусу (3446 м) аркылуу болжол менен 110 км / 3 саат; жолтандабас керек, кышында жол жабык.',
    },
  },
  {
    id: 'naryn',
    name: { en: 'Naryn', ru: 'Нарын', ky: 'Нарын' },
    aliases: ['naryn', 'нарын', 'salkyn-tor'],
    region: 'naryn',
    lat: 41.4287,
    lng: 75.9911,
    altitude: 2050,
    image: img('photo-naryn-1'),
    icon: 'water',
    tags: ['Mountains', 'Nomadic Culture'],
    popularity: 2,
    season: [1, 12],
    maxNights: 1,
    activityCost: 6,
    tagline: {
      en: 'Mountain town on the Naryn river',
      ru: 'Горный город на реке Нарын',
      ky: 'Нарын дарыясынын боюндагы тоолуу шаар',
    },
    summary: {
      en: 'A long town squeezed into the Naryn river gorge. A practical overnight on the way to Tash-Rabat, with the Salkyn-Tor national park just outside town.',
      ru: 'Вытянутый город в ущелье реки Нарын. Удобная ночёвка по пути на Таш-Рабат, а сразу за городом — нацпарк Салкын-Тор.',
      ky: 'Нарын дарыясынын капчыгайына созулган шаар. Таш-Рабатка баратканда ыңгайлуу түнөк, шаардын дал сыртында Салкын-Төр улуттук паркы.',
    },
    timeNeeded: { en: 'Overnight stop', ru: 'Остановка на ночь', ky: 'Түнөп өтүү' },
    activities: [
      {
        icon: 'forest',
        tags: ['Mountains', 'Hiking'],
        title: { en: 'Salkyn-Tor national park', ru: 'Нацпарк Салкын-Тор', ky: 'Салкын-Төр улуттук паркы' },
        desc: {
          en: 'Spruce valleys 15 km from town, good for a short walk.',
          ru: 'Еловые долины в 15 км от города — для короткой прогулки.',
          ky: 'Шаардан 15 км алыстыктагы карагайлуу өрөөндөр — кыска сейилге ылайыктуу.',
        },
      },
      {
        icon: 'mosque',
        tags: ['Nomadic Culture'],
        title: { en: 'Town mosque and riverside', ru: 'Городская мечеть и набережная', ky: 'Шаардык мечит жана дарыя жээги' },
        desc: {
          en: 'A stroll along the Naryn river at sunset.',
          ru: 'Прогулка вдоль Нарына на закате.',
          ky: 'Күн батарда Нарындын боюнда сейилдөө.',
        },
      },
    ],
    stays: {
      budget: { en: 'Guesthouse in town', ru: 'Гестхаус в городе', ky: 'Шаардагы конок үй' },
      comfort: { en: 'Town hotel', ru: 'Городская гостиница', ky: 'Шаардык мейманкана' },
      luxury: { en: 'Best hotel in Naryn', ru: 'Лучшая гостиница Нарына', ky: 'Нарындагы эң мыкты мейманкана' },
    },
    tips: [
      {
        en: 'Fill up the tank and get cash here before heading to Tash-Rabat.',
        ru: 'Перед Таш-Рабатом заправьтесь и снимите наличные здесь.',
        ky: 'Таш-Рабатка жөнөөрдөн мурун ушул жерден май куюп, накталай акча алыңыз.',
      },
    ],
    road: {
      en: 'About 125 km / 2 h from Kochkor on a good paved road.',
      ru: 'Около 125 км / 2 ч от Кочкора по хорошему асфальту.',
      ky: 'Кочкордон жакшы асфальт жол менен болжол менен 125 км / 2 саат.',
    },
  },
  {
    id: 'tash-rabat',
    name: { en: 'Tash-Rabat', ru: 'Таш-Рабат', ky: 'Таш-Рабат' },
    aliases: ['tash-rabat', 'tash rabat', 'таш-рабат', 'ташрабат', 'caravanserai'],
    region: 'naryn',
    lat: 40.82,
    lng: 75.29,
    altitude: 3200,
    image: img('tashRabatCover'),
    gallery: [img('tashRabatGate'), img('tashRabatYurts'), img('tashRabatValley')],
    icon: 'fort',
    tags: ['Silk Road History', 'Mountains', 'Nomadic Culture', 'Photography'],
    popularity: 4,
    needs4x4: true,
    season: [6, 9],
    maxNights: 1,
    activityCost: 10,
    tagline: {
      en: 'Stone Silk Road caravanserai at 3,200 m',
      ru: 'Каменный караван-сарай Шёлкового пути на 3200 м',
      ky: '3200 м бийиктиктеги Жибек жолунун таш кербен сарайы',
    },
    summary: {
      en: 'A remarkably preserved stone caravanserai in a remote valley near the Chinese border, where merchants once sheltered before the Torugart pass. Summer yurt camps stand nearby.',
      ru: 'Удивительно сохранившийся каменный караван-сарай в глухой долине у китайской границы — здесь купцы укрывались перед перевалом Торугарт. Рядом летом стоят юрточные лагеря.',
      ky: 'Кытай чек арасына жакын алыскы өрөөндөгү укмуштуудай сакталып калган таш кербен сарай — соодагерлер Торугарт ашуусунун алдында ушул жерде баш калкалашкан. Жайында жанында боз үй лагерлери турат.',
    },
    timeNeeded: { en: '1 night', ru: '1 ночь', ky: '1 түн' },
    activities: [
      {
        icon: 'fort',
        tags: ['Silk Road History', 'Photography'],
        title: { en: 'Explore the caravanserai', ru: 'Осмотр караван-сарая', ky: 'Кербен сарайды кыдыруу' },
        desc: {
          en: 'Dozens of small domed rooms around a central hall, lit by a torch.',
          ru: 'Десятки маленьких купольных комнат вокруг центрального зала — с фонариком.',
          ky: 'Борбордук залды курчаган ондогон кичинекей күмбөздүү бөлмөлөр — фонарь менен.',
        },
      },
      {
        icon: 'bedroom_baby',
        tags: ['Nomadic Culture', 'Adventure'],
        title: { en: 'Horse ride up the valley', ru: 'Конная прогулка вверх по долине', ky: 'Өрөөн боюнча ат менен сейил' },
        desc: {
          en: 'Ride towards the ridge for views of Chatyr-Kul (the lake itself needs a border permit).',
          ru: 'Поездка к гребню с видом в сторону Чатыр-Куля (к самому озеру нужен пограничный пропуск).',
          ky: 'Чатыр-Көлдү көздөй кырга чейин сейил (көлдүн өзүнө чек ара уруксаты керек).',
        },
      },
    ],
    stays: {
      budget: { en: 'Shared yurt at the camp', ru: 'Общая юрта в лагере', ky: 'Лагердеги жалпы боз үй' },
      comfort: { en: 'Private yurt at the camp', ru: 'Отдельная юрта в лагере', ky: 'Лагердеги өзүнчө боз үй' },
      luxury: { en: 'Best yurt camp in the valley', ru: 'Лучший юрточный лагерь долины', ky: 'Өрөөндөгү эң мыкты боз үй лагери' },
      yurt: { en: 'Yurt camp by the caravanserai', ru: 'Юрточный лагерь у караван-сарая', ky: 'Кербен сарайдын жанындагы боз үй лагери' },
    },
    tips: [
      {
        en: 'At 3,200 m nights can drop below zero even in summer.',
        ru: 'На высоте 3200 м ночью даже летом бывает ниже нуля.',
        ky: '3200 м бийиктикте жайында да түнкүсүн нөлдөн төмөн болушу мүмкүн.',
      },
      {
        en: 'Chatyr-Kul and the Torugart area are a border zone — a permit is required in advance.',
        ru: 'Чатыр-Куль и район Торугарта — погранзона, нужен заранее оформленный пропуск.',
        ky: 'Чатыр-Көл жана Торугарт аймагы — чек ара зонасы, алдын ала уруксат керек.',
      },
    ],
    road: {
      en: 'About 110 km / 2.5 h from Naryn via At-Bashy; the last 15 km is gravel.',
      ru: 'Около 110 км / 2,5 ч от Нарына через Ат-Башы; последние 15 км — грунтовка.',
      ky: 'Нарындан Ат-Башы аркылуу болжол менен 110 км / 2,5 саат; акыркы 15 км — шагыл жол.',
    },
  },
  {
    id: 'suusamyr',
    name: { en: 'Suusamyr Valley', ru: 'Долина Суусамыр', ky: 'Суусамыр өрөөнү' },
    aliases: ['suusamyr', 'суусамыр', 'too-ashuu', 'ala-bel'],
    region: 'chuy',
    lat: 42.15,
    lng: 73.9,
    altitude: 2200,
    image: img('photo-suusamyr-1'),
    gallery: [img('photo-suusamyr-2')],
    icon: 'landscape',
    tags: ['Mountains', 'Nomadic Culture', 'Photography'],
    popularity: 3,
    season: [5, 10],
    maxNights: 1,
    activityCost: 5,
    tagline: {
      en: 'High summer pastures on the road south',
      ru: 'Высокогорные летние пастбища на пути на юг',
      ky: 'Түштүккө бара жаткан жолдогу бийик жайлоолор',
    },
    summary: {
      en: 'A wide valley between two high passes on the Bishkek–Osh highway. In summer it fills with yurts where herders sell kymyz by the road.',
      ru: 'Широкая долина между двумя высокими перевалами на трассе Бишкек–Ош. Летом она полна юрт, а пастухи продают кымыз прямо у дороги.',
      ky: 'Бишкек–Ош трассасындагы эки бийик ашуунун ортосундагы кенен өрөөн. Жайында боз үйлөргө толуп, малчылар жолдун боюнда кымыз сатышат.',
    },
    timeNeeded: { en: 'Stop or 1 night', ru: 'Остановка или 1 ночь', ky: 'Аялдама же 1 түн' },
    activities: [
      {
        icon: 'local_cafe',
        tags: ['Nomadic Culture', 'Local Food'],
        title: { en: 'Roadside kymyz', ru: 'Кымыз у дороги', ky: 'Жол боюндагы кымыз' },
        desc: {
          en: 'Stop at a herder’s yurt for fresh kymyz and bread.',
          ru: 'Заезд в юрту пастуха за свежим кымызом и хлебом.',
          ky: 'Жаңы кымыз жана нан үчүн малчынын боз үйүнө токтоо.',
        },
      },
      {
        icon: 'photo_camera',
        tags: ['Photography', 'Mountains'],
        title: { en: 'Too-Ashuu and Ala-Bel passes', ru: 'Перевалы Тоо-Ашуу и Ала-Бель', ky: 'Төө-Ашуу жана Ала-Бел ашуулары' },
        desc: {
          en: 'Two passes above 3,100 m with wide mountain views.',
          ru: 'Два перевала выше 3100 м с широкими горными видами.',
          ky: '3100 мден бийик эки ашуу, кенен тоо көрүнүштөрү.',
        },
      },
    ],
    stays: {
      budget: { en: 'Roadside yurt camp', ru: 'Юрточный лагерь у трассы', ky: 'Трассанын боюндагы боз үй лагери' },
      comfort: { en: 'Guesthouse in Suusamyr village', ru: 'Гестхаус в селе Суусамыр', ky: 'Суусамыр айылындагы конок үй' },
      luxury: { en: 'Mountain lodge in the valley', ru: 'Горный лодж в долине', ky: 'Өрөөндөгү тоо лоджу' },
      yurt: { en: 'Herders’ yurt camp', ru: 'Юрточный лагерь пастухов', ky: 'Малчылардын боз үй лагери' },
    },
    tips: [
      {
        en: 'The Too-Ashuu tunnel can close in heavy snow — check before travelling in spring and autumn.',
        ru: 'Тоннель Тоо-Ашуу может закрываться в сильный снег — весной и осенью уточняйте перед поездкой.',
        ky: 'Катуу кар жааганда Төө-Ашуу туннели жабылышы мүмкүн — жазында жана күзүндө сапар алдында тактаңыз.',
      },
    ],
    road: {
      en: 'About 160 km / 3 h from Bishkek over the Too-Ashuu pass.',
      ru: 'Около 160 км / 3 ч от Бишкека через перевал Тоо-Ашуу.',
      ky: 'Бишкектен Төө-Ашуу ашуусу аркылуу болжол менен 160 км / 3 саат.',
    },
  },
  {
    id: 'toktogul',
    name: { en: 'Toktogul Reservoir', ru: 'Токтогульское водохранилище', ky: 'Токтогул суу сактагычы' },
    aliases: ['toktogul', 'токтогул'],
    region: 'jalal-abad',
    lat: 41.87,
    lng: 72.94,
    altitude: 900,
    image: img('photo-toktogul-1'),
    gallery: [img('photo-toktogul-2'), img('photo-toktogul-3')],
    icon: 'water',
    tags: ['Lakes', 'Photography', 'Local Food'],
    popularity: 2,
    season: [1, 12],
    maxNights: 1,
    activityCost: 5,
    tagline: {
      en: 'Turquoise reservoir halfway to Osh',
      ru: 'Бирюзовое водохранилище на полпути в Ош',
      ky: 'Ошко жарым жолдогу бирюза суу сактагыч',
    },
    summary: {
      en: 'A huge turquoise reservoir framed by bare mountains — the natural overnight on the two-day drive between Bishkek and Osh. Roadside stalls sell fried fish.',
      ru: 'Огромное бирюзовое водохранилище среди голых гор — естественная ночёвка на двухдневном пути между Бишкеком и Ошем. У дороги продают жареную рыбу.',
      ky: 'Жылаңач тоолор курчаган зор бирюза суу сактагыч — Бишкек менен Оштун ортосундагы эки күндүк жолдо табигый түнөк. Жолдун боюнда куурулган балык сатылат.',
    },
    timeNeeded: { en: 'Overnight stop', ru: 'Остановка на ночь', ky: 'Түнөп өтүү' },
    activities: [
      {
        icon: 'set_meal',
        tags: ['Local Food'],
        title: { en: 'Fried fish by the road', ru: 'Жареная рыба у дороги', ky: 'Жол боюнда куурулган балык' },
        desc: {
          en: 'Freshly fried fish with bread and tea at roadside cafés.',
          ru: 'Свежеподжаренная рыба с хлебом и чаем в придорожных кафе.',
          ky: 'Жол боюндагы кафелерде жаңы куурулган балык, нан жана чай.',
        },
      },
      {
        icon: 'photo_camera',
        tags: ['Photography', 'Lakes'],
        title: { en: 'Viewpoints over the reservoir', ru: 'Смотровые над водохранилищем', ky: 'Суу сактагычтын үстүндөгү көрүү аянтчалары' },
        desc: {
          en: 'Pull-outs along the highway with views of the turquoise water.',
          ru: 'Площадки вдоль трассы с видом на бирюзовую воду.',
          ky: 'Трассаны бойлой бирюза суу көрүнгөн аянтчалар.',
        },
      },
    ],
    stays: {
      budget: { en: 'Guesthouse in Toktogul town', ru: 'Гестхаус в городе Токтогул', ky: 'Токтогул шаарындагы конок үй' },
      comfort: { en: 'Hotel on the reservoir shore', ru: 'Гостиница на берегу водохранилища', ky: 'Суу сактагычтын жээгиндеги мейманкана' },
      luxury: { en: 'Best hotel on the shore', ru: 'Лучшая гостиница на берегу', ky: 'Жээктеги эң мыкты мейманкана' },
    },
    tips: [
      {
        en: 'The Bishkek–Osh road crosses two passes above 3,000 m — start early.',
        ru: 'Дорога Бишкек–Ош идёт через два перевала выше 3000 м — выезжайте рано.',
        ky: 'Бишкек–Ош жолу 3000 мден бийик эки ашуу аркылуу өтөт — эрте чыгыңыз.',
      },
    ],
    road: {
      en: 'About 300 km / 5.5 h from Bishkek via Suusamyr.',
      ru: 'Около 300 км / 5,5 ч от Бишкека через Суусамыр.',
      ky: 'Бишкектен Суусамыр аркылуу болжол менен 300 км / 5,5 саат.',
    },
  },
  {
    id: 'sary-chelek',
    name: { en: 'Sary-Chelek Lake', ru: 'Озеро Сары-Челек', ky: 'Сары-Челек' },
    aliases: ['sary-chelek', 'sary chelek', 'сары-челек', 'arkyt', 'аркыт'],
    region: 'jalal-abad',
    lat: 41.87,
    lng: 71.97,
    altitude: 1880,
    image: img('photo-sary-chelek-1'),
    gallery: [img('photo-sary-chelek-2'), img('photo-sary-chelek-3'), img('photo-sary-chelek-4')],
    icon: 'kayaking',
    tags: ['Lakes', 'Hiking', 'Mountains', 'Photography'],
    popularity: 3,
    needs4x4: true,
    season: [5, 10],
    maxNights: 2,
    activityCost: 10,
    tagline: {
      en: 'Forest lake in a UNESCO biosphere reserve',
      ru: 'Лесное озеро в биосферном заповеднике ЮНЕСКО',
      ky: 'ЮНЕСКОнун биосфералык коругундагы токойлуу көл',
    },
    summary: {
      en: 'A deep blue lake among walnut and spruce forests, protected as a biosphere reserve. Remote and quiet: you stay with families in Arkyt village.',
      ru: 'Глубокое синее озеро среди орехово-еловых лесов, защищённое как биосферный заповедник. Глухо и тихо: ночуют в семьях в селе Аркыт.',
      ky: 'Жаңгак жана карагай токойлорунун арасындагы терең көк көл, биосфералык корук катары корголот. Алыс жана тынч: Аркыт айылындагы үй-бүлөлөрдө түнөшөт.',
    },
    timeNeeded: { en: '1–2 days', ru: '1–2 дня', ky: '1–2 күн' },
    activities: [
      {
        icon: 'hiking',
        tags: ['Hiking', 'Lakes'],
        title: { en: 'Trail along the lake', ru: 'Тропа вдоль озера', ky: 'Көлдү бойлогон жол' },
        desc: {
          en: 'Walk the shore and up to viewpoints above the water.',
          ru: 'Прогулка по берегу и подъём на смотровые над водой.',
          ky: 'Жээк менен сейилдеп, суунун үстүндөгү көрүү аянтчаларына чыгуу.',
        },
      },
      {
        icon: 'forest',
        tags: ['Mountains', 'Photography'],
        title: { en: 'Smaller lakes of the reserve', ru: 'Малые озёра заповедника', ky: 'Коруктун кичи көлдөрү' },
        desc: {
          en: 'A chain of six smaller lakes hidden in the forest — a day hike with a ranger.',
          ru: 'Цепочка из шести малых озёр в лесу — однодневный поход с егерем.',
          ky: 'Токойдо жашынган алты кичи көлдүн тизмеги — токойчу менен бир күндүк жүрүш.',
        },
      },
    ],
    stays: {
      budget: { en: 'Homestay in Arkyt village', ru: 'Гостевой дом в селе Аркыт', ky: 'Аркыт айылындагы конок үй' },
      comfort: { en: 'Guesthouse in Arkyt with meals', ru: 'Гестхаус в Аркыте с питанием', ky: 'Аркыттагы тамак-ашы менен конок үй' },
      luxury: { en: 'Best guesthouse in Arkyt (basic)', ru: 'Лучший гестхаус Аркыта (скромный)', ky: 'Аркыттагы эң мыкты конок үй (жөнөкөй)' },
    },
    tips: [
      {
        en: 'Reserve entry is paid; swimming and fires are restricted.',
        ru: 'Вход в заповедник платный; купание и костры ограничены.',
        ky: 'Корукка кирүү акылуу; сууга түшүү жана от жагуу чектелген.',
      },
    ],
    road: {
      en: 'About 110 km / 3 h of mountain road from Tash-Kumyr; the last part is rough.',
      ru: 'Около 110 км / 3 ч горной дороги от Таш-Кумыра; последний участок разбит.',
      ky: 'Таш-Көмүрдөн болжол менен 110 км / 3 саат тоо жолу; акыркы бөлүгү бузук.',
    },
  },
  {
    id: 'arslanbob',
    name: { en: 'Arslanbob', ru: 'Арсланбоб', ky: 'Арстанбап' },
    aliases: ['arslanbob', 'арсланбоб', 'арстанбап', 'walnut forest'],
    region: 'jalal-abad',
    lat: 41.3333,
    lng: 72.9333,
    altitude: 1600,
    image: img('arslanbobCover'),
    gallery: [img('arslanbobValley'), img('arslanbobWaterfall'), img('arslanbobPanorama')],
    icon: 'park',
    tags: ['Hiking', 'Nomadic Culture', 'Photography', 'Local Food'],
    popularity: 4,
    season: [4, 10],
    maxNights: 2,
    activityCost: 8,
    tagline: {
      en: 'The world’s largest wild walnut forest',
      ru: 'Крупнейший в мире дикий ореховый лес',
      ky: 'Дүйнөдөгү эң чоң жапайы жаңгак токою',
    },
    summary: {
      en: 'An Uzbek-speaking mountain village surrounded by ancient walnut groves, with two waterfalls and a well-organised community-tourism office for homestays and guides.',
      ru: 'Горное узбекское село среди древних ореховых рощ, с двумя водопадами и хорошо организованным офисом сельского туризма — гостевые дома и проводники.',
      ky: 'Байыркы жаңгак токойлору курчаган, эки шаркыратмасы бар өзбек тилдүү тоо айылы; конок үйлөр жана жол көрсөткүчтөр үчүн жакшы уюштурулган айылдык туризм кеңсеси бар.',
    },
    timeNeeded: { en: '1–2 days', ru: '1–2 дня', ky: '1–2 күн' },
    activities: [
      {
        icon: 'water_drop',
        tags: ['Hiking', 'Photography'],
        title: { en: 'Big waterfall hike', ru: 'Поход к большому водопаду', ky: 'Чоң шаркыратмага жүрүш' },
        desc: {
          en: 'About 2 hours up to an 80 m waterfall falling from the cliffs.',
          ru: 'Около 2 часов подъёма к 80-метровому водопаду, падающему со скал.',
          ky: 'Аскалардан кулаган 80 метрлик шаркыратмага болжол менен 2 саат өйдө.',
        },
      },
      {
        icon: 'park',
        tags: ['Hiking', 'Photography'],
        title: { en: 'Walk through the walnut forest', ru: 'Прогулка по ореховому лесу', ky: 'Жаңгак токою аралап сейил' },
        desc: {
          en: 'Shady trails among centuries-old trees; harvest season is September.',
          ru: 'Тенистые тропы среди вековых деревьев; сезон сбора орехов — сентябрь.',
          ky: 'Кылымдык дарактардын арасындагы көлөкөлүү жолдор; жаңгак терүү мезгили — сентябрь.',
        },
      },
      {
        icon: 'restaurant',
        tags: ['Local Food', 'Nomadic Culture'],
        title: { en: 'Plov with a host family', ru: 'Плов в семье', ky: 'Үй-бүлөдө палоо' },
        desc: {
          en: 'Southern cuisine at a homestay: plov, fresh walnuts and honey.',
          ru: 'Южная кухня в гостевом доме: плов, свежие орехи и мёд.',
          ky: 'Конок үйдө түштүк ашканасы: палоо, жаңы жаңгак жана бал.',
        },
      },
    ],
    stays: {
      budget: { en: 'Community-tourism homestay', ru: 'Гостевой дом сельского туризма', ky: 'Айылдык туризмдин конок үйү' },
      comfort: { en: 'Guesthouse with garden and meals', ru: 'Гестхаус с садом и питанием', ky: 'Бакчасы жана тамак-ашы бар конок үй' },
      luxury: { en: 'Best guesthouse in the village', ru: 'Лучший гестхаус села', ky: 'Айылдагы эң мыкты конок үй' },
    },
    tips: [
      {
        en: 'This is a conservative village — dress modestly.',
        ru: 'Село консервативное — одевайтесь скромно.',
        ky: 'Айыл консервативдүү — жөнөкөй кийиниңиз.',
      },
    ],
    road: {
      en: 'About 60 km / 1.2 h from Bazar-Korgon, 3 h from Osh.',
      ru: 'Около 60 км / 1,2 ч от Базар-Коргона, 3 ч от Оша.',
      ky: 'Базар-Коргондон болжол менен 60 км / 1,2 саат, Оштон 3 саат.',
    },
  },
  {
    id: 'osh',
    name: { en: 'Osh', ru: 'Ош', ky: 'Ош' },
    aliases: ['osh', 'ош', 'sulaiman', 'sulayman', 'сулайман'],
    region: 'osh',
    lat: 40.5283,
    lng: 72.7985,
    altitude: 1000,
    image: img('oshCover'),
    gallery: [img('oshCover')],
    icon: 'temple_buddhist',
    tags: ['Silk Road History', 'Local Food', 'Photography'],
    popularity: 5,
    season: [1, 12],
    maxNights: 2,
    activityCost: 6,
    hub: true,
    tagline: {
      en: 'Ancient Silk Road city with a sacred mountain',
      ru: 'Древний город Шёлкового пути со священной горой',
      ky: 'Ыйык тоосу бар Жибек жолунун байыркы шаары',
    },
    summary: {
      en: 'One of the oldest cities in Central Asia. Sulaiman-Too, a UNESCO World Heritage sacred mountain, rises in the centre above the bustling Jayma bazaar.',
      ru: 'Один из старейших городов Центральной Азии. В центре над шумным базаром Жайма возвышается Сулайман-Тоо — священная гора из списка Всемирного наследия ЮНЕСКО.',
      ky: 'Борбордук Азиядагы эң байыркы шаарлардын бири. Борборунда ызы-чуулуу Жайма базарынын үстүндө ЮНЕСКОнун Дүйнөлүк мурастар тизмесиндеги ыйык Сулайман-Тоо турат.',
    },
    timeNeeded: { en: '1–2 days', ru: '1–2 дня', ky: '1–2 күн' },
    activities: [
      {
        icon: 'temple_buddhist',
        tags: ['Silk Road History', 'Photography'],
        title: { en: 'Climb Sulaiman-Too', ru: 'Подъём на Сулайман-Тоо', ky: 'Сулайман-Тоого чыгуу' },
        desc: {
          en: 'Paths to Babur’s house, sacred rocks and a cave museum with city views.',
          ru: 'Тропы к домику Бабура, священным камням и музею в пещере, с видом на город.',
          ky: 'Бабурдун үйүнө, ыйык таштарга жана үңкүр музейине алып баруучу жолдор, шаар көрүнөт.',
        },
      },
      {
        icon: 'storefront',
        tags: ['Local Food', 'Photography'],
        title: { en: 'Jayma bazaar', ru: 'Базар Жайма', ky: 'Жайма базары' },
        desc: {
          en: 'A bazaar that has traded for centuries: spices, knives, hats and fresh bread.',
          ru: 'Базар, торгующий веками: специи, ножи, калпаки и свежий хлеб.',
          ky: 'Кылымдар бою соода кылып келген базар: татымалдар, бычактар, калпактар жана жаңы нан.',
        },
      },
      {
        icon: 'rice_bowl',
        tags: ['Local Food'],
        title: { en: 'Osh plov', ru: 'Ошский плов', ky: 'Ош палоосу' },
        desc: {
          en: 'The south’s signature dish, cooked in huge kazans at lunchtime.',
          ru: 'Главное блюдо юга, которое готовят в огромных казанах к обеду.',
          ky: 'Түштүктүн негизги тамагы, түшкө чоң казандарда бышырылат.',
        },
      },
      {
        icon: 'mosque',
        tags: ['Silk Road History'],
        title: { en: 'Day trip to the Uzgen minaret', ru: 'Поездка к минарету Узгена', ky: 'Өзгөн мунарасына сапар' },
        desc: {
          en: '50 km east: an 11th–12th-century minaret and Karakhanid mausoleums.',
          ru: 'В 50 км к востоку: минарет XI–XII веков и мавзолеи Караханидов.',
          ky: 'Чыгышты карай 50 км: XI–XII кылымдардагы мунара жана Карахандардын күмбөздөрү.',
        },
      },
    ],
    stays: {
      budget: { en: 'Hostel near the bazaar', ru: 'Хостел у базара', ky: 'Базардын жанындагы хостел' },
      comfort: { en: 'Central hotel with mountain views', ru: 'Отель в центре с видом на гору', ky: 'Тоо көрүнгөн борбордогу мейманкана' },
      luxury: { en: 'Best hotel in Osh', ru: 'Лучший отель Оша', ky: 'Оштогу эң мыкты мейманкана' },
    },
    tips: [
      {
        en: 'Summers are hot — climb Sulaiman-Too early in the morning.',
        ru: 'Летом жарко — поднимайтесь на Сулайман-Тоо рано утром.',
        ky: 'Жайында ысык — Сулайман-Тоого эртең менен эрте чыгыңыз.',
      },
      {
        en: 'Flights from Bishkek take about 1 hour and save two days of driving.',
        ru: 'Перелёт из Бишкека занимает около часа и экономит два дня пути.',
        ky: 'Бишкектен учуу болжол менен бир саат алат жана эки күндүк жолду үнөмдөйт.',
      },
    ],
    road: {
      en: 'About 600 km / 10–11 h from Bishkek by road (usually split over two days) or a 1-hour flight.',
      ru: 'Около 600 км / 10–11 ч от Бишкека по дороге (обычно в два дня) или час на самолёте.',
      ky: 'Бишкектен жол менен болжол менен 600 км / 10–11 саат (адатта эки күндө) же учак менен бир саат.',
    },
  },
];

export const PLACE_BY_ID: Record<string, Place> = Object.fromEntries(PLACES.map((p) => [p.id, p]));

/** Finds a place by free-text name (used for AI-generated itineraries). */
export function findPlaceByName(name: string): Place | undefined {
  const lower = (name || '').toLowerCase();
  if (!lower) return undefined;
  let best: { place: Place; len: number } | undefined;
  for (const place of PLACES) {
    const keys = [...place.aliases, place.name.en.toLowerCase(), place.name.ru.toLowerCase(), place.name.ky.toLowerCase()];
    for (const key of keys) {
      if (key && lower.includes(key) && (!best || key.length > best.len)) best = { place, len: key.length };
    }
  }
  return best?.place;
}

/** Authors and licenses of photos taken from Wikimedia Commons (shown on the photo). */
const commons = (file: string, author: string, license: string) => ({
  author,
  license,
  url: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, '_'))}`,
});
export const PHOTO_CREDITS: Record<string, { author: string; license: string; url: string }> = {
  [img('tashRabatCover')]: commons('Tash Rabat.JPG', 'WikiTofu', 'CC BY-SA 3.0 DE'),
  [img('tashRabatGate')]: commons('Tash Rabat September 2012.jpg', 'Martin Jung', 'CC BY-SA 3.0'),
  [img('tashRabatYurts')]: commons('Tash-Rabat Yurt Camp - panoramio.jpg', 'Raki_Man', 'CC BY 3.0'),
  [img('tashRabatValley')]: commons('Landscape near Tash Rabat Kyrgyzstan.jpg', 'Laurent de Walick', 'CC BY 2.0'),
  [img('arslanbobCover')]: commons('Walnut forest Arslanbob.jpg', 'Ekrem Canli', 'CC BY-SA 3.0'),
  [img('arslanbobValley')]: commons('Arslanbob way to large waterfall.jpg', 'Kondephy', 'CC BY-SA 4.0'),
  [img('arslanbobWaterfall')]: commons('Arslanbob-the big waterfall.jpg', 'Betta27', 'CC BY 4.0'),
  [img('arslanbobPanorama')]: commons('Panorama in Arslanbob.jpg', 'surrealpenguin', 'CC BY-SA 2.0'),
  [img('photo-altyn-arashan-1')]: commons("Yurts in Altyn Arashan, Kyrgyzstan.jpg", "Adam Harangozó", "CC BY-SA 4.0"),
  [img('photo-altyn-arashan-2')]: commons("Altyn Arashan.jpg", "Aidar Em", "CC BY-SA 4.0"),
  [img('photo-altyn-arashan-3')]: commons("Arashan River in Altyn Arashan, Kyrgyzstan.jpg", "Adam Harangozó", "CC BY-SA 4.0"),
  [img('photo-altyn-arashan-4')]: commons("Horses at Altyn Arashan.jpg", "Adam Harangozó", "CC BY-SA 4.0"),
  [img('photo-burana-1')]: commons("Burana Tower 02.jpg", "Adam Harangozó", "CC BY-SA 4.0"),
  [img('photo-burana-2')]: commons("Burana 01.jpg", "Bala Biott", "CC BY-SA 3.0"),
  [img('photo-burana-3')]: commons("2015-09-06-112522 - Balasagun - Burana-Turm.JPG", "Zossolino", "CC BY-SA 4.0"),
  [img('photo-chong-kemin-1')]: commons("Chon-Kemin.JPG", "Lupus-sapiens", "CC BY-SA 3.0"),
  [img('photo-chong-kemin-2')]: commons("Кеминский район, ущелье Чон-Кемин.jpg", "Nikolai Bulykin", "CC BY-SA 4.0"),
  [img('photo-naryn-1')]: commons("Naryn overlook.jpg", "Pmelton87", "CC BY-SA 4.0"),
  [img('photo-sary-chelek-1')]: commons("Sari-Chelek qo'riqxonasi (12).jpg", "Mixathefast24", "CC BY-SA 4.0"),
  [img('photo-sary-chelek-2')]: commons("Sari-Chelek qo'riqxonasi (11).jpg", "Mixathefast24", "CC BY-SA 4.0"),
  [img('photo-sary-chelek-3')]: commons("Sari-Chelek qo'riqxonasi (2).jpg", "Mixathefast24", "CC BY-SA 4.0"),
  [img('photo-sary-chelek-4')]: commons("Path near Sary Chelek.jpg", "Kondephy", "CC BY-SA 4.0"),
  [img('photo-skazka-1')]: commons("Skazka Canyon, Kyrgyzstan (44573302122).jpg", "Ninara from Helsinki, Finland", "CC BY 2.0"),
  [img('photo-skazka-2')]: commons("Canyon de Skazka.jpg", "Humbie78", "CC0"),
  [img('photo-skazka-3')]: commons("Skazka Canyon, Kyrgyzstan (43713805835).jpg", "Ninara from Helsinki, Finland", "CC BY 2.0"),
  [img('photo-suusamyr-1')]: commons("Suusamyr Valley (3968060227).jpg", "Peretz Partensky from San Francisco, USA", "CC BY-SA 2.0"),
  [img('photo-suusamyr-2')]: commons("Suusamyr Valley (3968831398).jpg", "Peretz Partensky from San Francisco, USA", "CC BY-SA 2.0"),
  [img('photo-toktogul-1')]: commons("Toktogul Reservoir in Kyrgyzstan 01.jpg", "Ninaras", "CC BY 4.0"),
  [img('photo-toktogul-2')]: commons("Toktogul reservoir (August 2022).jpg", "Arthur Dolchenko", "CC BY-SA 4.0"),
  [img('photo-toktogul-3')]: commons("Kirghizistan 2018 - Lac de Toktogul.jpg", "JohnNewton8", "CC BY-SA 4.0"),
};

/** Illustrated cover gradients for places without a photo. */
export const REGION_GRADIENT: Record<RegionKey, string> = {
  chuy: 'linear-gradient(135deg,#0e3b43 0%,#1f6f6b 55%,#9fd3c7 100%)',
  'issyk-kul': 'linear-gradient(135deg,#0b2a4a 0%,#13608f 55%,#7cc8e8 100%)',
  naryn: 'linear-gradient(135deg,#2a2342 0%,#5b4a86 55%,#c8b6e2 100%)',
  'jalal-abad': 'linear-gradient(135deg,#1d3a1f 0%,#3f7a3a 55%,#bfe0a8 100%)',
  osh: 'linear-gradient(135deg,#4a2412 0%,#9a5426 55%,#f0c48e 100%)',
};
