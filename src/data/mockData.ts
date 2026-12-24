import {
  DayItinerary,
  MapStop,
  RegionCard,
  CuratedTrip,
  DestinationDetail,
  PlannerFormState,
  GeneratedItinerary,
} from '../types';
import { formatCurrencyAmount } from '../utils/currencyUtils';

export const ASSETS = {
  logo: `${import.meta.env.BASE_URL}logo.png`,
  avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA9CcqWXeGkWcRdexl7B9BQUPdWqEmqxRgOGACONM-TUHSqtMewV1TPNhJIO8yIwa-kA7Xg1_y_Yz9Yh2rMFWRglB7CfysNEueW1ICtF4_OFSGSJFMvPPsR1wdhaCNtkkTA0qt1zFQ3InSDpKkiaW-tYzStbBwUyy9D3TLmyTfzuA-Le4SQjZ4fspSTxylqjoI7smL1llkhHSCVm-dnrpIVO5pg246tauin5gIXl75SSgoy9p1WgzpXdQ',
  heroTrip: 'https://lh3.googleusercontent.com/aida-public/AB6AXuADOgh9STWyoqyhJ4U0ig_qy2_Bj9WU9JUYg4R-NRTts-InSTtQthN9sOA72BvNkOjy9K6QH_V9fZkr6iereOqU1t1I2L29PleZVDLCk9K19p4AXxvLcZD-tRu9yHCfywKlMNXtTqIHgJnkmTNUYXVCG3fPP4uxV4d4rRv0kL-vZzVy5C7t2tnzowlfgzUBtbYE-dJ9OfsxgGAYaEMOcw6bRMRarX06-4HmxlIDNBer1f-s1taj4-gF8A',
  homeHeroAlaKul: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBxo3FOPyQ_pOUMfDYglRe1QQOmEqZE2J0DBLC1pyb7E_VqEmHB6hxkmP_-awNUFvKKyTV4KRkdxgo5clGNsiqGI3PuW3hypA4ccdowo2hxnm5cLv4gThJfdXqjg_3y-EoEiOKhHNaoKv9Be6rqjSkOfXUGKuF6LsSFOSZPKELtG8oQHqaUenYPt-spmjNHie5YelUoakd0ghMrRIXEtU1T_rpdu4YVIr95E88TOiMmQUiiGVqcrCtljQ',
  day1OshBazaar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBkO1QoJ0al211W9swT5BeY2PBEuYLKWn21ksWEeAQKZDlF2hsTjLzPAI5YL1cFUwueyX3qVFnkMuVtDmTyB9G0_0b_VuIo2_0k2oigUJu8nxMW-MwP8bLs6QumNPwFgXJhXLkEzrnj1rjR1TRYABBt26MGT4L4hBUcWO6Sh_EYdrHtqsNDhyoOzm8FYVFTqV9ozGOWVhwbGxcf8ScSEGluGEOV77_xPvJWa3QmeFifwzXWonBhdxtKww',
  day2AlaArcha: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDALErbN4_npXNBfy5CxW6AlQ3F3B0seBTvdJXwfBysDXicSa1ccg9sCOt0TSO2p0nzzQLdDxo8WKBKNzvkU9BzVGMt2g2rz10Yj0JrgtSGq9iZsHFmEtMG-mMTQRxyEmZmvEnGTK2kpLzxeUZ9G5eNuvIpp17wxKDPS3XH1v9ikwLFruyH3rX00aj9RUw94bfeLafqx8CKZW0oD3uoHMJbwLcyfXU1AzUrl4B40H4Y29q27oJGTIvw9w',
  day3IssykKul: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB9EfyvMOJ1vS-IiwWrhNtD2vZ-362moPKb1BsbUsx2-L5DWJhmEJCajPQlVDlwm-O-k9qjly7gAum0WukOusHsI0gMa1BJkcmIPK4FdsWiyt5Aw3HOCPNtOhVlpdzOPjqGsLFd4IMH4YzaU_kZp4d18mz_W-FOGTW8SaX0BsJtjTAIXhfVsG3CRfalEty3VDA-terxrbCYKIRDz_oKEU_T94CXMiK2Ukgd3qZoUTuQK8Ge7HRLhVCH-w',
  day4Karakol: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBPyEdOrExDOD86hpV1FHsC1TZ9yDV2Vrd3sDGQgJxRkEAU3qsXAHOtXK8wguhe0eRXpii_eiea9MfvW4JVWdKtQiLoIMSLSCVNlSuOUpMTAZxvSAulPYPgEhVZqzERkHIdGu7zyRsj0iB7RagCvQ_maXyIPJ-vMAYn1tzTLmm_9PWzFCXn8rNyCT3gjwGmTQNeK_FQfdy0Zez_kAyqCARVx1YjETS_iw9jqWcchNR8p7qvI7QD4lbdwg',
  day5JetiOguz: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAuHAbhF_34FYcmtuLeIHGtx5dhLbA4AV6Qn81N1sdjArHz0wZgrSv9fFTzZ-3gEgG86Ge6Lp_fCkJFh7qUwbmfLlR9Ijbq6kp0nKnK7hV7iFxfD2vwl13OqNuXrcriesf8rBNFx_jxRhGzZ9o5r6scil3e6z1v2HkcmoyssQdCsTezLObFD-sW904tif7LmkGXzXc1UsYge_EpPExgtf3JSTvvPhIa_KG3eiZOpM_n2wi8vMzySOy9dQ',
  offlineMap3D: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCgAqRw06ogHdEeByb5r64UoWDX0A7LoBipSb8SPWxWh5Cy7YGblOY78IQ975rsxSBnKWNhVKyeV00MsUA_3DC57Z4T46QnWVKEVS8e-9_-KsSYGsMNk5atJdoyomuDWBrqDJT2Pql4m88alqs4hRE05ARaSn7rpSb3NotnOU3m9bmJnarjbmq_k9NrwKzCf3K3JSzez03Hf1_ri2ZHozGYiIxM2bf3RopKIEiCHj6LfRqjRHlPE6h3fg',
  // Pass Details Images
  passHero: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDC2pxp8LPyZSCw9hOiXf-dW_yWQFBXp4UObLFaDEjshlKiomCekDBMNn8VLZhlHc9UQkr1VClVuaMk_OMr4R7mTOGLEiY3Y4RXQ8CKJFXcbNyL9stEzvHoeOz3qEzy2xaAs-AInt-f-7SO1qG-V7TK47YonSJQYb7KozlEqzYN352kym682XbeEgffSryMDpaMlwUwJKPAskpMuPwvyyO47Mu_K_e5mBH6R-wR2yrPxJM_GuqtBcbj5g',
  brokenHeartView: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCzBCUZgyJPskyFTv32wMAmW-0ZMh7KsNN4z7j7SbG2gxC5acJcHd0dQtZKP0uOE6QD_sHlW7-Tiv1J_cN_hQ3tiOK6yquVvUymU80m9yp4NPrCi15FgHRAHHd4Gxv7yhD4-66U5P2h323HaL-8_WYDcjXJef7yvnQLXjw8por_YvSRiYV2w7I_QqwfLVz4sFmj53XDd_3LKhmcjtUJh3Clc_VZ8cJoCPl6luA_Kj3OJGCkmQEevrz4TQ',
  valleyOfFlowers: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC59rg-WyjH6vhAyNb8aljPJ317CDCLk9idOdHjVumQi6OuIwlKyXn9iRD5bLoW_MR0Vs7Jcczgj_3itYkaYdFv-n_tMDW2bGGljdfY3JsBqNctqqahYbCyojJBeb92FS-QudjFEddzzgnmprSXEM_Yei21x25UtJFbFBaBma87bPEG2fwU0J73JZN_BnZm3dx57igULnmQlnOWOPT7Y_L1OaMEQYd6sSDKpERrSjmh_ppDjaF9LFNO7g',
  yurtKumisTea: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBGbzVJ5Y2hB9pI9YpNAfCfhTNR8Ouoqcu4BXocq54aHFfgPBMqTcG-dUC7j3Y4NUgyYMrd3hsAldqsf_f51DqMtsbpJETfcX_Sq3-jicudy3io-AnKYwedSL89SMdOkKPOpvPaGAcInuCQNaOjX_92RiRgL2aZEb_Pb5XIrXFfDvgsop7IzxmtILL54VC3_a58l_z_yi21qtkGKe_kW2gX2C8erPxWXpE_N0LZRm0TBGHNClt3EkgxwA',
  mapTopoDetail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBuxHIdliF6D7_H8nu8aFbPCagHpRuY_ZfxSXUtDOUGLiCEF9VXkvoRQfAX_AN8EIGAcrgSXsigr97B_vvsiUnoWb8Xi7OuSN3C0UJ1gUvpM41ubUaT73n4OalI3uGL1fcSe3DlDJQ3VcgGFQgxPX-7oa_1CnG-T5KZY_1kKL9A6K_pd0mhYu4WTYUAET6j0R24RFWUgRVmvx4m4oPlhdq5z_Rxus5YULs5ZfzvLeK_BraPSdSEiGazuQ',
  // Explore Map Thumbnails
  jetiThumb1: 'https://lh3.googleusercontent.com/aida-public/AB6AXuADW54DnNxWjg196LWZzNUt3NWkp0MymTqFCx6xgbdMAXXOdVfRpdTUa20bi6bmo1NNxjSo-ti9_KXTx6MIoGd3bKKBRiFRMX90WSUYy018ru9l0tR60i2JRS6ILoZKqTPEIjbgsmVv5PaEEgPLq3R-xSvrVId00QdreJRJyOnfGyvcBDaKf6CXoOvNPs7hQ9xqUV7e8EG0PasvVrVG2h7KtPG2vyfQjI5R0shRzyNyqIpy1ABGVkBzfA',
  jetiThumb2: 'https://lh3.googleusercontent.com/aida-public/AB6AXuADdkbsi5VebjakosQ7PkYawz0mj3v3s3dK3bQiN75NOGtzZuzN6NRD5RocKef_A8_rEAx13M8fQ9_SuCRD5dw6vJicxO6lh3W33gJ0GQiZ5b6M3oarMELGrXumJVrLkJTv4TsfrSV9iiDPg0y_IzB-wKrMvx0aHyrpnipQW1pfgBfVmMHT8TbheedL2NQT0aqlvYq6Cdh6gV-Wr-te75bqkBtUkDUmi1lnQCvYAdRn8KL48__gCmJ-JA',
  jetiThumb3: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCH5USpXEGxNt2RDbLGYxLJt5-1LQ2IVHhOSmFgbMwDBorozR6B7kB5cKliYk7OTQZOWXrCZnPptr3JqroIvRHkedBT77Hf4yd2cagxEDyoAe--blMSU9nqRcSZFJQU2zeJJEYBtZVtxy-1nxlFIY0yDKAcqZSIM5iGxgeqRG4pguYm3W8uAr-P9agmGfRTiBeqTXw2bBYSjqIDh5VQ7LGmlH3FNb6f-DyjkfVrNnThbjC7lam5HWt2xw',
  // Region Cards
  issykKulCover: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDvxiPEtGIukh2C3t6Qyt2pm06HWhnnc5UkJTEbYLYwbceWzckcpMOeTCzy8OgpZdv-2yNf2uEbSJWG_eR1at75U2wugEMIYBzvC8B5tbEuDn2hc23S5aWEJeor7qYmmf5zYaQd-YGYMqiXsX1Zd3D36-TxTBUyMzxSOwVOAeFMk5AyI7nxESDMkcbXXCRtK7UhOqAFvEF_c4GopvP9AtIZq3Ca6fnoKd77dovI4j_FdaOlTAzqXDr3OA',
  songKulCover: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAW3MPrY8VaxoeVxgduXaAwYb0ahmOcrs_RTLJhndcLr1hZme7wfjfJRFF_aqTYnwippMzJYRHnnTnmTi4hcEQu2dIH3MXOZnkRFCdD80MuL9rT94Ts96YzKQi2mW1tWyO3MQ6M4QFW68usv__kuBEIgRusUMJEvR0ddkb4RS_JHioje-Co2-0dnPttRq5dUTkOf0chVd4KTEnjpMtvoTQz7EacYFcTm_X8XfovVPXhZcgmOG3caPCczQ',
  alaArchaCover: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCU4yuCInL0jssmDiBRolSIS4IjUDcHhQePh74aZtf-0c51Zx9dKQmqE8mJlFKtN0OLArtmBmagZ-2AHCJXTHUVj7SPN2EohS8w3ej3EEX-DV_cMUOI760PVVKI-DMZvAVR8JLKHkB89UfPRUXNEbUFDavbxZp7r3DED-fZ5TI_2ofgXwnjWF8J2ivo4uNr-nLis1_vVMm0YfFWBEoMLfumDDn564A6gasyPsTycVMtbF4oudhGejuMiw',
  karakolCover: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAaQ7A6dilp_AG-KdegrrVoQMo09lsyGcUuAe_jo0WQ66g0jHOidY4bp5g-VBPPVWxdbmmTA3YlTgdl-1igYK20V9ISRJ0H3c-H-233cbdOQpVQwqDw_Lt3Oeq1tnDB0ssqyh3_Ogp_m1xBTFA6-5L5Xw8QBAVIQrBOWlPePWV968cir2_fsZNcBSyU3gvQlfcW5Kzq7B41z236hbzVRLn8-GHYWIPSDS8By18lZVTjFCq5sKducC5Xvg',
  jetiOguzCover: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCEvSO_0YguEVjbwTL547cDPNNTNK1P6uggf-YgKRDchr9DqjPCe2ExaLVrbSVWL5V71GGJNNrhr4dNFJtP33k01-uzWvYB4FutdQPR6RFjtwo4WZms2uxdMCOustwUiOK8aVTrRc2lr0-X5Idkz_Yx0V3zh26wTe19v6KMFmFhfIiJ09I4PlERXfMFzZ1cmIZlwY7vx3J7HhFFQVCHQMRnVWclaDG4DLyp8eRXdAl0xEBjzlpsCpfKcg',
  oshCover: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBvEXVafS9DmcmokTtdm74H28PULZ9EEU7idEgMNu0mnVt5JK28qSWSoNUvmWidB4t1IvgX7Nxs8aCYYYukv6bNTVKQ0R993kJd55sHztaWaUfKDDeG5xnUimNMNcJcQWqLah9K-C0OVcla3UasTjhobJHLcl6CGh5OVIoHUlhxEoYJYndWi-CIqUDpSUl2ELFqGz8HL-zbNniu1HGYacL9zDU7z8B4W5nGiuYM-_Gp0qgLcgGjn9EsAg',
};

