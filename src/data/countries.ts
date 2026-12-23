import { AppLang } from '../context/PreferencesContext';
import { CurrencyCode, ListingPlan, PricePeriod } from '../types/rise';

export interface CountryMeta {
  code: string; // ISO alpha-2 e.g. 'DZ', 'MA'
  nameEn: string;
  nameFr: string;
  nameAr: string;
  aliases: string[];
  flag: string;
  currency: CurrencyCode;
  currencySymbol: string;
  currencySymbolAr: string;
  currencyNameFr: string;
  currencyNameAr: string;
  currencyNameEn: string;
  /** Conversion multiplier from 1 DZD to this currency (approx market reference) */
  rateFromDzd: number;
  center: [number, number];
  zoom: number;
  maxBudget: number;
  budgetStep: number;
  hasCentimes: boolean;
  defaultCity: string;
  defaultAddress: string;
  phonePrefix: string;
}

export const WORLD_COUNTRIES: CountryMeta[] = [
  {
    code: 'DZ',
    nameEn: 'Algeria',
    nameFr: 'Algérie',
    nameAr: 'الجزائر',
    aliases: ['algeria', 'algérie', 'algerie', 'dz', 'الجزائر'],
    flag: '🇩🇿',
    currency: 'DZD',
    currencySymbol: 'DA',
    currencySymbolAr: 'دج',
    currencyNameFr: 'Dinar algérien',
    currencyNameAr: 'دينار جزائري',
    currencyNameEn: 'Algerian Dinar',
    rateFromDzd: 1,
    center: [36.35, 3.05],
    zoom: 6,
    maxBudget: 200_000_000,
    budgetStep: 500_000,
    hasCentimes: true,
    defaultCity: 'Algiers',
    defaultAddress: 'Hydra',
    phonePrefix: '+213',
  },
  {
    code: 'MA',
    nameEn: 'Morocco',
    nameFr: 'Maroc',
    nameAr: 'المغرب',
    aliases: ['morocco', 'maroc', 'ma', 'المغرب', 'marruecos'],
    flag: '🇲🇦',
    currency: 'MAD',
    currencySymbol: 'DH',
    currencySymbolAr: 'د.م',
    currencyNameFr: 'Dirham marocain',
    currencyNameAr: 'درهم مغربي',
    currencyNameEn: 'Moroccan Dirham',
    rateFromDzd: 0.074,
    center: [33.2, -6.8],
    zoom: 6,
    maxBudget: 20_000_000,
    budgetStep: 100_000,
    hasCentimes: false,
    defaultCity: 'Casablanca',
    defaultAddress: 'Ain Diab',
    phonePrefix: '+212',
  },
  {
    code: 'TN',
    nameEn: 'Tunisia',
    nameFr: 'Tunisie',
    nameAr: 'تونس',
    aliases: ['tunisia', 'tunisie', 'tn', 'تونس'],
    flag: '🇹🇳',
    currency: 'TND',
    currencySymbol: 'DT',
    currencySymbolAr: 'د.ت',
    currencyNameFr: 'Dinar tunisien',
    currencyNameAr: 'دينار تونسي',
    currencyNameEn: 'Tunisian Dinar',
    rateFromDzd: 0.023,
    center: [36.6, 10.2],
    zoom: 7,
    maxBudget: 5_000_000,
    budgetStep: 50_000,
    hasCentimes: false,
    defaultCity: 'Tunis',
    defaultAddress: 'Les Berges du Lac',
    phonePrefix: '+216',
  },
  {
    code: 'FR',
    nameEn: 'France',
    nameFr: 'France',
    nameAr: 'فرنسا',
    aliases: ['france', 'fr', 'فرنسا'],
    flag: '🇫🇷',
    currency: 'EUR',
    currencySymbol: '€',
    currencySymbolAr: '€',
    currencyNameFr: 'Euro',
    currencyNameAr: 'يورو',
    currencyNameEn: 'Euro',
    rateFromDzd: 0.0069,
    center: [46.2, 2.5],
    zoom: 5,
    maxBudget: 5_000_000,
    budgetStep: 50_000,
    hasCentimes: false,
    defaultCity: 'Paris',
    defaultAddress: '16e Arrondissement',
    phonePrefix: '+33',
  },
  {
    code: 'ES',
    nameEn: 'Spain',
    nameFr: 'Espagne',
    nameAr: 'إسبانيا',
    aliases: ['spain', 'espagne', 'españa', 'es', 'إسبانيا'],
    flag: '🇪🇸',
    currency: 'EUR',
    currencySymbol: '€',
    currencySymbolAr: '€',
    currencyNameFr: 'Euro',
    currencyNameAr: 'يورو',
    currencyNameEn: 'Euro',
    rateFromDzd: 0.0069,
    center: [39.5, -2.5],
    zoom: 5,
    maxBudget: 5_000_000,
    budgetStep: 50_000,
    hasCentimes: false,
    defaultCity: 'Barcelona',
    defaultAddress: 'Eixample',
    phonePrefix: '+34',
  },
  {
    code: 'AE',
    nameEn: 'UAE',
    nameFr: 'Émirats arabes unis',
    nameAr: 'الإمارات',
    aliases: ['uae', 'emirates', 'émirats', 'emirats', 'dubai', 'ae', 'الإمارات', 'دبي'],
    flag: '🇦🇪',
    currency: 'AED',
    currencySymbol: 'AED',
    currencySymbolAr: 'د.إ',
    currencyNameFr: 'Dirham émirati',
    currencyNameAr: 'درهم إماراتي',
    currencyNameEn: 'UAE Dirham',
    rateFromDzd: 0.027,
    center: [25.12, 55.22],
    zoom: 10,
    maxBudget: 20_000_000,
    budgetStep: 100_000,
    hasCentimes: false,
    defaultCity: 'Dubai',
    defaultAddress: 'Dubai Marina',
    phonePrefix: '+971',
  },
  {
    code: 'SA',
    nameEn: 'Saudi Arabia',
    nameFr: 'Arabie saoudite',
    nameAr: 'السعودية',
    aliases: ['saudi', 'saudi arabia', 'arabie saoudite', 'sa', 'السعودية'],
    flag: '🇸🇦',
    currency: 'SAR',
    currencySymbol: 'SAR',
    currencySymbolAr: 'ر.س',
    currencyNameFr: 'Riyal saoudien',
    currencyNameAr: 'ريال سعودي',
    currencyNameEn: 'Saudi Riyal',
    rateFromDzd: 0.028,
    center: [23.8, 42.5],
    zoom: 5,
    maxBudget: 15_000_000,
    budgetStep: 100_000,
    hasCentimes: false,
    defaultCity: 'Riyadh',
    defaultAddress: 'Al Malqa',
    phonePrefix: '+966',
  },
  {
    code: 'TR',
    nameEn: 'Turkey',
    nameFr: 'Turquie',
    nameAr: 'تركيا',
    aliases: ['turkey', 'turquie', 'türkiye', 'tr', 'تركيا'],
    flag: '🇹🇷',
    currency: 'TRY',
    currencySymbol: '₺',
    currencySymbolAr: '₺',
    currencyNameFr: 'Livre turque',
    currencyNameAr: 'ليرة تركية',
    currencyNameEn: 'Turkish Lira',
    rateFromDzd: 0.25,
    center: [39.2, 29.8],
    zoom: 5,
    maxBudget: 50_000_000,
    budgetStep: 500_000,
    hasCentimes: false,
    defaultCity: 'Istanbul',
    defaultAddress: 'Beşiktaş',
    phonePrefix: '+90',
  },
  {
    code: 'GB',
    nameEn: 'United Kingdom',
    nameFr: 'Royaume-Uni',
    nameAr: 'بريطانيا',
    aliases: ['uk', 'united kingdom', 'royaume-uni', 'britain', 'gb', 'london', 'بريطانيا'],
    flag: '🇬🇧',
    currency: 'GBP',
    currencySymbol: '£',
    currencySymbolAr: '£',
    currencyNameFr: 'Livre sterling',
    currencyNameAr: 'جنيه إسترليني',
    currencyNameEn: 'British Pound',
    rateFromDzd: 0.0055,
    center: [51.5072, -0.1276],
    zoom: 9,
    maxBudget: 5_000_000,
    budgetStep: 50_000,
    hasCentimes: false,
    defaultCity: 'London',
    defaultAddress: 'Kensington',
    phonePrefix: '+44',
  },
  {
    code: 'US',
    nameEn: 'United States',
    nameFr: 'États-Unis',
    nameAr: 'الولايات المتحدة',
    aliases: ['us', 'usa', 'united states', 'états-unis', 'etats-unis', 'america', 'الولايات المتحدة'],
    flag: '🇺🇸',
    currency: 'USD',
    currencySymbol: '$',
    currencySymbolAr: '$',
    currencyNameFr: 'Dollar américain',
    currencyNameAr: 'دولار أمريكي',
    currencyNameEn: 'US Dollar',
    rateFromDzd: 0.0074,
    center: [33.5, -78.0],
    zoom: 4,
    maxBudget: 6_000_000,
    budgetStep: 50_000,
    hasCentimes: false,
    defaultCity: 'Miami',
    defaultAddress: 'Brickell Avenue',
    phonePrefix: '+1',
  },
];