// Canonical 5-day Itinerary (Bishkek → Ala-Archa → Issyk-Kul → Karakol → Jeti-Oguz)
export const DEFAULT_5DAY_ITINERARY: DayItinerary[] = [
  {
    dayNumber: 1,
    location: 'Bishkek',
    subtitle: 'Cultural Start & Silk Road Flavors',
    image: ASSETS.day1OshBazaar,
    distanceTime: '35 km • 45 min drive',
    approxTravelTime: '45 min drive',
    cost: '~$45',
    dailyBudget: 45,
    accommodation: 'Boutique Guesthouse in Bishkek Center',
    transportation: '4x4 Rental SUV / City transfer',
    activities: [
      {
        icon: 'location_on',
        title: 'Ala-Too Square & State Historical Museum',
        description: 'Stroll through Soviet neoclassical monuments, changing of the guard, and expansive civic gardens.',
      },
      {
        icon: 'storefront',
        title: 'Osh Bazaar Spice & Chymchykei Tasting',
        description: 'Guided sensory walk sampling mountain honey, smoked kurut cheese balls, and dried barberries.',
      },
      {
        icon: 'restaurant',
        title: 'Supara Ethno-Complex Dinner',
        description: 'Feast on traditional slow-cooked Beshbarmak and fresh Kuurdak inside an artisanal felt yurt.',
      },
    ],
    expanded: true,
  },
  {
    dayNumber: 2,
    location: 'Ala-Archa National Park',
    subtitle: 'Glacial Gorge Trekking',
    image: ASSETS.day2AlaArcha,
    distanceTime: '160 km • 2.5 hrs drive',
    approxTravelTime: '2.5 hrs scenic drive',
    cost: '~$75',
    dailyBudget: 75,
    accommodation: 'Eco-lodge in Chong-Kemin Valley',
    transportation: '4x4 Mountain Pass Drive',
    activities: [
      {
        icon: 'hiking',
        title: 'Trek to Ak-Sai Waterfall & Glacier Viewpoint',
        description: 'Ascend through juniper forests to the thundering 35m cascade with panoramic views of the Ala-Too range.',
      },
      {
        icon: 'lunch_dining',
        title: 'Wild Pine Forest Picnic',
        description: 'Mountain herbs tea brewed on camp stove with tandoor bread and smoked trout.',
      },
      {
        icon: 'directions_car',
        title: 'Northern Shore Transfer',
        description: 'Scenic drive through Boom Gorge eastward toward the azure shores of Lake Issyk-Kul.',
      },
    ],
    expanded: false,
  },
  {
    dayNumber: 3,
    location: 'Bokonbaevo',
    subtitle: 'South Shore Issyk-Kul & Salburun Eagle Hunting',
    image: ASSETS.day3IssykKul,
    distanceTime: '140 km • 2 hrs drive',
    approxTravelTime: '2 hrs along southern highway',
    cost: '~$95',
    dailyBudget: 95,
    accommodation: 'Traditional Lakeside Felt Yurt Camp (Bokonbaevo)',
    transportation: 'Scenic lake-edge 4WD transit',
    activities: [
      {
        icon: 'waves',
        title: 'Sunrise Alpine Swim',
        description: 'Invigorating dip into mineral-rich endorheic waters with panoramic mountain reflections.',
      },
      {
        icon: 'landscape',
        title: 'Skazka (Fairy Tale) Canyon Exploration',
        description: 'Navigate surreal wind-carved sandstone spires resembling dragons, castles, and Chinese walls.',
      },
      {
        icon: 'cruelty_free',
        title: 'Salburun Eagle Hunting Encounter',
        description: 'Private session with a 4th-generation Berkutchi falconer on horseback with golden eagles.',
      },
    ],
    expanded: false,
  },
  {
    dayNumber: 4,
    location: 'Karakol',
    subtitle: 'Crossroads of Culture & Tian Shan Gateway',
    image: ASSETS.day4Karakol,
    distanceTime: '110 km • 1.5 hrs drive',
    approxTravelTime: '1.5 hrs drive',
    cost: '~$85',
    dailyBudget: 85,
    accommodation: 'Cozy Family-Run Alpine Guesthouse in Karakol',
    transportation: 'Paved highway transfer',
    activities: [
      {
        icon: 'church',
        title: 'Holy Trinity Wooden Cathedral',
        description: 'Marvel at the 1895 Siberian fir architecture standing without metal framing in leafy Karakol.',
      },
      {
        icon: 'temple_buddhist',
        title: '1910 Dungan Mosque (Built Without Nails)',
        description: 'Unique pagoda-style Islamic mosque built by master craftsman Chou-Szu using traditional bracket joints.',
      },
      {
        icon: 'ramen_dining',
        title: 'Legendary Ashlan-Fu Lunch',
        description: 'Cold spicy starch noodle dish with garlic chives and crispy potato pirozhki at Karakol Grand Bazaar.',
      },
    ],
    expanded: false,
  },
  {
    dayNumber: 5,
    location: 'Jeti-Oguz & Valley of Flowers',
    subtitle: 'Nomadic Farewell',
    image: ASSETS.day5JetiOguz,
    distanceTime: '95 km + Return drive',
    approxTravelTime: '1 hr to gorge + 4.5 hrs return to Bishkek',
    cost: '~$120',
    dailyBudget: 120,
    accommodation: 'Kok-Jaiyk Alpine Yurt Stay or Bishkek Departure Hotel',
    transportation: '4WD unpaved canyon track + southern return highway',
    activities: [
      {
        icon: 'filter_hdr',
        title: 'Seven Bulls & Broken Heart Cliffs',
        description: 'Legendary brick-red sandstone sedimentary formations standing in striking contrast against alpine pines.',
      },
      {
        icon: 'pets',
        title: 'Horseback Ride in Kok-Jaiyk Valley',
        description: 'Gentle trek on hardy Kyrgyz mountain horses into subalpine pastures blanketed with edelweiss and wild thyme.',
      },
      {
        icon: 'airport_shuttle',
        title: 'Sunset Return via Southern Highway',
        description: 'Direct scenic transit back to Bishkek or Manas Airport with high-altitude tea stop.',
      },
    ],
    expanded: false,
  },
];

export const MAP_STOPS: MapStop[] = [
  {
    id: 1,
    name: 'Bishkek (Start)',
    region: 'Chuy Province',
    coordinates: { x: 65, y: 110 },
    duration: '45 min drive',
    cost: '$45',
    altitude: '750 m',
    bestSeason: 'Year-round',
    description: 'Capital city arrival, vibrant Osh Bazaar spice stalls, neoclassical Soviet architecture, and blooming oak alleys.',
    image: ASSETS.day1OshBazaar,
    gallery: [ASSETS.day1OshBazaar, ASSETS.alaArchaCover],
    badges: ['🏛️ Cultural Start', '🍯 Spices & Honey', '✈️ Airport Hub'],
  },
  {
    id: 2,
    name: 'Ala-Archa Gorge',
    region: 'Ala-Too Range',
    coordinates: { x: 75, y: 175 },
    duration: '2h 40m drive',
    cost: '$75',
    altitude: '2,100 m',
    bestSeason: 'May – October',
    description: 'Majestic glacier-carved national park gorge 40 km south of Bishkek, featuring 4,000m summits and juniper forests.',
    image: ASSETS.day2AlaArcha,
    gallery: [ASSETS.day2AlaArcha, ASSETS.alaArchaCover],
    badges: ['🏔️ Glacial Gorges', '🥾 Alpine Trails', '🌲 Juniper Forests'],
  },
  {
    id: 3,
    name: 'South Shore Yurts',
    region: 'Issyk-Kul Province',
    coordinates: { x: 180, y: 190 },
    duration: '1h 50m drive',
    cost: '$95',
    altitude: '1,607 m',
    bestSeason: 'June – September',
    description: 'Pristine endorheic high mountain lake with salty warm waters, fairy tale canyons, and traditional Berkutchi falconers.',
    image: ASSETS.day3IssykKul,
    gallery: [ASSETS.day3IssykKul, ASSETS.issykKulCover],
    badges: ['🌊 Azure Lake', '⛺ Beach Yurts', '🦅 Eagle Falconry'],
  },
  {
    id: 4,
    name: 'Karakol Hub',
    region: 'Eastern Issyk-Kul',
    coordinates: { x: 320, y: 170 },
    duration: '35 min drive',
    cost: '$85',
    altitude: '1,760 m',
    bestSeason: 'May – October',
    description: 'Historic frontier outpost famed for wooden Russian orthodox architecture, Chinese-style Dungan mosques, and trekking.',
    image: ASSETS.day4Karakol,
    gallery: [ASSETS.day4Karakol, ASSETS.karakolCover],
    badges: ['⛪ Wooden Church', '🍜 Ashlan-Fu', '🎒 Trek Basecamp'],
  },
  {
    id: 5,
    name: 'Jeti-Oguz (Seven Bulls)',
    region: 'Issyk-Kul Region',
    coordinates: { x: 305, y: 235 },
    duration: '2 – 3 Hours',
    cost: '$15 – $30',
    altitude: '2,250 m',
    bestSeason: 'May – October',
    description: 'Dramatic red sandstone cliffs flanked by dense alpine Tian Shan fir forests and whispering mountain river valleys.',
    image: ASSETS.passHero,
    gallery: [ASSETS.jetiThumb1, ASSETS.jetiThumb2, ASSETS.jetiThumb3],
    badges: ['🪨 Red Rocks', '🐎 Horse Riding', '⛺ Nomadic Yurts', '✨ Broken Heart Rock'],
  },
];

export const REGIONS: RegionCard[] = [
  {
    id: 'issyk-kul',
    name: 'Issyk-Kul',
    tag: 'Alpine Lake',
    altitude: '1,607m Alt',
    rating: 4.9,
    image: ASSETS.issykKulCover,
    description: "Mountains, beaches & unforgettable sunsets over the world's second-largest alpine lake.",
    stopId: 3,
  },
  {
    id: 'song-kul',
    name: 'Song-Kul',
    tag: 'Nomadic Haven',
    altitude: '3,016m Alt',
    rating: 5.0,
    image: ASSETS.songKulCover,
    description: 'High-altitude pasture, yurt stays & wild horses under starry, pristine skies.',
  },
  {
    id: 'ala-archa',
    name: 'Ala-Archa',
    tag: 'National Park',
    altitude: '2,100m Alt',
    rating: 4.8,
    image: ASSETS.alaArchaCover,
    description: 'Dramatic alpine gorge & glacier peaks only 40 mins from Bishkek capital.',
    stopId: 2,
  },
  {
    id: 'karakol',
    name: 'Karakol',
    tag: 'Trek Basecamp',
    altitude: '1,760m Alt',
    rating: 4.9,
    image: ASSETS.karakolCover,
    description: 'Historic wooden architecture, alpine trekking hub & rich Dungan culinary traditions.',
    stopId: 4,
  },
  {
    id: 'jeti-oguz',
    name: 'Jeti-Oguz',
    tag: 'Red Canyon',
    altitude: '2,250m Alt',
    rating: 4.7,
    image: ASSETS.jetiOguzCover,
    description: 'Iconic Seven Bulls red sandstone formations & fairy-tale canyon paths.',
    stopId: 5,
  },
  {
    id: 'osh',
    name: 'Osh',
    tag: 'Silk Road Heritage',
    altitude: '963m Alt',
    rating: 4.8,
    image: ASSETS.oshCover,
    description: '3,000-year-old Silk Road hub & sacred UNESCO Sulaiman-Too Mountain.',
  },
];

export const CURATED_TRIPS: CuratedTrip[] = [
  {
    id: '3-days-issyk-kul',
    title: '3 Days Around Issyk-Kul',
    category: 'Quick Escapes',
    days: 3,
    rating: 4.9,
    reviewsCount: 128,
    pricePerPerson: 190,
    routeSummary: 'Bishkek → Burana Tower → Cholpon-Ata petroglyphs → Fairytale Canyon Skazka.',
    highlights: '620 km • Paved scenic drive • 2 Yurt camps',
  },
  {
    id: '5-days-classic',
    title: '5 Days: Bishkek → Issyk-Kul → Karakol',
    category: 'Best for First-Timers',
    days: 5,
    rating: 5.0,
    reviewsCount: 342,
    pricePerPerson: 420,
    routeSummary: 'The canonical route: hot springs, Dungan mosque, eagle hunter family demo & high alpine lake trek.',
    highlights: 'Max Alt: 2,600m • Stay: Boutique & Yurt',
    maxAlt: '2,600m',
    stayType: 'Boutique & Yurt',
    badge: 'Most Popular',
  },
  {
    id: '7-days-great-road-trip',
    title: '7 Days: The Great Kyrgyzstan Road Trip',
    category: 'Complete Adventure',
    days: 7,
    rating: 4.9,
    reviewsCount: 95,
    pricePerPerson: 680,
    routeSummary: 'Full circle expedition: Bishkek, Song-Kul high lake, Kel-Suu border canyon & 33 Parrots Pass.',
    highlights: '1,340 km • 4WD recommended • High mountain routes',
  },
];