export const DEFAULT_COUNTRY_CODE = 'ALL';
export const WORLD_MAP_CENTER: [number, number] = [33.0, 8.0];
export const WORLD_MAP_ZOOM = 2;

export function getCountryMeta(codeOrName?: string | null): CountryMeta {
  if (!codeOrName) return WORLD_COUNTRIES[0];
  const q = codeOrName.trim().toLowerCase();
  const found = WORLD_COUNTRIES.find(
    (c) =>
      c.code.toLowerCase() === q ||
      c.nameEn.toLowerCase() === q ||
      c.nameFr.toLowerCase() === q ||
      c.nameAr === codeOrName.trim() ||
      c.aliases.includes(q)
  );
  return found || WORLD_COUNTRIES[0];
}

export function getCountryMetaByCurrency(currency?: CurrencyCode): CountryMeta {
  if (!currency) return WORLD_COUNTRIES[0];
  return WORLD_COUNTRIES.find((c) => c.currency === currency) || WORLD_COUNTRIES[0];
}

export function getLocalizedCountryName(countryOrCode: string, lang: AppLang): string {
  const c = getCountryMeta(countryOrCode);
  if (lang === 'ar') return c.nameAr;
  if (lang === 'fr') return c.nameFr;
  return c.nameEn;
}

export function getCurrencyDisplaySymbol(currency: CurrencyCode, lang: AppLang): string {
  const meta = getCountryMetaByCurrency(currency);
  return lang === 'ar' ? meta.currencySymbolAr : meta.currencySymbol;
}