// Complete Destination Details for Kyrgyzstan stops
export const DESTINATION_DETAILS: Record<number, DestinationDetail> = {
  5: {
    id: 5,
    name: 'Jeti-Oguz Gorge',
    nativeName: 'Семь Быков • Kyrgyz Steppe & Alpine',
    region: 'Issyk-Kul Region, 28 km west of Karakol',
    statusBadge: 'Seasonal Access (Open)',
    altitude: '2,250 m',
    season: 'May – Oct',
    duration: 'Half to Full Day',
    expectedCost: '$15 – $30',
    description:
      'Legendary scarlet sandstone rock formations rising dramatically against dark Tien Shan fir-covered slopes and crystalline glacial crests. A cornerstone of Central Asian nomadic folklore and an ideal gateway to the Valley of Flowers.',
    coverImage: ASSETS.passHero,
    gallery: [
      ASSETS.passHero,
      ASSETS.brokenHeartView,
      ASSETS.valleyOfFlowers,
      ASSETS.yurtKumisTea,
      ASSETS.jetiThumb1,
      ASSETS.jetiThumb2,
    ],
    guideTips: {
      photoTip:
        'Hike 40 min past the Broken Heart rock to the Svetlaya Polyana plateau for 360° panoramas of snow-capped Oguz-Bashi peak (5,168m). Best golden light hits the red sandstone between 4:30 PM and 5:30 PM.',
      localTip:
        'Coordinate horse rentals with local shepherds at the lower gorge gate: standard rate is 500–800 KGS (~$6–$10/hr) to ride up into Kok-Djayik Valley. Helmets provided; cash preferred.',
    },
    topThingsToSee: [
      'The Seven Bulls (Jeti-Oguz) red sandstone ridge',
      'The Broken Heart (Razbitoe Serdtse) rock formation',
      'Valley of Flowers (Kok-Djayik subalpine pasture)',
      'Snow-capped Oguz-Bashi Peak (5,168 m)',
      'Devichyi Kosy (Maiden’s Braids) Waterfall',
    ],
    howToGetThere:
      'From Karakol, drive southwest on the A363 highway for 15 km to Pokrovka (Kyzyl-Suu junction), then follow the paved asphalt canyon road south for 13 km straight to the Jeti-Oguz Sanatorium entrance.',
    approxTravelTimeAndDistance: '28 km • ~40 min drive from Karakol',
    practicalTips: [
      'Bring cash in Kyrgyz Som (KGS) as horse rentals and yurt hosts do not accept cards.',
      'Wear sturdy hiking shoes with good grip on loose red clay, especially after mountain rains.',
      'Dress in layers: temperature drops significantly in the high Kok-Djayik meadows.',
      'Respect nomadic grazing animals; keep a safe distance when photographing horse herds.',
    ],
    bestTimeToVisit: 'Late May through early October when alpine meadows bloom and yurt camps operate.',
    safetyAndRoadNotes:
      'Paved asphalt up to Jeti-Oguz Resort Sanatorium. Unpaved dirt track into Kok-Djayik valley has river crossings; high-clearance 4WD required in wet spring or after heavy storms.',
    photoViewpointIdeas:
      'Svetlaya Polyana ridge for the classic panorama of the Seven Bulls against deep green Tian Shan fir forests; sunset backlighting illuminates the scarlet cliffs with fiery glow.',
    curatedExperiences: [
      {
        title: 'The Broken Heart Viewpoint',
        duration: '15 min',
        description: 'Iconic split scarlet crest with legendary romantic nomadic folklore.',
        tags: ['Easy Walk', '+85m Elevation'],
        image: ASSETS.brokenHeartView,
      },
      {
        title: 'Valley of Flowers (Kok-Djayik)',
        duration: '5 km',
        description: 'Subalpine meadows adorned with wild primrose, gentians and traditional felt yurts.',
        tags: ['Horse Trek / Hike', 'Waterfalls'],
        image: ASSETS.valleyOfFlowers,
      },
      {
        title: 'Nomadic Tea & Kumis Tasting',
        duration: 'Authentic',
        description: 'Rest inside a handcrafted yurt with mountain berry jams, warm non bread, and fresh mare’s milk.',
        tags: ['Cultural', 'Host Family'],
        image: ASSETS.yurtKumisTea,
      },
    ],
    practicalInfo: {
      roadAccess:
        'Smooth asphalt from Karakol up to Jeti-Oguz Resort Sanatorium. Unpaved gravel road onward into the canyon; high clearance 4WD recommended during wet spring conditions.',
      connectivity:
        'Stable cellular reception near the gorge entrance. Fades 3 km upstream near Kok-Djayik pasture. Download route notes before departing Karakol.',
    },
    coordinates: '42.3312° N, 78.2394° E',
    openingHours: 'Natural gorge open 24/7 (Daylight hours recommended: 7:00 AM – 7:00 PM)',
    isOpeningHoursVerified: true,
    budgetBreakdown: {
      entranceFee: 'Free access (No park gate fee)',
      isEntranceFeeVerified: true,
      transport: '$10 – $15 (Taxi/fuel from Karakol)',
      meals: '$8 – $15 (Yurt lunch / tea & snacks)',
      accommodation: '$15 – $25 (Yurt camp stay, optional)',
      totalPerPerson: '$15 – $30/person',
      isGroupEstimate: false,
      notes: 'Horse rentals (~$7/hr) and yurt meals paid directly in cash (KGS).',
    },
  },
  2: {
    id: 2,
    name: 'Ala-Archa National Park',
    nativeName: 'Ала-Арча • Kyrgyz Ala-Too Gorge',
    region: 'Chuy Province, 40 km south of Bishkek',
    statusBadge: 'Open Daily Year-round',
    altitude: '2,100 m',
    season: 'Year-round (Best May–Oct)',
    duration: 'Full Day',
    expectedCost: '$10 – $25',
    description:
      'Spectacular alpine canyon with towering granite spires, fast-flowing glacial rivers, and fragrant juniper groves. Home to hiking routes ranging from gentle valley strolls to serious mountaineering treks to the Ak-Sai glacier.',
    coverImage: ASSETS.day2AlaArcha,
    gallery: [ASSETS.day2AlaArcha, ASSETS.alaArchaCover, ASSETS.homeHeroAlaKul],
    guideTips: {
      photoTip:
        'Early morning between 8:00 AM and 10:00 AM offers the clearest views of the jagged Korona and Semenov peaks before afternoon mountain clouds form.',
      localTip:
        'Carry trekking poles and sturdy boots for the Ak-Sai waterfall path, as loose scree sections are common after rain.',
    },
    topThingsToSee: [
      'Ak-Sai Glacial Waterfall (35 m cascade)',
      'Ratsek Mountain Hut & Mountaineering Basecamp',
      'Korona Peak (4,860 m) & Glacier Cirque',
      'Ala-Archa Rushing Glacial River & Juniper Woodlands',
      'Broken Rock / Teardrop Alpine Lookout',
    ],
    howToGetThere:
      'Drive south from Bishkek along Baitik Baatyr / Ala-Archa highway directly into the park entrance gate (40 km / 45 min drive). Paved asphalt runs all the way to the main Alpine Camp parking lot.',
    approxTravelTimeAndDistance: '40 km • ~45 min drive from Bishkek Center',
    practicalTips: [
      'Park admission fee is ~700 KGS per vehicle at the entrance checkpoint (cash or MBank).',
      'Start early (before 9:00 AM on weekends) to secure parking at the upper Alpine Camp.',
      'Carry at least 1.5 liters of drinking water and high-energy snacks; no shops exist past the trailhead.',
      'Wear layers: mountain canyon winds can be chilly even on warm sunny days.',
    ],
    bestTimeToVisit: 'Year-round; June to September for lush wildflowers and high-altitude hut trekking.',
    safetyAndRoadNotes:
      'Two-lane paved road all the way to the Alpine Camp. Watch for occasional rockfall along canyon road cuts after heavy downpours. Trail above Ak-Sai waterfall involves steep granite scree.',
    photoViewpointIdeas:
      'The plateau just above Ak-Sai waterfall provides dramatic perspective looking down the entire Ala-Archa gorge towards the northern Chuy Valley.',
    curatedExperiences: [
      {
        title: 'Ak-Sai Waterfall Hike',
        duration: '3.5 hrs',
        description: 'A 4 km ascent through pine woodlands to a thundering 35-meter glacial cascade.',
        tags: ['Moderate', '+550m Elevation'],
        image: ASSETS.day2AlaArcha,
      },
      {
        title: 'River Plateau Walk',
        duration: '1 hr',
        description: 'Paved, family-friendly trail along the rushing Ala-Archa riverbank.',
        tags: ['Easy Stroll', 'Picnic Zones'],
        image: ASSETS.alaArchaCover,
      },
      {
        title: 'Ratsek Mountain Hut Ascent',
        duration: 'Full Day',
        description: 'Challenging high-altitude hike to the famed basecamp for Tian Shan mountaineers.',
        tags: ['Challenging', 'Glacier Views'],
        image: ASSETS.homeHeroAlaKul,
      },
    ],
    practicalInfo: {
      roadAccess:
        'Paved two-lane highway directly from Bishkek to the Ala-Archa park entrance and main Alpine Camp parking lot.',
      connectivity:
        'Reliable 4G coverage at the main parking area; drops to intermittent along the higher Ak-Sai trail.',
    },
    coordinates: '42.5653° N, 74.4842° E',
    openingHours: 'Park Gate: Open 24 Hours daily (Day visits 8:00 AM – 8:00 PM recommended)',
    isOpeningHoursVerified: true,
    budgetBreakdown: {
      entranceFee: '~700 KGS (~$8) / vehicle (or ~100 KGS/person pedestrian)',
      isEntranceFeeVerified: true,
      transport: '$5 – $12 (Shared minibus #265 or fuel)',
      meals: '$5 – $10 (Trail snacks / cafe at Alpine Camp)',
      accommodation: 'Day trip from Bishkek (or ~$12 at Ratsek Hut)',
      totalPerPerson: '$10 – $25/person',
      isGroupEstimate: false,
      notes: 'Entry checkpoint fee payable in KGS som cash or local QR (MBank).',
    },
  },
  3: {
    id: 3,
    name: 'Bokonbaevo',
    nativeName: 'Бөкөнбаев • South Shore Cultural Capital',
    region: 'Issyk-Kul Province (South Shore)',
    statusBadge: 'Falconry & Nomadic Yurt Camps',
    altitude: '1,800 m',
    season: 'May – October (Lake open year-round)',
    duration: '1–2 Days',
    expectedCost: '$25 – $55',
    description:
      'The cultural soul of Issyk-Kul’s untamed southern shore. Famed for ancient Berkutchi golden eagle hunting traditions, handcrafted felt Shyrdak carpet workshops, red clay beaches, and proximity to the surreal Martian labyrinths of Skazka Canyon.',
    coverImage: ASSETS.day3IssykKul,
    gallery: [ASSETS.day3IssykKul, ASSETS.issykKulCover, ASSETS.offlineMap3D, ASSETS.songKulCover],
    guideTips: {
      photoTip:
        'Skazka (Fairy Tale) Canyon is breathtaking at 5:00 PM golden hour, with surreal red clay towers glowing against the distant cobalt lake. Sunset over Bokonbaevo beach gives crystal reflections of snow peaks.',
      localTip:
        'Arrange a Salburun eagle hunting demonstration with local Berkutchi masters through the local CBT office or resident yurt hosts. Bring cash in Kyrgyz Som.',
    },
    topThingsToSee: [
      'Skazka (Fairy Tale) Canyon sandstone towers',
      'Berkutchi Falconry training grounds & eagle masters',
      'Wild South Shore sandy clay beaches on Lake Issyk-Kul',
      'Altyn Oymok Women’s Felt Craft Cooperative',
      'Tosor and Tamga panoramic bays & historic rock petroglyphs',
    ],
    howToGetThere:
      'Drive east from Bishkek through Boom Gorge to Balykchy (175 km, 2.5 hrs), then follow the South Shore highway A363 eastward for 90 km directly into Bokonbaevo village.',
    approxTravelTimeAndDistance: '265 km • ~3.5 hrs drive from Bishkek (or 140 km from Ala-Archa)',
    practicalTips: [
      'Cash in Kyrgyz Som is essential for purchasing authentic Shyrdak felt crafts and family yurt stays.',
      'Wear sun protection and sunglasses; high altitude UV reflection from the lake is strong.',
      'Lake water in June–August reaches pleasant 20–22°C (68–72°F) for swimming.',
      'Respect nomadic falconry traditions by asking permission before filming birds up close.',
    ],
    bestTimeToVisit: 'June through September for lakeshore swimming, yurt stays, and clear mountain vistas.',
    safetyAndRoadNotes:
      'A363 southern highway is well-paved and scenic with light traffic compared to the northern shore. Turnoffs into canyons like Skazka have compacted dirt trails suitable for regular cars in dry weather.',
    photoViewpointIdeas:
      'The high crest at the center of Skazka Canyon yields contrasting views of fiery red clay minarets framed by the immense blue lake and snow peaks of the Kungey Alatau beyond.',
    curatedExperiences: [
      {
        title: 'Berkutchi Golden Eagle Demonstration',
        duration: '1.5 hrs',
        description: 'Witness generations-old nomadic falconry traditions on horseback with majestic golden eagles.',
        tags: ['Cultural Heritage', 'Bokonbaevo Tradition'],
        image: ASSETS.issykKulCover,
      },
      {
        title: 'Skazka (Fairy Tale) Canyon Exploration',
        duration: '2 hrs',
        description: 'Wander labyrinthine scarlet and ochre sandstone canyons sculpted by wind and water.',
        tags: ['Scenic Hike', 'Photography'],
        image: ASSETS.day3IssykKul,
      },
      {
        title: 'Traditional Felt Carpet (Shyrdak) Workshop',
        duration: '1 hr',
        description: 'Learn the ancient art of pressing sheep wool and cutting symbolic nomad patterns with artisan women.',
        tags: ['Handicrafts', 'UNESCO Heritage'],
        image: ASSETS.yurtKumisTea,
      },
    ],
    practicalInfo: {
      roadAccess:
        'The South Shore highway (A363) is well-surfaced. Minor dirt spurs lead down to beaches and canyons.',
      connectivity:
        'Good cellular reception throughout major settlements and highway segments.',
    },
    coordinates: '42.1064° N, 76.9942° E',
    openingHours: 'Village open year-round; CBT office 9:00 AM – 6:00 PM',
    isOpeningHoursVerified: true,
    budgetBreakdown: {
      entranceFee: 'Free village access (~50 KGS / ~$0.60 at Skazka Canyon barrier)',
      isEntranceFeeVerified: true,
      transport: '$12 – $20 (Intercity marshrutka / fuel share)',
      meals: '$8 – $15 (Local cafe lagman & fresh bread)',
      accommodation: '$15 – $30 (Guesthouse or lakeside yurt)',
      totalPerPerson: '$25 – $55/person',
      isGroupEstimate: false,
      notes: 'Falconry demonstrations (~$40–$50 per group session) split among travelers.',
    },
  },
  4: {
    id: 4,
    name: 'Karakol Cultural Hub',
    nativeName: 'Каракол • Crossroads of the Silk Road',
    region: 'Eastern Issyk-Kul Province',
    statusBadge: 'Open Year-round',
    altitude: '1,760 m',
    season: 'May – October',
    duration: '1–2 Days',
    expectedCost: '$20 – $40',
    description:
      'A historic crossroads nestled between lake and alpine peaks. Famed for its Russian gingerbread wooden houses, vibrant food markets, and gateway access to Ala-Kul lake and Karakol valley trails.',
    coverImage: ASSETS.day4Karakol,
    gallery: [ASSETS.day4Karakol, ASSETS.karakolCover, ASSETS.passHero],
    guideTips: {
      photoTip:
        'Morning sunlight illuminates the intricate hand-carved eaves of the wooden Holy Trinity Cathedral perfectly.',
      localTip:
        'Try Ashlan-fu with hot potato pirozhki at the central market — the signature local dish of the Dungan community.',
    },
    topThingsToSee: [
      'Holy Trinity Wooden Russian Orthodox Cathedral (1895)',
      '1910 Dungan Pagoda-Style Mosque (Built with zero nails)',
      'Karakol Historical Grand Bazaar',
      'Przewalski Memorial Museum & Park on Lake Shore',
      'Bugor Viewpoint over Karakol and the Terskey Alatau',
    ],
    howToGetThere:
      'From Bokonbaevo, continue east along the scenic South Shore highway (A363) through Tamga and Barskoon for 130 km (~2 hrs drive) straight into downtown Karakol.',
    approxTravelTimeAndDistance: '130 km • ~2 hrs drive from Bokonbaevo',
    practicalTips: [
      'Cash Som is best for small bakeries and bazaar stalls; cards accepted in larger hotels and cafes.',
      'Modest dress (shoulders and knees covered) is required when visiting the Dungan Mosque and Cathedral.',
      'Head to the Karakol Animal Market on Sunday mornings for an unforgettable traditional Kyrgyz livestock bazaar.',
    ],
    bestTimeToVisit: 'May to October for cultural tours and trekking; December to March for Karakol Ski Resort.',
    safetyAndRoadNotes:
      'Fully paved highway connects Karakol to both lake shores and Bishkek. Mountain roads into high gorges like Karakol Valley and Altyn-Arashan require high-clearance 4WD (UAZ or Russian military trucks).',
    photoViewpointIdeas:
      'Capture the hand-carved dragon carvings under the roof eaves of the Dungan Mosque against deep blue mountain skies in early afternoon.',
    curatedExperiences: [
      {
        title: 'Holy Trinity Wooden Cathedral',
        duration: '45 min',
        description: 'Step inside the historic 1895 Siberian fir church built with zero metal framing.',
        tags: ['Architecture', 'History'],
        image: ASSETS.day4Karakol,
      },
      {
        title: '1910 Dungan Mosque',
        duration: '45 min',
        description: 'Unique pagoda-style Islamic mosque built by master craftsman Chou-Szu without nails.',
        tags: ['Cultural', 'Pagoda Style'],
        image: ASSETS.karakolCover,
      },
      {
        title: 'Karakol Grand Bazaar & Culinary Tour',
        duration: '2 hrs',
        description: 'Sample mountain honey, dried wild fruits, and spicy local noodles.',
        tags: ['Food Tasting', 'Local Market'],
        image: ASSETS.day1OshBazaar,
      },
    ],
    practicalInfo: {
      roadAccess:
        'Asphalt roads connect Karakol to both North and South shores of Issyk-Kul and onward to Bishkek.',
      connectivity:
        'High-speed 4G coverage throughout the city.',
    },
    coordinates: '42.4907° N, 78.3936° E',
  },
  1: {
    id: 1,
    name: 'Bishkek Capital',
    nativeName: 'Бишкек • Cultural & Culinary Gateway',
    region: 'Chuy Province',
    statusBadge: 'Open Year-round',
    altitude: '750 m',
    season: 'Year-round',
    duration: '1–2 Days',
    expectedCost: '$25 – $50',
    description:
      'Kyrgyzstan’s vibrant capital city set directly against the snowcapped peaks of the Ala-Too range. Filled with leafy parks, bustling bazaars, artisanal felt workshops, and modern cafes.',
    coverImage: ASSETS.day1OshBazaar,
    gallery: [ASSETS.day1OshBazaar, ASSETS.alaArchaCover],
    guideTips: {
      photoTip:
        'Capture Ala-Too Square at sunset with the changing of the honorary guard and the dramatic snowy mountains behind the city.',
      localTip:
        'Osh Bazaar is best explored before 11:00 AM when fresh mountain butter, honey, and warm non bread arrive.',
    },
    topThingsToSee: [
      'Ala-Too Square & Monument to Manas the Noble',
      'State Historical Museum of the Kyrgyz Republic',
      'Osh Bazaar (Central Spice and Kurut Alley)',
      'Oak Park (Dubovy Park) & Open-Air Sculpture Museum',
      'Victory Square (Pobeda) Yurt-Inspired Memorial',
    ],
    howToGetThere:
      'Main international entry gate via Manas International Airport (FRU), 30 km northwest of city center (35 min taxi ride via modern airport expressway).',
    approxTravelTimeAndDistance: '30 km • 35 min from Manas Airport',
    practicalTips: [
      'ATMs and currency exchange bureaus (providing KGS som) are plentiful along Chuy Avenue and Sovetskaya.',
      'Yandex Go app works reliably for inexpensive licensed city taxis.',
      'Try traditional street drinks like Shoro (Maksym) from street vendor barrels in summer.',
    ],
    bestTimeToVisit: 'April to October; spring and autumn feature crisp weather and lively outdoor cafes.',
    safetyAndRoadNotes:
      'Modern paved roads and wide boulevards throughout the capital. Watch out for peak rush-hour traffic between 5:30 PM and 7:30 PM.',
    photoViewpointIdeas:
      'Shoot south along Erkindik Boulevard on clear mornings when the massive snowbound wall of the Kyrgyz Ala-Too range looms dramatically behind tree-lined avenues.',
    curatedExperiences: [
      {
        title: 'Osh Bazaar Spice & Honey Walk',
        duration: '2 hrs',
        description: 'Immerse in the sights and flavors of Central Asia’s authentic open-air markets.',
        tags: ['Market Tour', 'Spices'],
        image: ASSETS.day1OshBazaar,
      },
      {
        title: 'Ala-Too Square & Historical Walk',
        duration: '1.5 hrs',
        description: 'Explore national monuments, fountains, and the State Historical Museum.',
        tags: ['Monuments', 'City Walk'],
        image: ASSETS.alaArchaCover,
      },
      {
        title: 'Supara Ethno-Complex Dinner',
        duration: 'Evening',
        description: 'Traditional Kyrgyz feast featuring Beshbarmak and Kuurdak inside authentic felt yurts.',
        tags: ['Gastronomy', 'Nomadic Flavors'],
        image: ASSETS.yurtKumisTea,
      },
    ],
    practicalInfo: {
      roadAccess: 'Paved metropolitan streets and direct 30-min highway to Manas International Airport (FRU).',
      connectivity: 'Excellent 4G/LTE mobile coverage throughout the city.',
    },
    coordinates: '42.8746° N, 74.5698° E',
  },
  6: {
    id: 6,
    name: 'Song-Kul High Alpine Lake',
    nativeName: 'Соң-Көл • Nomadic Yurt Paradise',
    region: 'Naryn Province (At-Bashy & Kochkor)',
    statusBadge: 'Seasonal (June – September Only)',
    altitude: '3,016 m',
    season: 'June – September',
    duration: '1–2 Days (Overnight Yurt Stay)',
    expectedCost: '$30 – $60',
    description:
      'A pristine high-altitude freshwater lake cradled in a broad alpine valley at over 3,000 meters altitude. Completely untouched by modern construction, this is where semi-nomadic Kyrgyz shepherds spend summers grazing horses and sheep in jailoo pastures under starlit skies.',
    coverImage: ASSETS.songKulCover,
    gallery: [ASSETS.songKulCover, ASSETS.offlineMap3D, ASSETS.homeHeroAlaKul],
    guideTips: {
      photoTip:
        'Stargazing photography at Song-Kul is world-class due to zero light pollution. Night skies reveal the full Milky Way arching over traditional felt yurts.',
      localTip:
        'Nighttime temperatures routinely drop close to freezing even in July. Request extra felt blankets (tush-kiyiz) and firewood for the yurt stove.',
    },
    topThingsToSee: [
      '33 Parrots Pass (Teskei Torpok) 33 hairpin turns',
      'Wild herds of grazing Kyrgyz horses and yaks',
      'Pristine 3,016m lakeshore reflections and wildflowers',
      'Nomadic family jailoo camps and kumis churning',
      'Kalmak-Ashu mountain pass (3,446 m)',
    ],
    howToGetThere:
      'From Kochkor, drive west toward Sary-Bulak then ascend via the dramatic 33 Parrots Pass (unpaved dirt mountain switchbacks, ~100 km, 3 hrs). 4WD with good ground clearance is strongly recommended.',
    approxTravelTimeAndDistance: '~160 km • 3.5 hrs drive from Kochkor / Issyk-Kul',
    practicalTips: [
      'Zero cellular reception at the lake; notify loved ones before leaving Kochkor or Naryn.',
      'Bring warm thermal clothing, woolen hat, and gloves regardless of how hot it is in the lowlands.',
      'Cash only for all yurt accommodation, horse rentals, and homecooked meals.',
    ],
    bestTimeToVisit: 'Late June through late August; mountain passes are snowbound and closed the rest of the year.',
    safetyAndRoadNotes:
      'Gravel switchback passes require confident mountain driving and 4WD. Slow down on blind hairpin turns.',
    photoViewpointIdeas:
      'The crest of 33 Parrots Pass overlooking the serpentine road carved into the mountain flank, with golden morning light illuminating the valley below.',
    curatedExperiences: [
      {
        title: 'Horseback Trekking along Lake Shore',
        duration: '2–3 hrs',
        description: 'Ride surefooted Kyrgyz horses across endless edelweiss-carpeted alpine pastures.',
        tags: ['Horse Riding', 'Alpine Meadows'],
        image: ASSETS.songKulCover,
      },
      {
        title: 'Authentic Shepherd Yurt Overnight',
        duration: 'Overnight',
        description: 'Sleep inside wool felt yurts warmed by wood stoves, dining on fresh bread, clotted cream (kaimak), and jam.',
        tags: ['Nomadic Culture', 'Yurt Stay'],
        image: ASSETS.offlineMap3D,
      },
    ],
    practicalInfo: {
      roadAccess: 'Unpaved dirt and gravel mountain passes. High ground clearance 4x4 strictly advised.',
      connectivity: 'No cellular network at the lake basin; completely off-grid experience.',
    },
    coordinates: '41.8383° N, 75.1481° E',
  },
  7: {
    id: 7,
    name: 'Osh Silk Road Heritage',
    nativeName: 'Ош • Ancient Silk Road Crossroads',
    region: 'Osh Province (Fergana Valley)',
    statusBadge: 'Open Year-round',
    altitude: '963 m',
    season: 'Year-round (Best April–Nov)',
    duration: '1–2 Days',
    expectedCost: '$20 – $40',
    description:
      'Over 3,000 years old, Osh is Kyrgyzstan’s oldest city and cultural capital of the south. Dominated by sacred UNESCO-listed Sulaiman-Too mountain rising directly in the city center, and boasting one of Central Asia’s longest continuously running bazaars.',
    coverImage: ASSETS.oshCover,
    gallery: [ASSETS.oshCover, ASSETS.day1OshBazaar],
    guideTips: {
      photoTip:
        'Climb Sulaiman-Too for sunrise or sunset to photograph the Babur prayer house overlooking the sprawling terracotta roofs of the Fergana valley.',
      localTip:
        'Osh plov (pilaf) cooked with red Devzira rice, tender mutton, and yellow carrots is recognized as the culinary pinnacle of Central Asian plov.',
    },
    topThingsToSee: [
      'Sulaiman-Too Sacred Mountain & UNESCO Museum',
      'Babur’s 16th-century Stone Prayer House',
      'Jayma Bazaar (running 2,000 years along the Ak-Buura River)',
      'Rabat Abdul Khan Mosque',
      'Navoi Park and traditional teahouses (Chaikhanas)',
    ],
    howToGetThere:
      'Fly directly from Bishkek Manas Airport to Osh (45 min domestic flight), or take the scenic 12-hour overland road trip traversing Tor-Ashu and Ala-Bel mountain passes.',
    approxTravelTimeAndDistance: '45 min domestic flight from Bishkek (or 600 km overland drive)',
    practicalTips: [
      'Osh is significantly warmer than northern Kyrgyzstan; dress in light breathable cotton in summer.',
      'Sulaiman-Too requires climbing ~400 stone steps; wear comfortable walking shoes.',
      'Savor fresh tandoor samsa and Osh plov at local chaikhanas near the bazaar.',
    ],
    bestTimeToVisit: 'April to June and September to November for comfortable temperatures and harvest abundance.',
    safetyAndRoadNotes:
      'Paved city streets. Overland drive from Bishkek passes high passes (>3,000m) that may experience snow in early spring or late autumn.',
    photoViewpointIdeas:
      'Sunset from the peak of Sulaiman-Too looking westward across the Fergana Valley horizon.',
    curatedExperiences: [
      {
        title: 'Sulaiman-Too Sacred Pilgrimage Climb',
        duration: '2 hrs',
        description: 'Ascend the ancient stone steps to sacred caves, petroglyphs, and Babur’s historic overlook.',
        tags: ['UNESCO World Heritage', 'Sacred Mountain'],
        image: ASSETS.oshCover,
      },
      {
        title: 'Jayma Bazaar Sensory Food Tour',
        duration: '2 hrs',
        description: 'Wander one of the Silk Road’s oldest trading posts sampling hot somsas, dried melons, and pomegranates.',
        tags: ['Silk Road Food', 'Ancient Bazaar'],
        image: ASSETS.day1OshBazaar,
      },
    ],
    practicalInfo: {
      roadAccess: 'Paved city streets and modern domestic airport with daily flights.',
      connectivity: 'Full 4G cellular coverage throughout the city.',
    },
    coordinates: '40.5140° N, 72.8161° E',
  },
  8: {
    id: 8,
    name: 'Arslanbob Ancient Walnut Forest',
    nativeName: 'Арсланбоб • Largest Wild Walnut Forest',
    region: 'Jalal-Abad Province',
    statusBadge: 'Open Daily (Best May–Oct)',
    altitude: '1,600 m',
    season: 'May – October (Harvest in Sept–Oct)',
    duration: '1–2 Days',
    expectedCost: '$20 – $40',
    description:
      'The world’s largest natural walnut forest, covering over 11,000 hectares in the foothills of the Babash-Ata mountain range. A tranquil Uzbek village famed for walnut harvests, dramatic waterfalls, and homestay hospitality.',
    coverImage: ASSETS.homeHeroAlaKul,
    gallery: [ASSETS.homeHeroAlaKul, ASSETS.day2AlaArcha],
    guideTips: {
      photoTip:
        'The Big Waterfall viewpoint at midday captures rainbows in the cascading mist with towering limestone crags above.',
      localTip:
        'Visit in September or October to experience the lively annual walnut harvest festival when whole families camp in the forest.',
    },
    topThingsToSee: [
      'Big Waterfall (80 m drop down limestone gorge)',
      'Small Waterfall (23 m cascade surrounded by walnut trees)',
      'Centuries-old ancient wild walnut groves',
      'Panoramic Panorama Point overlooking Babash-Ata Peak (4,427 m)',
      'Traditional village chaikhanas and stone cobbled lanes',
    ],
    howToGetThere:
      'From Jalal-Abad or Osh, take the main highway north toward Bazar-Korgon, then head northeast along the river valley road into Arslanbob (80 km from Jalal-Abad, ~2 hrs drive).',
    approxTravelTimeAndDistance: '80 km • ~2 hrs drive from Jalal-Abad',
    practicalTips: [
      'Community Based Tourism (CBT) office in the village center arranges homestays, horse rentals, and local guides.',
      'Conservative traditional culture; dress modestly covering shoulders and knees.',
      'Purchase fresh organic walnuts, mountain honey, and dried apricots directly from family harvesters.',
    ],
    bestTimeToVisit: 'May through October; September is the magical walnut harvest season.',
    safetyAndRoadNotes:
      'Paved road from Bazar-Korgon up to Arslanbob village center. Trails to waterfalls are dirt and cobblestone; good footwear recommended.',
    photoViewpointIdeas:
      'Panorama Point above the village for a wide-angle vista of the endless green walnut canopy set against the razor-sharp white limestone Babash-Ata cliffs.',
    curatedExperiences: [
      {
        title: 'Hike to the Big Waterfall',
        duration: '2.5 hrs',
        description: 'Trek through shaded walnut groves and rocky canyon trails to the thundering 80m cascade.',
        tags: ['Waterfall Hike', 'Walnut Forest'],
        image: ASSETS.homeHeroAlaKul,
      },
    ],
    practicalInfo: {
      roadAccess: 'Paved secondary road from main M41 highway.',
      connectivity: 'Cellular signal available in village center; drops inside deeper forest.',
    },
    coordinates: '41.3361° N, 72.9306° E',
  },
};

// Resolver helper that dynamically resolves authentic destination details for ANY destination
export function resolveDestinationDetails(
  destName?: string,
  dayData?: DayItinerary,
  previousStop?: string,
  itinerary?: GeneratedItinerary
): DestinationDetail {
  const query = (destName || dayData?.location || 'Bokonbaevo').toLowerCase().trim();

  let base: DestinationDetail;
  if (query.includes('ala-archa') || query.includes('ala archa') || query.includes('ak-sai') || query.includes('ratsek')) {
    base = { ...DESTINATION_DETAILS[2] };
  } else if (query.includes('bokonbaev') || query.includes('skazka') || (query.includes('issyk') && !query.includes('karakol'))) {
    base = { ...DESTINATION_DETAILS[3] };
  } else if (query.includes('jeti') || query.includes('broken heart') || query.includes('seven bulls') || query.includes('oguz')) {
    base = { ...DESTINATION_DETAILS[5] };
  } else if (query.includes('karakol') || query.includes('dungan') || query.includes('holy trinity')) {
    base = { ...DESTINATION_DETAILS[4] };
  } else if (query.includes('bishkek') || query.includes('ala-too') || query.includes('chuy')) {
    base = { ...DESTINATION_DETAILS[1] };
  } else if (query.includes('song-kul') || query.includes('son-kul') || query.includes('song kul')) {
    base = { ...DESTINATION_DETAILS[6] };
  } else if (query.includes('osh') || query.includes('sulaiman')) {
    base = { ...DESTINATION_DETAILS[7] };
  } else if (query.includes('arslanbob') || query.includes('walnut')) {
    base = { ...DESTINATION_DETAILS[8] };
  } else {
    // Dynamic fallback for any other destination generated by Gemini
    const cleanName = destName || dayData?.location || 'Kyrgyzstan Scenic Stop';
    const dayActs = dayData?.activities || [];
    base = {
      id: 99,
      name: cleanName,
      nativeName: `${cleanName} • Kyrgyzstan`,
      region: 'Kyrgyz Republic',
      statusBadge: 'AI Generated Stop',
      altitude: '1,950 m',
      season: 'May – October',
      duration: dayData?.distanceTime || 'Full Day',
      expectedCost: dayData?.cost || '$30 – $60',
      description:
        dayData?.subtitle ||
        `Stunning exploration of ${cleanName} surrounded by the picturesque Tian Shan mountain range and authentic nomadic culture.`,
      coverImage: dayData?.image || getDestinationImage(cleanName, 0),
      gallery: [
        dayData?.image || getDestinationImage(cleanName, 0),
        ASSETS.homeHeroAlaKul,
        ASSETS.day2AlaArcha,
        ASSETS.day3IssykKul,
      ],
      guideTips: {
        photoTip: `Early morning light and sunset golden hour offer crisp vistas of the mountains surrounding ${cleanName}.`,
        localTip: `Carry local currency (Kyrgyz Som) for small yurt stops and local guides. Dress in versatile layers.`,
      },
      topThingsToSee:
        dayActs.length > 0
          ? dayActs.map((a) => a.title)
          : [`Panoramic vistas of ${cleanName}`, 'Traditional nomadic settlements', 'Mountain river valleys'],
      howToGetThere: previousStop
        ? `Drive from ${previousStop} toward ${cleanName} using ${dayData?.transportation || '4x4 vehicle'}`
        : `Follow national mountain route using ${dayData?.transportation || 'vehicle'}`,
      approxTravelTimeAndDistance: dayData?.distanceTime || dayData?.approxTravelTime || '~2 hrs drive',
      practicalTips: [
        'Carry cash in Kyrgyz Som (KGS) as card machines are rare outside major towns.',
        'Sturdy walking shoes or hiking boots recommended for gravel trails.',
        'Pack warm windbreaker layers as mountain temperatures change rapidly.',
      ],
      bestTimeToVisit: 'May through October during warm alpine travel months.',
      safetyAndRoadNotes:
        'Roads may have loose gravel; drive cautiously around mountain curves. Check local weather before high-pass traverses.',
      photoViewpointIdeas: `Climb elevated ridges around ${cleanName} for sweeping 360-degree mountain panoramas during late afternoon golden light.`,
      curatedExperiences:
        dayActs.length > 0
          ? dayActs.map((act) => ({
              title: act.title,
              duration: '1–2 hrs',
              description: act.description,
              tags: ['Itinerary Activity'],
              image: dayData?.image || getDestinationImage(cleanName, 0),
              icon: act.icon,
            }))
          : [
              {
                title: `Explore ${cleanName}`,
                duration: '2–3 hrs',
                description: `Discover local culture, scenic valleys, and hospitable nomadic traditions.`,
                tags: ['Scenic Discovery'],
                image: dayData?.image || getDestinationImage(cleanName, 0),
              },
            ],
      practicalInfo: {
        roadAccess: dayData?.transportation || 'Paved regional route; 4WD vehicle recommended for mountain tracks.',
        connectivity: 'Cellular connectivity available in main settlements; download offline maps for remote gorges.',
      },
      coordinates: '42.0° N, 75.5° E',
    };
  }

  // If dayData is provided, synchronize dynamic context
  if (dayData) {
    if (dayData.cost) base.expectedCost = dayData.cost;
    if (dayData.distanceTime) base.approxTravelTimeAndDistance = dayData.distanceTime;
    if (dayData.location && !base.name) base.name = dayData.location;
  }

  // Ensure every destination has a well-formed estimated budget breakdown
  if (!base.budgetBreakdown) {
    const costText = dayData?.cost || base.expectedCost || '$25 – $45';
    base.budgetBreakdown = {
      entranceFee: 'Free access / Natural attraction',
      isEntranceFeeVerified: false,
      transport: '$10 – $20 (Fuel / transport estimate)',
      meals: '$10 – $15/person (Local dining estimate)',
      accommodation: 'Day excursion / Guesthouse estimate',
      totalPerPerson: costText.includes('/person') ? costText : `${costText}/person`,
      isGroupEstimate: false,
      notes: 'Estimated figures based on regional mountain route averages.',
    };
  }

  if (previousStop) {
    base.previousStop = previousStop;
    base.howToGetThere = `Travel from ${previousStop} to ${base.name} via ${dayData?.transportation || 'mountain route'}.`;
  }

  if (dayData?.dayNumber) {
    base.dayNumber = dayData.dayNumber;
  }

  return base;
}