export function getLocalizedCurrencyName(currency: CurrencyCode, lang: AppLang): string {
  const meta = getCountryMetaByCurrency(currency);
  if (lang === 'ar') return meta.currencyNameAr;
  if (lang === 'fr') return meta.currencyNameFr;
  return meta.currencyNameEn;
}

export function inferCurrencyFromCountry(countryName?: string): CurrencyCode {
  return getCountryMeta(countryName).currency;
}

/** Convert an amount between any two currencies using DZD as the pivot */
export function convertCurrency(amount: number, from: CurrencyCode, to: CurrencyCode): number {
  if (from === to) return amount;
  const fromMeta = getCountryMetaByCurrency(from);
  const toMeta = getCountryMetaByCurrency(to);
  const inDzd = amount / fromMeta.rateFromDzd;
  return inDzd * toMeta.rateFromDzd;
}

export function convertFromDzd(amountDzd: number, targetCountryCode: string): number {
  if (targetCountryCode === 'ALL' || targetCountryCode === 'DZ') return amountDzd;
  const meta = getCountryMeta(targetCountryCode);
  const raw = amountDzd * meta.rateFromDzd;
  if (raw >= 100) return Math.round(raw);
  return Math.round(raw * 10) / 10;
}

const CITY_AR_MAP: Record<string, string> = {
  // Algeria
  Algiers: 'الجزائر العاصمة',
  Oran: 'وهران',
  Constantine: 'قسنطينة',
  Annaba: 'عنابة',
  'Béjaïa': 'بجاية',
  'Sétif': 'سطيف',
  'Tizi Ouzou': 'تيزي وزو',
  Tlemcen: 'تلمسان',
  Tipaza: 'تيبازة',
  Blida: 'البليدة',
  // Morocco
  Casablanca: 'الدار البيضاء',
  Marrakech: 'مراكش',
  Rabat: 'الرباط',
  Tangier: 'طنجة',
  Agadir: 'أكادير',
  // Tunisia
  Tunis: 'تونس العاصمة',
  Hammamet: 'الحمامات',
  Sousse: 'سوسة',
  // Europe
  Paris: 'باريس',
  Marseille: 'مرسيليا',
  Nice: 'نيس',
  Lyon: 'ليون',
  Barcelona: 'برشلونة',
  Marbella: 'ماربيا',
  Madrid: 'مدريد',
  London: 'لندن',
  // Gulf & Turkey
  Dubai: 'دبي',
  'Abu Dhabi': 'أبوظبي',
  Riyadh: 'الرياض',
  Jeddah: 'جدة',
  Istanbul: 'إسطنبول',
  Antalya: 'أنطاليا',
  // USA
  Miami: 'ميامي',
  'New York': 'نيويورك',
};

export function getCityLabel(city: string, lang: AppLang): string {
  if (lang !== 'ar') return city;
  return CITY_AR_MAP[city] || city;
}

export function formatCurrencyAmount(
  amount: number,
  currency: CurrencyCode,
  lang: AppLang
): string {
  const rounded = amount >= 100 ? Math.round(amount) : Math.round(amount * 10) / 10;
  const locale = lang === 'fr' ? 'fr-FR' : lang === 'ar' ? 'ar-EG' : 'en-US';
  const num = rounded.toLocaleString(locale, {
    maximumFractionDigits: rounded < 100 ? 1 : 0,
  });

  if (currency === 'USD') return `$${num}`;
  if (currency === 'GBP') return `£${num}`;
  if (currency === 'EUR') return lang === 'en' ? `€${num}` : `${num} €`;
  const sym = getCurrencyDisplaySymbol(currency, lang);
  return `${num} ${sym}`;
}

export function formatLocalPrice(
  amount: number,
  currency: CurrencyCode,
  period: PricePeriod,
  lang: AppLang
): string {
  const base = formatCurrencyAmount(amount, currency, lang);
  const unitNight = lang === 'fr' ? '/ nuit' : lang === 'ar' ? '/ ليلة' : '/ night';
  const unitMonth = lang === 'fr' ? '/ mois' : lang === 'ar' ? '/ شهر' : '/ mo';
  if (period === 'night') return `${base} ${unitNight}`;
  if (period === 'month') return `${base} ${unitMonth}`;
  return base;
}

export function formatLocalShort(
  amount: number,
  currency: CurrencyCode,
  lang: AppLang
): string {
  // Special Algerian Milliards/Millions convention
  if (currency === 'DZD') {
    if (amount >= 10_000_000) {
      const m = amount / 10_000_000;
      const val = m >= 10 ? Math.round(m) : Number(m.toFixed(1));
      return lang === 'ar' ? `${val} مليار` : `${val} Mrd`;
    }
    if (amount >= 1_000_000) {
      const millions = Math.round(amount / 10_000);
      return lang === 'ar' ? `${millions} م` : `${millions} M`;
    }
    if (amount >= 1_000) return `${Math.round(amount / 1_000)}k DA`;
    return `${amount} DA`;
  }

  const sym = getCurrencyDisplaySymbol(currency, lang);
  const fmtCompact = (val: number, suffix: string) => {
    const clean = val >= 10 ? Math.round(val).toString() : val.toFixed(1).replace(/\.0$/, '');
    if (currency === 'USD') return `$${clean}${suffix}`;
    if (currency === 'GBP') return `£${clean}${suffix}`;
    if (currency === 'EUR') return `${clean}${suffix}€`;
    return `${clean}${suffix} ${sym}`;
  };

  if (amount >= 1_000_000) return fmtCompact(amount / 1_000_000, 'M');
  if (amount >= 1_000) return fmtCompact(amount / 1_000, 'k');
  return formatCurrencyAmount(amount, currency, lang);
}

/** Algerian centimes equivalent strictly for Algerian DZD sales */
export function formatCentimesForCurrency(
  amount: number,
  currency: CurrencyCode,
  lang: AppLang
): string {
  if (currency !== 'DZD') return '';
  if (amount >= 10_000_000) {
    const milliards = amount / 10_000_000;
    const formatted = Number.isInteger(milliards)
      ? String(milliards)
      : milliards.toFixed(2).replace(/\.?0+$/, '');
    if (lang === 'ar') return `${formatted} مليار سنتيم`;
    if (lang === 'fr') return `${formatted} Milliards centimes`;
    return `${formatted}B centimes`;
  }
  if (amount >= 10_000) {
    const millions = Math.round(amount / 10_000);
    if (lang === 'ar') return `${millions} مليون سنتيم`;
    if (lang === 'fr') return `${millions} Millions centimes`;
    return `${millions}M centimes`;
  }
  return '';
}