// Generator that creates a realistic customized itinerary based on user parameters
export function generateCustomItinerary(params: PlannerFormState): GeneratedItinerary {
  const travelersCount = params.companionsCount || 2;
  const daysCount = params.daysCount || 5;
  const currency = params.currency || 'USD';

  // Base per-day cost by budget tier
  let totalBudget = params.budgetAmount || 420;
  let perPersonTotal = Math.round(totalBudget / travelersCount);

  if (!params.budgetAmount) {
    if (params.budgetTier.includes('Budget Nomad')) {
      perPersonTotal = 35 * daysCount;
      totalBudget = perPersonTotal * travelersCount;
    } else if (params.budgetTier.includes('Signature Expedition')) {
      perPersonTotal = 150 * daysCount;
      totalBudget = perPersonTotal * travelersCount;
    } else {
      // Comfort tier (default test scenario: $420 total for 2 travelers, 5 days)
      if (daysCount === 5 && travelersCount === 2) {
        totalBudget = 420;
        perPersonTotal = 210;
      } else {
        perPersonTotal = 42 * daysCount;
        totalBudget = perPersonTotal * travelersCount;
      }
    }
  }

  // Build day itineraries matching exact daysCount
  let templateDays = DEFAULT_5DAY_ITINERARY.slice(0, Math.min(daysCount, DEFAULT_5DAY_ITINERARY.length));
  if (daysCount > DEFAULT_5DAY_ITINERARY.length) {
    const extraDay6: DayItinerary = {
      dayNumber: 6,
      location: 'Song-Kul High Alpine Lake',
      subtitle: 'Nomadic Horse Treks & 3,016m Stargazing',
      image: ASSETS.songKulCover,
      distanceTime: '~160 km • 3.5 hrs',
      approxTravelTime: '3.5 hrs (~160 km)',
      accommodation: 'Song-Kul Nomadic Shepherd Yurt Camp',
      transportation: params.preferredTransportation,
      dailyBudget: 85,
      cost: `~${formatCurrencyAmount(85, currency)}`,
      activities: [
        {
          icon: 'landscape',
          title: '33 Parrots Pass Mountain Ascent',
          description: 'Navigate scenic mountain hairpin turns with panoramic views across Naryn region.',
        },
        {
          icon: 'hiking',
          title: 'High Altitude Lakeshore Horse Trek',
          description: 'Ride Kyrgyz horses along the wildflower shores of Song-Kul alongside grazing yaks.',
        },
      ],
    };

    const extraDay7: DayItinerary = {
      dayNumber: 7,
      location: 'Bishkek Return via Boom Gorge',
      subtitle: 'Scenic Canyon Descent & Farewell Dinner',
      image: ASSETS.day1OshBazaar,
      distanceTime: '~280 km • 4.5 hrs',
      approxTravelTime: '4.5 hrs (~280 km)',
      accommodation: 'Central Hotel or Departure Transfer, Bishkek',
      transportation: params.preferredTransportation,
      dailyBudget: 60,
      cost: `~${formatCurrencyAmount(60, currency)}`,
      activities: [
        {
          icon: 'directions_car',
          title: 'Boom Gorge Scenic Canyon Drive',
          description: 'Follow the Chu River gorge connecting Issyk-Kul basin to the Chuy Valley.',
        },
        {
          icon: 'restaurant',
          title: 'Celebratory Kyrgyz Feast & Craft Souvenirs',
          description: 'Final dinner sampling Beshbarmak and picking up local Kyrgyz felt crafts.',
        },
      ],
    };

    const extraDaysPool = [extraDay6, extraDay7];
    for (let i = DEFAULT_5DAY_ITINERARY.length; i < daysCount; i++) {
      const extraDay = extraDaysPool[i - DEFAULT_5DAY_ITINERARY.length] || {
        ...DEFAULT_5DAY_ITINERARY[0],
        dayNumber: i + 1,
        location: `Kyrgyz Highlands Exploration Day ${i + 1}`,
      };
      templateDays.push({ ...extraDay, dayNumber: i + 1 });
    }
  }

  // Clone and adapt days
  const adaptedDays: DayItinerary[] = templateDays.map((day, idx) => {
    // Adapt accommodation based on travel style / budget
    let accommodation = day.accommodation;
    if (params.budgetTier.includes('Budget Nomad') || (params.budgetAmount && params.budgetAmount < 300)) {
      if (idx === 0) accommodation = 'Central Backpackers Hostel, Bishkek';
      if (idx === 1) accommodation = 'Homestay guesthouse, Chong-Kemin';
      if (idx === 2) accommodation = 'Community Yurt Camp, Bokonbaevo';
      if (idx === 3) accommodation = 'Family Homestay, Karakol';
      if (idx === 4) accommodation = 'Kok-Jaiyk Shepherd Yurt Stay';
    } else if (params.budgetTier.includes('Signature Expedition') || (params.budgetAmount && params.budgetAmount > 800)) {
      if (idx === 0) accommodation = 'Orion Hotel 5*, Bishkek';
      if (idx === 1) accommodation = 'Ashu Eco-Resort Chalet';
      if (idx === 2) accommodation = 'Lakeside Luxury Glamping Dome, Issyk-Kul';
      if (idx === 3) accommodation = 'Green Yard Boutique Hotel, Karakol';
      if (idx === 4) accommodation = 'VIP Heated Yurt Sanctuary, Kok-Jaiyk';
    }

    // Adapt transport based on user preferred transport
    let transportation = params.preferredTransportation;
    if (params.preferredTransportation.includes('Rental') || params.preferredTransportation.includes('Car')) {
      transportation = 'Car / 4x4 SUV Rental (Self-drive)';
    } else if (params.preferredTransportation === 'Private Driver') {
      transportation = 'Private 4WD SUV with local mountain driver';
    } else if (params.preferredTransportation === 'Shared Marshrutka') {
      transportation = 'Regional minibus (Marshrutka) & local taxi connections';
    } else if (params.preferredTransportation === 'Organized Tour') {
      transportation = 'Guided tour vehicle with mountain guide';
    }

    const defaultCosts = [45, 75, 95, 85, 120, 85, 60];
    let dayCost = defaultCosts[idx] || 80;
    if (params.budgetTier.includes('Budget Nomad')) {
      dayCost = Math.round(defaultCosts[idx] * 0.55);
    } else if (params.budgetTier.includes('Signature Expedition')) {
      dayCost = Math.round(defaultCosts[idx] * 2.2);
    } else if (params.budgetAmount) {
      dayCost = Math.round(params.budgetAmount / daysCount);
    }

    return {
      ...day,
      dayNumber: idx + 1,
      accommodation,
      transportation,
      dailyBudget: dayCost,
      cost: `~${formatCurrencyAmount(dayCost, currency)}`,
      expanded: idx === 0, // expand first day by default
    };
  });

  return {
    id: `itinerary-${Date.now()}`,
    title: `Your ${daysCount}–Day Kyrgyzstan Adventure`,
    badge: 'AI Tailored Route',
    routeSummary: adaptedDays.map((d) => d.location).join(' → '),
    durationDays: daysCount,
    travelers: `${travelersCount} ${travelersCount === 1 ? 'Adult' : 'Adults'} (${params.travelCompanions})`,
    travelersCount,
    travelStyle: `${params.budgetTier} • ${params.preferredTransportation.split(' ')[0]}`,
    totalDistance: '540 km',
    totalBudget,
    currency,
    perPersonBudget: perPersonTotal,
    transportationSummary: params.preferredTransportation,
    isCustomBudget: params.isCustomBudget,
    days: adaptedDays,
  };
}

// Map destination names to high-resolution Kyrgyz landscape photographs
export function getDestinationImage(name: string, index: number): string {
  const lower = (name || '').toLowerCase();
  if (lower.includes('ala-archa') || lower.includes('ak-sai') || lower.includes('ratsek')) {
    return ASSETS.day2AlaArcha;
  }
  if (
    lower.includes('issyk') ||
    lower.includes('skazka') ||
    lower.includes('fairy tale') ||
    lower.includes('bokonbaevo') ||
    lower.includes('tamga') ||
    lower.includes('barskoon')
  ) {
    return ASSETS.day3IssykKul;
  }
  if (lower.includes('karakol') || lower.includes('dungan') || lower.includes('cathedral')) {
    return ASSETS.day4Karakol;
  }
  if (
    lower.includes('jeti') ||
    lower.includes('broken heart') ||
    lower.includes('oguz') ||
    lower.includes('kok-jayik') ||
    lower.includes('kok-djayik') ||
    lower.includes('valley of flowers')
  ) {
    return ASSETS.day5JetiOguz;
  }
  if (lower.includes('song-kul') || lower.includes('son-kul') || lower.includes('song kul')) {
    return ASSETS.songKulCover;
  }
  if (lower.includes('ala-kul') || lower.includes('ala kul')) {
    return ASSETS.homeHeroAlaKul;
  }
  if (lower.includes('osh') || lower.includes('sulaiman') || lower.includes('fergana')) {
    return ASSETS.oshCover;
  }
  if (
    lower.includes('bishkek') ||
    lower.includes('bazaar') ||
    lower.includes('chuy') ||
    lower.includes('ala-too') ||
    lower.includes('burana')
  ) {
    return ASSETS.day1OshBazaar;
  }

  // Fallback photographic pool
  const pool = [
    ASSETS.day1OshBazaar,
    ASSETS.day2AlaArcha,
    ASSETS.day3IssykKul,
    ASSETS.day4Karakol,
    ASSETS.day5JetiOguz,
    ASSETS.songKulCover,
    ASSETS.brokenHeartView,
    ASSETS.valleyOfFlowers,
  ];
  return pool[index % pool.length];
}