export const LISTING_PLANS: ListingPlan[] = [
  {
    id: 'starter',
    priceDzd: 1500,
    durationDays: 30,
    maxPhotos: 4,
    featured: false,
    nameFr: 'Essentiel',
    nameAr: 'أساسي',
    nameEn: 'Essential',
    taglineFr: 'Idéal pour publier rapidement votre bien',
    taglineAr: 'مثالي لنشر عقارك بسرعة ووضوح',
    taglineEn: 'Ideal to list your property quickly',
    featuresFr: [
      'Visible 30 jours sur la carte & recherche',
      'Jusqu’à 4 photos haute qualité',
      'Messages directs des acheteurs / locataires',
      'Prix automatique en devise locale',
    ],
    featuresAr: [
      'ظهور لمدة 30 يوماً في البحث والخريطة',
      'حتى 4 صور عالية الجودة',
      'رسائل مباشرة من المشترين والمستأجرين',
      'عرض السعر تلقائياً بالعملة المحلية',
    ],
    featuresEn: [
      '30 days live on search & world map',
      'Up to 4 high-resolution photos',
      'Direct buyer & renter messaging',
      'Automatic local currency display',
    ],
  },
  {
    id: 'pro',
    priceDzd: 2500,
    durationDays: 60,
    maxPhotos: 6,
    featured: true,
    recommended: true,
    nameFr: 'Boost Pro',
    nameAr: 'متميز برو',
    nameEn: 'Boost Pro',
    taglineFr: 'Plus de visibilité pour vendre ou louer vite',
    taglineAr: 'مشاهدات مضاعفة للبيع أو الكراء السريع',
    taglineEn: 'Higher reach to sell or rent faster',
    featuresFr: [
      'Visible 60 jours avec classement prioritaire',
      'Jusqu’à 6 photos + galerie enrichie',
      'Badge « Mis en avant » sur les cartes',
      'Apparition dans les annonces à la une',
    ],
    featuresAr: [
      'ظهور لمدة 60 يوماً مع أولوية في الترتيب',
      'حتى 6 صور مع معرض تفاعلي كامل',
      'شارة « إعلان مميز » لجذب الثقة',
      'ظهور في قسم العقارات المميزة',
    ],
    featuresEn: [
      '60 days live with priority ranking',
      'Up to 6 photos & full gallery',
      'Featured badge on listing cards',
      'Included in Featured carousel',
    ],
  },
  {
    id: 'premium',
    priceDzd: 4000,
    durationDays: 90,
    maxPhotos: 8,
    featured: true,
    nameFr: 'Premium VIP',
    nameAr: 'حصري VIP',
    nameEn: 'Premium VIP',
    taglineFr: 'Exposition maximale en Algérie et à l’international',
    taglineAr: 'أقصى انتشار في الجزائر وحول العالم',
    taglineEn: 'Maximum exposure locally & worldwide',
    featuresFr: [
      'Visible 90 jours en tête de carte mondiale',
      'Jusqu’à 8 photos haute résolution',
      'Position #1 dans le carrousel d’accueil',
      'Support prioritaire & alertes instantanées',
    ],
    featuresAr: [
      'ظهور لمدة 90 يوماً في صدارة الخريطة العالمية',
      'حتى 8 صور عالية الدقة',
      'المركز الأول في واجهة الرئيسية',
      'دعم أولوية وإشعارات فورية للاستفسارات',
    ],
    featuresEn: [
      '90 days pinned near the top of the map',
      'Up to 8 high-resolution photos',
      'Top placement on home carousel',
      'Priority support & instant alerts',
    ],
  },
];

export function getPlanById(id?: string): ListingPlan {
  return LISTING_PLANS.find((p) => p.id === id) || LISTING_PLANS[1];
}

export function inferPlanFromFee(fee?: number): ListingPlan {
  if (fee === 4000) return LISTING_PLANS[2];
  if (fee === 2500) return LISTING_PLANS[1];
  if (fee === 1500) return LISTING_PLANS[0];
  return LISTING_PLANS[0];
}