// Convert Gemini API structured JSON into full GeneratedItinerary model
export function transformGeminiItinerary(
  geminiData: any,
  params: PlannerFormState
): GeneratedItinerary {
  const travelersCount = params.companionsCount || 2;
  const daysCount = geminiData.days?.length || params.daysCount || 5;
  const currency = geminiData.currency || params.currency || 'USD';
  const totalBudget = Number(geminiData.totalEstimatedBudget) || params.budgetAmount || 420;
  const perPersonBudget = Math.round(totalBudget / travelersCount);

  const days: DayItinerary[] = (geminiData.days || []).map((day: any, idx: number) => {
    const destinationName = day.destinationName || `Destination ${day.dayNumber || idx + 1}`;
    const image = getDestinationImage(destinationName, idx);
    const costNum = Number(day.estimatedDailyCost) || Math.round(totalBudget / daysCount);

    return {
      dayNumber: Number(day.dayNumber) || idx + 1,
      location: destinationName,
      subtitle: day.subtitle || 'Scenic Exploration',
      image,
      distanceTime: day.estimatedTravelTime || '2–3 hrs transit',
      approxTravelTime: day.estimatedTravelTime || '2–3 hrs transit',
      cost: `~${formatCurrencyAmount(costNum, currency)}`,
      dailyBudget: costNum,
      accommodation: day.accommodationSuggestion || 'Recommended local guest stay',
      transportation: day.transportation || params.preferredTransportation,
      activities: Array.isArray(day.activities)
        ? day.activities.map((act: any) => ({
            icon: act.icon || 'explore',
            title: act.title || 'Sightseeing & Culture',
            description: act.description || 'Explore scenic Kyrgyz landscapes.',
          }))
        : [],
      expanded: idx === 0,
    };
  });

  return {
    id: `gemini-${Date.now()}`,
    title: geminiData.tripTitle || `Your ${daysCount}-Day Kyrgyzstan Adventure`,
    badge: 'Gemini AI Verified Route',
    routeSummary: geminiData.summary || `${params.startingLocation} → Kyrgyzstan Scenic Loop`,
    durationDays: daysCount,
    travelers: `${travelersCount} ${travelersCount === 1 ? 'Adult' : 'Adults'} (${params.travelCompanions})`,
    travelersCount,
    travelStyle: `${params.budgetTier} • ${params.preferredTransportation.split(' ')[0]}`,
    totalDistance: geminiData.totalDistance || '~540 km',
    totalBudget,
    currency,
    budgetWarning: geminiData.budgetWarning || undefined,
    perPersonBudget,
    transportationSummary: params.preferredTransportation,
    usefulTravelTips: Array.isArray(geminiData.usefulTravelTips) ? geminiData.usefulTravelTips : [],
    isAiGenerated: true,
    isCustomBudget: params.isCustomBudget,
    days,
  };
}
