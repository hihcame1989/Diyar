import {
  Agent,
  Amenity,
  AppNotification,
  Conversation,
  CurrencyCode,
  Property,
  PropertyType,
  Review,
  TopLocation,
} from '../types/rise';

export const RISE_IMAGES = {
  algiersHero: '/src/assets/images/dz_algiers_bay_hero_1798060090810.jpg',
  hydraVilla: '/src/assets/images/dz_hydra_villa_1798060090965.jpg',
  oranApartment: '/src/assets/images/dz_oran_apartment_1798060093307.jpg',
  bejaiaLand: '/src/assets/images/dz_bejaia_coast_land_1798060093586.jpg',
  dubaiPenthouse: '/src/assets/images/rise_dubai_penthouse_1798058849855.jpg',
  londonTownhouse: '/src/assets/images/rise_london_townhouse_1798058852400.jpg',
  parisApartment: '/src/assets/images/rise_paris_apartment_1798058851457.jpg',
  istanbulResidence: '/src/assets/images/rise_istanbul_residence_1798058852206.jpg',
  nycLoft: '/src/assets/images/rise_nyc_loft_1798058851307.jpg',
  coastalLand: '/src/assets/images/rise_coastal_land_1798058852273.jpg',
  coastalVilla: '/src/assets/images/hero_coastal_villa_1798058549948.jpg',
  afternoonCove: '/src/assets/images/story_afternoon_cove_1798058551776.jpg',
  nightCourtyard: '/src/assets/images/story_night_courtyard_1798058551880.jpg',
  seaSuite: '/src/assets/images/suite_cliffside_sea_1798058551138.jpg',
  courtyardPool: '/src/assets/images/suite_courtyard_pool_1798058551863.jpg',
  terraceBath: '/src/assets/images/suite_terrace_bath_1798058552072.jpg',
} as const;

export const AMENITIES: Amenity[] = [
  { id: 'am-1', code: 'wifi', label: 'Fibre optique' },
  { id: 'am-2', code: 'pool', label: 'Piscine privée' },
  { id: 'am-3', code: 'parking', label: 'Garage / Box' },
  { id: 'am-4', code: 'ac', label: 'Climatisation' },
  { id: 'am-5', code: 'heating', label: 'Chauffage central' },
  { id: 'am-6', code: 'elevator', label: 'Ascenseur' },
  { id: 'am-7', code: 'garden', label: 'Jardin clos' },
  { id: 'am-8', code: 'terrace', label: 'Terrasse' },
  { id: 'am-9', code: 'concierge', label: 'Gardiennage 24h' },
];

export const TOP_LOCATIONS: TopLocation[] = [
  // Algeria
  { id: 'loc-algiers', city: 'Algiers', country: 'Algeria', countryCode: 'DZ', lat: 36.7538, lng: 3.0588, image: RISE_IMAGES.algiersHero, description: 'Hydra, El Biar, Cheraga & Sidi Fredj.' },
  { id: 'loc-oran', city: 'Oran', country: 'Algeria', countryCode: 'DZ', lat: 35.6971, lng: -0.6308, image: RISE_IMAGES.oranApartment, description: 'Canastel, Bir El Djir & Front de Mer.' },
  { id: 'loc-bejaia', city: 'Béjaïa', country: 'Algeria', countryCode: 'DZ', lat: 36.7525, lng: 5.0556, image: RISE_IMAGES.bejaiaLand, description: 'Tichy, Aokas & Sidi Ahmed.' },
  { id: 'loc-constantine', city: 'Constantine', country: 'Algeria', countryCode: 'DZ', lat: 36.365, lng: 6.6147, image: RISE_IMAGES.istanbulResidence, description: 'Zouaghi Slimane & Bellevue.' },
  { id: 'loc-annaba', city: 'Annaba', country: 'Algeria', countryCode: 'DZ', lat: 36.9, lng: 7.7667, image: RISE_IMAGES.seaSuite, description: 'Seraïdi, Chapuis & Sidi Achour.' },
  { id: 'loc-setif', city: 'Sétif', country: 'Algeria', countryCode: 'DZ', lat: 36.1911, lng: 5.4137, image: RISE_IMAGES.parisApartment, description: 'El Hidhab & Centre-Ville.' },
  { id: 'loc-tizi', city: 'Tizi Ouzou', country: 'Algeria', countryCode: 'DZ', lat: 36.7169, lng: 4.0497, image: RISE_IMAGES.londonTownhouse, description: 'Nouvelle Ville & Tigzirt.' },
  { id: 'loc-tlemcen', city: 'Tlemcen', country: 'Algeria', countryCode: 'DZ', lat: 34.8783, lng: -1.315, image: RISE_IMAGES.nightCourtyard, description: 'Kiffane, Mansourah & Imama.' },
  { id: 'loc-tipaza', city: 'Tipaza', country: 'Algeria', countryCode: 'DZ', lat: 36.5897, lng: 2.4475, image: RISE_IMAGES.hydraVilla, description: 'Koléa, Bouharoun & Cherchell.' },
  { id: 'loc-blida', city: 'Blida', country: 'Algeria', countryCode: 'DZ', lat: 36.47, lng: 2.83, image: RISE_IMAGES.courtyardPool, description: 'Boufarik, Ouled Yaich & Beni Mered.' },
  // Morocco
  { id: 'loc-casablanca', city: 'Casablanca', country: 'Morocco', countryCode: 'MA', lat: 33.5731, lng: -7.5898, image: RISE_IMAGES.dubaiPenthouse, description: 'Anfa, Ain Diab & Californie.' },
  { id: 'loc-marrakech', city: 'Marrakech', country: 'Morocco', countryCode: 'MA', lat: 31.6295, lng: -7.9811, image: RISE_IMAGES.courtyardPool, description: 'Palmeraie, Hivernage & Guéliz.' },
  { id: 'loc-rabat', city: 'Rabat', country: 'Morocco', countryCode: 'MA', lat: 34.0209, lng: -6.8416, image: RISE_IMAGES.parisApartment, description: 'Souissi, Agdal & Hay Riad.' },
  { id: 'loc-tangier', city: 'Tangier', country: 'Morocco', countryCode: 'MA', lat: 35.7595, lng: -5.834, image: RISE_IMAGES.coastalVilla, description: 'Cap Spartel & Malabata.' },
  // Tunisia
  { id: 'loc-tunis', city: 'Tunis', country: 'Tunisia', countryCode: 'TN', lat: 36.8065, lng: 10.1815, image: RISE_IMAGES.seaSuite, description: 'Les Berges du Lac & La Marsa.' },
  { id: 'loc-hammamet', city: 'Hammamet', country: 'Tunisia', countryCode: 'TN', lat: 36.4, lng: 10.6167, image: RISE_IMAGES.afternoonCove, description: 'Yasmine & Hammamet Nord.' },
  // Europe
  { id: 'loc-paris', city: 'Paris', country: 'France', countryCode: 'FR', lat: 48.8566, lng: 2.3522, image: RISE_IMAGES.parisApartment, description: '16e, Le Marais & Champs-Élysées.' },
  { id: 'loc-nice', city: 'Nice', country: 'France', countryCode: 'FR', lat: 43.7102, lng: 7.262, image: RISE_IMAGES.coastalVilla, description: 'Mont Boron & Promenade.' },
  { id: 'loc-barcelona', city: 'Barcelona', country: 'Spain', countryCode: 'ES', lat: 41.3851, lng: 2.1734, image: RISE_IMAGES.terraceBath, description: 'Eixample & Barceloneta.' },
  { id: 'loc-london', city: 'London', country: 'United Kingdom', countryCode: 'GB', lat: 51.5072, lng: -0.1276, image: RISE_IMAGES.londonTownhouse, description: 'Kensington & Canary Wharf.' },
  // Middle East & Turkey
  { id: 'loc-dubai', city: 'Dubai', country: 'UAE', countryCode: 'AE', lat: 25.2048, lng: 55.2708, image: RISE_IMAGES.dubaiPenthouse, description: 'Marina, Palm Jumeirah & Downtown.' },
  { id: 'loc-riyadh', city: 'Riyadh', country: 'Saudi Arabia', countryCode: 'SA', lat: 24.7136, lng: 46.6753, image: RISE_IMAGES.hydraVilla, description: 'Al Malqa & Diplomatic Quarter.' },
  { id: 'loc-istanbul', city: 'Istanbul', country: 'Turkey', countryCode: 'TR', lat: 41.0082, lng: 28.9784, image: RISE_IMAGES.istanbulResidence, description: 'Beşiktaş, Bosphorus & Kadıköy.' },
  // North America
  { id: 'loc-miami', city: 'Miami', country: 'United States', countryCode: 'US', lat: 25.7617, lng: -80.1918, image: RISE_IMAGES.nycLoft, description: 'Brickell & Coral Gables.' },
  { id: 'loc-nyc', city: 'New York', country: 'United States', countryCode: 'US', lat: 40.7128, lng: -74.006, image: RISE_IMAGES.nycLoft, description: 'SoHo & Midtown Manhattan.' },
];

export const SEED_AGENTS: Agent[] = [
  { id: 'ag-1', fullName: 'Karim Benali', title: 'Agence Hydra Premium', city: 'Algiers', country: 'Algeria', initials: 'KB', accentBg: '#0F6A52', phone: '+213 550 14 28 90', email: 'karim@diyar.immo', ratingAvg: 4.95, reviewCount: 48, listingCount: 9 },
  { id: 'ag-2', fullName: 'Amira Ziani', title: 'Oran Riviera Immo', city: 'Oran', country: 'Algeria', initials: 'AZ', accentBg: '#1D4ED8', phone: '+213 661 88 20 14', email: 'amira@diyar.immo', ratingAvg: 4.92, reviewCount: 36, listingCount: 7 },
  { id: 'ag-3', fullName: 'Sofiane Khelifi', title: 'Conseiller Kabylie', city: 'Béjaïa', country: 'Algeria', initials: 'SK', accentBg: '#0E7490', phone: '+213 770 43 11 05', email: 'sofiane@diyar.immo', ratingAvg: 4.9, reviewCount: 29, listingCount: 6 },
  { id: 'ag-4', fullName: 'Youssef El Fassi', title: 'Atlas Estates Maroc', city: 'Casablanca', country: 'Morocco', initials: 'YF', accentBg: '#B45309', phone: '+212 661 30 74 12', email: 'youssef@diyar.ma', ratingAvg: 4.94, reviewCount: 42, listingCount: 8 },
  { id: 'ag-5', fullName: 'Salma Bennani', title: 'Palmeraie Realty', city: 'Marrakech', country: 'Morocco', initials: 'SB', accentBg: '#9D174D', phone: '+212 662 44 19 02', email: 'salma@diyar.ma', ratingAvg: 4.91, reviewCount: 31, listingCount: 6 },
  { id: 'ag-6', fullName: 'Claire Moreau', title: 'Rive Droite Paris', city: 'Paris', country: 'France', initials: 'CM', accentBg: '#334155', phone: '+33 6 48 12 90 33', email: 'claire@diyar.fr', ratingAvg: 4.9, reviewCount: 27, listingCount: 5 },
  { id: 'ag-7', fullName: 'Tariq Al Mansoor', title: 'Skyline Dubai Realty', city: 'Dubai', country: 'UAE', initials: 'TM', accentBg: '#0F766E', phone: '+971 50 772 8810', email: 'tariq@diyar.ae', ratingAvg: 4.96, reviewCount: 54, listingCount: 7 },
  { id: 'ag-8', fullName: 'Mehdi Hamidi', title: 'Sahel & Tipaza', city: 'Tipaza', country: 'Algeria', initials: 'MH', accentBg: '#065F46', phone: '+213 551 77 35 60', email: 'mehdi@diyar.immo', ratingAvg: 4.96, reviewCount: 41, listingCount: 6 },
  { id: 'ag-9', fullName: 'Emre Kaya', title: 'Bosphorus Homes', city: 'Istanbul', country: 'Turkey', initials: 'EK', accentBg: '#475569', phone: '+90 532 411 2208', email: 'emre@diyar.tr', ratingAvg: 4.88, reviewCount: 23, listingCount: 5 },
  { id: 'ag-10', fullName: 'Hannah Brooks', title: 'Kensington Living', city: 'London', country: 'United Kingdom', initials: 'HB', accentBg: '#1E293B', phone: '+44 7700 900421', email: 'hannah@diyar.uk', ratingAvg: 4.93, reviewCount: 38, listingCount: 5 },
];

const DZ_LOCATIONS = TOP_LOCATIONS.filter((l) => l.countryCode === 'DZ');

const APARTMENT_TITLES = [
  'F4 Haut Standing Hydra', 'F3 Vue Mer Canastel', 'Duplex Lumineux El Biar', 'F4 Résidence Val d’Hydra',
  'F2 Moderne Bir El Djir', 'F5 Terrasse Sidi Yahia', 'F3 Neuf Cheraga', 'F4 Vue Baie d’Alger',
  'F3 Front de Mer Annaba', 'F4 Quartier Bellevue', 'F3 Résidence Sidi Ahmed', 'F4 El Hidhab Standing',
  'F2 Cosy Centre Oran', 'F3 Dely Ibrahim Parc', 'F5 Penthouse Ben Aknoun', 'F3 Neuf Tigzirt Plage',
];

const HOUSE_TITLES = [
  'Maison R+2 El Biar', 'Duplex avec Jardin Kouba', 'Maison Familiale Ain El Turk', 'Maison R+1 Tipaza Plage',
  'Demeure Pierre Tlemcen', 'Maison Moderne Cheraga', 'Maison de Ville Blida', 'Maison R+2 Tichy',
];

const VILLA_TITLES = [
  'Villa Piscine Hydra', 'Villa Contemporaine Canastel', 'Villa Vue Mer Sidi Fredj', 'Villa R+2 Zeralda',
  'Villa Jardin Seraïdi', 'Villa Panorama Tichy',
];

const LAND_TITLES = [
  'Terrain Vue Mer Béjaïa', 'Terrain Constructible Cheraga', 'Lotissement Titre Foncier Oran', 'Terrain Plat Koléa',
  'Parcelle Résidentielle Hydra', 'Terrain Corniche Tipaza',
];

const STREETS = [
  'Chemin Poirson, Hydra', 'Boulevard de la Corniche, Oran', 'Avenue des Frères Bouadou', 'Route de Sidi Fredj',
  'Cité Zouaghi Slimane', 'Boulevard de la Révolution', 'Quartier Sidi Ahmed', 'Cité El Hidhab',
  'Route de Mansourah', 'Boulevard du Front de Mer',
];

const IMAGE_POOLS: Record<PropertyType, string[]> = {
  apartment: [
    RISE_IMAGES.oranApartment,
    RISE_IMAGES.dubaiPenthouse,
    RISE_IMAGES.parisApartment,
    RISE_IMAGES.nycLoft,
    RISE_IMAGES.seaSuite,
  ],
  house: [
    RISE_IMAGES.londonTownhouse,
    RISE_IMAGES.istanbulResidence,
    RISE_IMAGES.nightCourtyard,
    RISE_IMAGES.courtyardPool,
    RISE_IMAGES.parisApartment,
  ],
  villa: [
    RISE_IMAGES.hydraVilla,
    RISE_IMAGES.algiersHero,
    RISE_IMAGES.coastalVilla,
    RISE_IMAGES.courtyardPool,
    RISE_IMAGES.terraceBath,
  ],
  land: [
    RISE_IMAGES.bejaiaLand,
    RISE_IMAGES.coastalLand,
    RISE_IMAGES.afternoonCove,
  ],
};

function rotateImages(type: PropertyType, index: number): string[] {
  const pool = IMAGE_POOLS[type];
  const out: string[] = [];
  for (let i = 0; i < Math.min(4, pool.length); i++) {
    out.push(pool[(index + i) % pool.length]);
  }
  return out;
}

interface GlobalSpec {
  id: string;
  title: string;
  description: string;
  type: PropertyType;
  category: 'sale' | 'rent';
  price: number;
  currency: CurrencyCode;
  period: 'sale' | 'month' | 'night';
  address: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
  beds: number;
  baths: number;
  area: number;
  agentId: string;
  featured: boolean;
  planId: 'starter' | 'pro' | 'premium';
  images: string[];
  nearby: { name: string; distance: string }[];
}

const GLOBAL_SPECS: GlobalSpec[] = [
  // Morocco — Real Moroccan Dirham (MAD / DH)
  {
    id: 'prop-ma-1',
    title: 'Villa Californie avec Piscine',
    description: 'Superbe villa d’architecte située au cœur de Californie à Casablanca. Jardin paysager, piscine chauffée, marbre italien et titre foncier disponible.',
    type: 'villa',
    category: 'sale',
    price: 7_800_000,
    currency: 'MAD',
    period: 'sale',
    address: 'Rue des Jasmins, Californie',
    city: 'Casablanca',
    country: 'Morocco',
    lat: 33.5412,
    lng: -7.6194,
    beds: 5,
    baths: 4,
    area: 480,
    agentId: 'ag-4',
    featured: true,
    planId: 'premium',
    images: [RISE_IMAGES.hydraVilla, RISE_IMAGES.courtyardPool, RISE_IMAGES.terraceBath],
    nearby: [{ name: 'Morocco Mall', distance: '12 min' }, { name: 'Tramway Casablanca', distance: '0.8 km' }],
  },
  {
    id: 'prop-ma-2',
    title: 'Appartement Vue Mer Ain Diab',
    description: 'Appartement lumineux de standing face à l’océan Atlantique à Ain Diab. Grande terrasse ensoleillée, résidence sécurisée 24/7 et deux places de parking.',
    type: 'apartment',
    category: 'sale',
    price: 3_450_000,
    currency: 'MAD',
    period: 'sale',
    address: 'Boulevard de la Corniche, Ain Diab',
    city: 'Casablanca',
    country: 'Morocco',
    lat: 33.5972,
    lng: -7.6698,
    beds: 3,
    baths: 2,
    area: 145,
    agentId: 'ag-4',
    featured: true,
    planId: 'pro',
    images: [RISE_IMAGES.oranApartment, RISE_IMAGES.dubaiPenthouse, RISE_IMAGES.seaSuite],
    nearby: [{ name: 'Plage Ain Diab', distance: '0.2 km' }, { name: 'Cafés Corniche', distance: '0.1 km' }],
  },
  {
    id: 'prop-ma-3',
    title: 'Riad Contemporain Palmeraie',
    description: 'Magnifique riad moderne dans la Palmeraie de Marrakech avec patio central, bassin miroir, rooftop face à l’Atlas et suite invités indépendante.',
    type: 'villa',
    category: 'sale',
    price: 5_600_000,
    currency: 'MAD',
    period: 'sale',
    address: 'Circuit de la Palmeraie',
    city: 'Marrakech',
    country: 'Morocco',
    lat: 31.6685,
    lng: -7.9592,
    beds: 4,
    baths: 4,
    area: 360,
    agentId: 'ag-5',
    featured: true,
    planId: 'premium',
    images: [RISE_IMAGES.courtyardPool, RISE_IMAGES.nightCourtyard, RISE_IMAGES.coastalVilla],
    nearby: [{ name: 'Golf Palmeraie', distance: '5 min' }, { name: 'Guéliz', distance: '14 min' }],
  },
  {
    id: 'prop-ma-4',
    title: 'Duplex Haut Standing Agdal',
    description: 'Duplex contemporain meublé à louer à Rabat Agdal, proche des ambassades et du TGV. Cuisine équipée, climatisation gainable et ascenseur.',
    type: 'apartment',
    category: 'rent',
    price: 16_500,
    currency: 'MAD',
    period: 'month',
    address: 'Avenue Fal Ould Oumeir, Agdal',
    city: 'Rabat',
    country: 'Morocco',
    lat: 33.9981,
    lng: -6.8482,
    beds: 3,
    baths: 2,
    area: 132,
    agentId: 'ag-4',
    featured: false,
    planId: 'starter',
    images: [RISE_IMAGES.parisApartment, RISE_IMAGES.oranApartment],
    nearby: [{ name: 'Gare Rabat-Agdal', distance: '0.6 km' }, { name: 'Tramway', distance: '0.3 km' }],
  },
  {
    id: 'prop-ma-5',
    title: 'Villa Cap Spartel Vue Détroit',
    description: 'Villa panoramique dominant le détroit de Gibraltar à Tanger. Finitions haut de gamme, immense baie vitrée, jardin arboré et accès rapide Malabata.',
    type: 'villa',
    category: 'sale',
    price: 6_400_000,
    currency: 'MAD',
    period: 'sale',
    address: 'Route de Cap Spartel',
    city: 'Tangier',
    country: 'Morocco',
    lat: 35.7861,
    lng: -5.9102,
    beds: 5,
    baths: 3,
    area: 390,
    agentId: 'ag-5',
    featured: true,
    planId: 'pro',
    images: [RISE_IMAGES.coastalVilla, RISE_IMAGES.hydraVilla, RISE_IMAGES.afternoonCove],
    nearby: [{ name: 'Cap Spartel', distance: '1.4 km' }, { name: 'Marina Tanger', distance: '10 min' }],
  },
  {
    id: 'prop-ma-6',
    title: 'Terrain Titré Route de l’Ourika',
    description: 'Parcelle constructible de 1 200 m² vue dégagée sur les montagnes de l’Atlas. Titre foncier prêt, eau et électricité en limite de propriété.',
    type: 'land',
    category: 'sale',
    price: 2_800_000,
    currency: 'MAD',
    period: 'sale',
    address: 'Km 9, Route de l’Ourika',
    city: 'Marrakech',
    country: 'Morocco',
    lat: 31.5641,
    lng: -7.9432,
    beds: 0,
    baths: 0,
    area: 1200,
    agentId: 'ag-5',
    featured: false,
    planId: 'starter',
    images: [RISE_IMAGES.bejaiaLand, RISE_IMAGES.coastalLand],
    nearby: [{ name: 'Centre Marrakech', distance: '15 min' }],
  },
  // Tunisia — TND (DT)
  {
    id: 'prop-tn-1',
    title: 'Villa Les Berges du Lac 2',
    description: 'Villa moderne avec piscine dans un quartier résidentiel très recherché à Tunis. Double salon, domotique et garage 3 véhicules.',
    type: 'villa',
    category: 'sale',
    price: 1_450_000,
    currency: 'TND',
    period: 'sale',
    address: 'Avenue de la Feuille d’Érable',
    city: 'Tunis',
    country: 'Tunisia',
    lat: 36.8421,
    lng: 10.2683,
    beds: 4,
    baths: 3,
    area: 340,
    agentId: 'ag-1',
    featured: true,
    planId: 'pro',
    images: [RISE_IMAGES.hydraVilla, RISE_IMAGES.courtyardPool],
    nearby: [{ name: 'Lac de Tunis', distance: '0.4 km' }, { name: 'Aéroport Tunis-Carthage', distance: '10 min' }],
  },
  {
    id: 'prop-tn-2',
    title: 'Appartement S+2 Hammamet Nord',
    description: 'Appartement meublé vue mer à 200m de la plage à Hammamet. Terrasse aménagée, résidence calme avec piscine collective.',
    type: 'apartment',
    category: 'rent',
    price: 3_200,
    currency: 'TND',
    period: 'month',
    address: 'Avenue des Nations Unies',
    city: 'Hammamet',
    country: 'Tunisia',
    lat: 36.4125,
    lng: 10.6251,
    beds: 2,
    baths: 1,
    area: 96,
    agentId: 'ag-1',
    featured: false,
    planId: 'starter',
    images: [RISE_IMAGES.seaSuite, RISE_IMAGES.oranApartment],
    nearby: [{ name: 'Plage Hammamet', distance: '0.2 km' }],
  },
  // France — EUR (€)
  {
    id: 'prop-fr-1',
    title: 'Haussmannien 3 Pièces 16e',
    description: 'Appartement haussmannien rénové avec parquet massif, moulures d’époque et balcon filant. Lumière traversante, cave et gardien.',
    type: 'apartment',
    category: 'sale',
    price: 890_000,
    currency: 'EUR',
    period: 'sale',
    address: 'Avenue Victor Hugo, 75016 Paris',
    city: 'Paris',
    country: 'France',
    lat: 48.8698,
    lng: 2.2835,
    beds: 2,
    baths: 2,
    area: 84,
    agentId: 'ag-6',
    featured: true,
    planId: 'premium',
    images: [RISE_IMAGES.parisApartment, RISE_IMAGES.londonTownhouse, RISE_IMAGES.terraceBath],
    nearby: [{ name: 'Métro Victor Hugo', distance: '0.2 km' }, { name: 'Trocadéro', distance: '0.8 km' }],
  },
  {
    id: 'prop-fr-2',
    title: 'Loft Moderne Le Marais',
    description: 'Appartement d’architecte à louer dans le 3e arrondissement. Double hauteur sous plafond, cuisine ouverte et cour arborée au calme.',
    type: 'apartment',
    category: 'rent',
    price: 2_350,
    currency: 'EUR',
    period: 'month',
    address: 'Rue de Bretagne, Le Marais',
    city: 'Paris',
    country: 'France',
    lat: 48.8634,
    lng: 2.3622,
    beds: 1,
    baths: 1,
    area: 58,
    agentId: 'ag-6',
    featured: false,
    planId: 'pro',
    images: [RISE_IMAGES.nycLoft, RISE_IMAGES.parisApartment],
    nearby: [{ name: 'Marché des Enfants Rouges', distance: '0.1 km' }],
  },
  {
    id: 'prop-fr-3',
    title: 'Villa Mont Boron Vue Baie',
    description: 'Villa méditerranéenne sur les hauteurs de Nice avec piscine à débordement et panorama unique sur la Baie des Anges.',
    type: 'villa',
    category: 'sale',
    price: 1_950_000,
    currency: 'EUR',
    period: 'sale',
    address: 'Boulevard du Mont Boron',
    city: 'Nice',
    country: 'France',
    lat: 43.6922,
    lng: 7.2998,
    beds: 4,
    baths: 3,
    area: 265,
    agentId: 'ag-6',
    featured: true,
    planId: 'premium',
    images: [RISE_IMAGES.coastalVilla, RISE_IMAGES.afternoonCove],
    nearby: [{ name: 'Port de Nice', distance: '1.1 km' }],
  },
  // Spain — EUR (€)
  {
    id: 'prop-es-1',
    title: 'Penthouse Eixample Terrasse',
    description: 'Penthouse baigné de soleil avec terrasse privée de 65 m² au cœur de Barcelone. Design minimaliste, parking et vue Sagrada.',
    type: 'apartment',
    category: 'sale',
    price: 740_000,
    currency: 'EUR',
    period: 'sale',
    address: 'Carrer de Provença, Eixample',
    city: 'Barcelona',
    country: 'Spain',
    lat: 41.3948,
    lng: 2.1625,
    beds: 3,
    baths: 2,
    area: 122,
    agentId: 'ag-6',
    featured: true,
    planId: 'pro',
    images: [RISE_IMAGES.terraceBath, RISE_IMAGES.oranApartment],
    nearby: [{ name: 'Passeig de Gràcia', distance: '0.5 km' }],
  },
  // UAE — AED
  {
    id: 'prop-ae-1',
    title: 'Penthouse Marina Skyline',
    description: 'Ultra-modern penthouse overlooking Dubai Marina and the Arabian Gulf. Floor-to-ceiling glass, infinity terrace, and private concierge.',
    type: 'apartment',
    category: 'sale',
    price: 4_850_000,
    currency: 'AED',
    period: 'sale',
    address: 'Marina Walk, Dubai Marina',
    city: 'Dubai',
    country: 'UAE',
    lat: 25.0805,
    lng: 55.1403,
    beds: 3,
    baths: 4,
    area: 248,
    agentId: 'ag-7',
    featured: true,
    planId: 'premium',
    images: [RISE_IMAGES.dubaiPenthouse, RISE_IMAGES.oranApartment, RISE_IMAGES.terraceBath],
    nearby: [{ name: 'JBR Beach', distance: '0.5 km' }, { name: 'Dubai Tram', distance: '0.2 km' }],
  },
  {
    id: 'prop-ae-2',
    title: 'Downtown Boulevard 1BR',
    description: 'High-floor 1 bedroom residence steps from Burj Khalifa. Pool, fitness studio, covered parking, and flexible monthly leasing.',
    type: 'apartment',
    category: 'rent',
    price: 16_500,
    currency: 'AED',
    period: 'month',
    address: 'Sheikh Mohammed bin Rashid Blvd',
    city: 'Dubai',
    country: 'UAE',
    lat: 25.1955,
    lng: 55.2741,
    beds: 1,
    baths: 2,
    area: 86,
    agentId: 'ag-7',
    featured: false,
    planId: 'pro',
    images: [RISE_IMAGES.dubaiPenthouse, RISE_IMAGES.nycLoft],
    nearby: [{ name: 'Dubai Mall', distance: '0.4 km' }],
  },
  // Saudi Arabia — SAR
  {
    id: 'prop-sa-1',
    title: 'Modern Villa Al Malqa',
    description: 'Spacious contemporary family villa in North Riyadh with shaded courtyard, majlis, smart lighting, and covered multi-car garage.',
    type: 'villa',
    category: 'sale',
    price: 3_400_000,
    currency: 'SAR',
    period: 'sale',
    address: 'King Salman Road, Al Malqa',
    city: 'Riyadh',
    country: 'Saudi Arabia',
    lat: 24.8124,
    lng: 46.6122,
    beds: 5,
    baths: 5,
    area: 410,
    agentId: 'ag-7',
    featured: true,
    planId: 'pro',
    images: [RISE_IMAGES.hydraVilla, RISE_IMAGES.nightCourtyard],
    nearby: [{ name: 'Riyadh Park', distance: '8 min' }],
  },
  // Turkey — TRY (₺)
  {
    id: 'prop-tr-1',
    title: 'Bosphorus Residence Beşiktaş',
    description: 'Refined residence overlooking the Bosphorus strait with panoramic terrace, security, private gym, and underground garage.',
    type: 'apartment',
    category: 'sale',
    price: 22_500_000,
    currency: 'TRY',
    period: 'sale',
    address: 'Çırağan Caddesi, Beşiktaş',
    city: 'Istanbul',
    country: 'Turkey',
    lat: 41.0422,
    lng: 29.0112,
    beds: 3,
    baths: 2,
    area: 165,
    agentId: 'ag-9',
    featured: true,
    planId: 'pro',
    images: [RISE_IMAGES.istanbulResidence, RISE_IMAGES.seaSuite],
    nearby: [{ name: 'Beşiktaş Pier', distance: '0.6 km' }],
  },
  // UK — GBP (£)
  {
    id: 'prop-gb-1',
    title: 'Townhouse Kensington Mews',
    description: 'Quiet cobbled-mews townhouse in South Kensington with landscaped garden terrace, bright double reception, and period facade.',
    type: 'house',
    category: 'sale',
    price: 1_850_000,
    currency: 'GBP',
    period: 'sale',
    address: 'Queen’s Gate Mews, SW7',
    city: 'London',
    country: 'United Kingdom',
    lat: 51.4981,
    lng: -0.1812,
    beds: 4,
    baths: 3,
    area: 215,
    agentId: 'ag-10',
    featured: true,
    planId: 'premium',
    images: [RISE_IMAGES.londonTownhouse, RISE_IMAGES.parisApartment],
    nearby: [{ name: 'Hyde Park', distance: '0.3 km' }],
  },
  // USA — USD ($)
  {
    id: 'prop-us-1',
    title: 'Brickell Bayfront Condo',
    description: 'Corner waterfront residence overlooking Biscayne Bay in Miami. Resort pool deck, floor-to-ceiling glass, and valet parking.',
    type: 'apartment',
    category: 'sale',
    price: 1_180_000,
    currency: 'USD',
    period: 'sale',
    address: '1200 Brickell Bay Dr, Miami',
    city: 'Miami',
    country: 'United States',
    lat: 25.7611,
    lng: -80.1895,
    beds: 2,
    baths: 2,
    area: 138,
    agentId: 'ag-10',
    featured: true,
    planId: 'pro',
    images: [RISE_IMAGES.nycLoft, RISE_IMAGES.dubaiPenthouse],
    nearby: [{ name: 'Brickell City Centre', distance: '0.5 km' }],
  },
  {
    id: 'prop-us-2',
    title: 'SoHo Cast-Iron Loft',
    description: 'Iconic sunny Manhattan loft with 12-foot ceilings, chef kitchen, exposed brick, and direct elevator access.',
    type: 'apartment',
    category: 'sale',
    price: 2_450_000,
    currency: 'USD',
    period: 'sale',
    address: 'Greene Street, SoHo',
    city: 'New York',
    country: 'United States',
    lat: 40.7229,
    lng: -74.0005,
    beds: 2,
    baths: 2,
    area: 175,
    agentId: 'ag-10',
    featured: true,
    planId: 'premium',
    images: [RISE_IMAGES.nycLoft, RISE_IMAGES.parisApartment],
    nearby: [{ name: 'Spring Street Subway', distance: '0.2 km' }],
  },
];

export function buildSeedProperties(): Property[] {
  const list: Property[] = [];

  const createDz = (
    idx: number,
    title: string,
    type: PropertyType,
    isFeatured: boolean
  ) => {
    const loc = DZ_LOCATIONS[idx % DZ_LOCATIONS.length];
    const agent = SEED_AGENTS[idx % 3];
    const isSale = type === 'land' ? true : idx % 3 !== 1;
    const isNight = !isSale && idx % 5 === 0;

    const basePrice =
      type === 'apartment'
        ? isSale
          ? (1350 + (idx % 12) * 260) * 10_000
          : isNight
          ? 8500 + (idx % 6) * 2500
          : 42000 + (idx % 10) * 9500
        : type === 'house'
        ? isSale
          ? (2600 + (idx % 9) * 420) * 10_000
          : isNight
          ? 16000 + (idx % 5) * 3500
          : 95000 + (idx % 8) * 18000
        : type === 'villa'
        ? isSale
          ? (5200 + (idx % 8) * 1450) * 10_000
          : isNight
          ? 28000 + (idx % 4) * 7000
          : 185000 + (idx % 5) * 45000
        : (850 + (idx % 10) * 320) * 10_000;

    const beds =
      type === 'land'
        ? 0
        : type === 'apartment'
        ? (idx % 3) + 2
        : type === 'house'
        ? (idx % 3) + 3
        : (idx % 3) + 4;
    const baths = type === 'land' ? 0 : Math.max(1, beds - (idx % 2 === 0 ? 1 : 2));
    const area =
      type === 'land'
        ? 300 + (idx % 8) * 180
        : type === 'apartment'
        ? 72 + (idx % 7) * 18
        : type === 'house'
        ? 185 + (idx % 6) * 32
        : 320 + (idx % 5) * 70;

    const latOffset = (((idx * 7) % 11) - 5) * 0.008;
    const lngOffset = (((idx * 5) % 9) - 4) * 0.009;

    const amCodes = ['wifi', 'ac', 'heating', 'terrace'];
    if (type === 'villa' || idx % 4 === 0) amCodes.push('pool');
    if (idx % 2 === 0) amCodes.push('parking');
    if (type === 'apartment') amCodes.push('elevator');
    if (type === 'house' || type === 'villa') amCodes.push('garden');
    if (idx % 3 === 0) amCodes.push('concierge');

    list.push({
      id: `prop-${type}-${idx + 1}`,
      ownerId: null,
      agentId: agent.id,
      title,
      description: `Bien immobilier situé à ${loc.city} (${STREETS[idx % STREETS.length]}), doté d’une excellente exposition lumineuse, d’actes en règle (livret foncier disponible) et de finitions contemporaines.`,
      propertyType: type,
      listingCategory: isSale ? 'sale' : 'rent',
      price: basePrice,
      currency: 'DZD',
      pricePeriod: isSale ? 'sale' : isNight ? 'night' : 'month',
      address: `${14 + idx * 2} ${STREETS[idx % STREETS.length]}`,
      city: loc.city,
      country: 'Algeria',
      lat: Number((loc.lat + latOffset).toFixed(5)),
      lng: Number((loc.lng + lngOffset).toFixed(5)),
      bedrooms: beds,
      bathrooms: baths,
      areaSqm: area,
      status: 'active',
      isFeatured,
      planId: isFeatured ? 'premium' : idx % 2 === 0 ? 'pro' : 'starter',
      ratingAvg: Number((4.55 + ((idx * 3) % 9) * 0.05).toFixed(2)),
      reviewCount: 4 + (idx % 16),
      serviceFee: isFeatured ? 4000 : idx % 2 === 0 ? 2500 : 1500,
      amenities: amCodes,
      images: rotateImages(type, idx),
      nearby: [
        { name: 'Station Tramway / Métro', distance: '0.5 km' },
        { name: 'Mosquée & École', distance: '0.3 km' },
        { name: 'Hypermarché Uno / Ardis', distance: '1.8 km' },
      ],
      createdAt: new Date(2026, 10, 1 + (idx % 45)).toISOString(),
    });
  };

  APARTMENT_TITLES.forEach((t, i) => createDz(i, t, 'apartment', i < 2));
  HOUSE_TITLES.forEach((t, i) => createDz(16 + i, t, 'house', i < 1));
  VILLA_TITLES.forEach((t, i) => createDz(24 + i, t, 'villa', i < 2));
  LAND_TITLES.forEach((t, i) => createDz(30 + i, t, 'land', i < 1));

  // Flagship #1: Hydra Villa Algiers
  if (list[0]) {
    list[0].title = 'Villa Contemporaine Hydra';
    list[0].propertyType = 'villa';
    list[0].listingCategory = 'sale';
    list[0].price = 125_000_000;
    list[0].currency = 'DZD';
    list[0].pricePeriod = 'sale';
    list[0].city = 'Algiers';
    list[0].country = 'Algeria';
    list[0].bedrooms = 5;
    list[0].bathrooms = 4;
    list[0].areaSqm = 420;
    list[0].isFeatured = true;
    list[0].planId = 'premium';
    list[0].serviceFee = 4000;
    list[0].images = [
      RISE_IMAGES.hydraVilla,
      RISE_IMAGES.algiersHero,
      RISE_IMAGES.oranApartment,
      RISE_IMAGES.terraceBath,
    ];
  }

  // Flagship #2: Oran Waterfront Apartment
  if (list[1]) {
    list[1].title = 'F4 Vue Mer Canastel';
    list[1].propertyType = 'apartment';
    list[1].listingCategory = 'sale';
    list[1].price = 32_000_000;
    list[1].currency = 'DZD';
    list[1].pricePeriod = 'sale';
    list[1].city = 'Oran';
    list[1].country = 'Algeria';
    list[1].bedrooms = 3;
    list[1].bathrooms = 2;
    list[1].areaSqm = 138;
    list[1].isFeatured = true;
    list[1].planId = 'pro';
    list[1].serviceFee = 2500;
    list[1].images = [
      RISE_IMAGES.oranApartment,
      RISE_IMAGES.dubaiPenthouse,
      RISE_IMAGES.seaSuite,
    ];
  }

  // Append global properties interleaved nicely with flagship DZ items
  const globalProps: Property[] = GLOBAL_SPECS.map((g, i) => ({
    id: g.id,
    ownerId: null,
    agentId: g.agentId,
    title: g.title,
    description: g.description,
    propertyType: g.type,
    listingCategory: g.category,
    price: g.price,
    currency: g.currency,
    pricePeriod: g.period,
    address: g.address,
    city: g.city,
    country: g.country,
    lat: g.lat,
    lng: g.lng,
    bedrooms: g.beds,
    bathrooms: g.baths,
    areaSqm: g.area,
    status: 'active',
    isFeatured: g.featured,
    planId: g.planId,
    ratingAvg: Number((4.7 + (i % 6) * 0.05).toFixed(2)),
    reviewCount: 9 + (i % 20),
    serviceFee: g.planId === 'premium' ? 4000 : g.planId === 'pro' ? 2500 : 1500,
    amenities: ['wifi', 'ac', 'parking', 'terrace', ...(g.type === 'villa' ? ['pool', 'garden'] : ['elevator'])],
    images: g.images,
    nearby: g.nearby,
    createdAt: new Date(2026, 11, 20 - (i % 15)).toISOString(),
  }));

  // Place top flagship DZ + top Morocco/France/Dubai first
  return [
    list[0],
    globalProps[0], // Villa Californie Casablanca (DH)
    list[1],
    globalProps[8], // Paris Haussmannien (€)
    globalProps[12], // Dubai Marina Penthouse (AED)
    globalProps[2], // Riad Palmeraie Marrakech (DH)
    ...list.slice(2),
    ...globalProps.filter((_, i) => ![0, 2, 8, 12].includes(i)),
  ];
}

export const SEED_PROPERTIES: Property[] = buildSeedProperties();

const REVIEWER_NAMES = [
  'Walid Benamar', 'Amina Kaced', 'Mourad Mansouri', 'Lina Ferhat',
  'Yassine Idrissi', 'Dounia Belaid', 'Samir Touati', 'Yasmine Haddad',
];

const REVIEW_COMMENTS = [
  'Quartier calme et recherché, finitions impeccables et acte notarié prêt. Visite organisée rapidement.',
  'Excellente luminosité et vue dégagée. Prix cohérent avec le marché local.',
  'عقار رائع ومشمس، الموقع قريب من كل المرافق والوثائق كاملة.',
  'Terrasse spacieuse et conseiller très professionnel sur Diyar.',
];

export const SEED_REVIEWS: Review[] = SEED_PROPERTIES.slice(0, 28).flatMap((prop, pIdx) =>
  Array.from({ length: 2 }).map((_, rIdx) => ({
    id: `rev-${prop.id}-${rIdx}`,
    propertyId: prop.id,
    userId: `seed-u-${(pIdx + rIdx) % REVIEWER_NAMES.length}`,
    userName: REVIEWER_NAMES[(pIdx + rIdx) % REVIEWER_NAMES.length],
    rating: (pIdx + rIdx) % 5 === 0 ? 4 : 5,
    comment: REVIEW_COMMENTS[(pIdx + rIdx) % REVIEW_COMMENTS.length],
    createdAt: new Date(2026, 10, Math.max(1, 28 - ((pIdx + rIdx * 3) % 26))).toISOString(),
  }))
);

export const SEED_CONVERSATIONS: Conversation[] = [
  {
    id: 'convo-1',
    agentId: 'ag-1',
    propertyId: SEED_PROPERTIES[0].id,
    lastMessageAt: new Date().toISOString(),
    messages: [
      {
        id: 'm-1',
        conversationId: 'convo-1',
        senderId: 'ag-1',
        body: 'Salam ! Bienvenue sur Diyar. La Villa Contemporaine à Hydra est disponible pour visite cette semaine — matin ou fin d’après-midi ?',
        isRead: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
      },
      {
        id: 'm-2',
        conversationId: 'convo-1',
        senderId: 'me',
        body: 'Salam Karim, demain vers 10h00 ce serait parfait pour moi.',
        isRead: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
      },
    ],
  },
  {
    id: 'convo-2',
    agentId: 'ag-4',
    propertyId: 'prop-ma-1',
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
    messages: [
      {
        id: 'm-4',
        conversationId: 'convo-2',
        senderId: 'ag-4',
        body: 'Salam depuis Casablanca ! La Villa Californie est proposée à 7 800 000 DH, titre foncier disponible immédiatement.',
        isRead: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
      },
    ],
  },
];

export const SEED_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n-1',
    category: 'promo',
    title: 'Nouveaux packs publication Diyar',
    body: 'Publiez votre bien dès 1 500 DA (Essentiel), 2 500 DA (Boost Pro) ou 4 000 DA (Premium VIP).',
    isRead: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'n-2',
    category: 'system',
    title: 'Diyar est désormais mondial',
    body: 'Explorez l’Algérie (DA), le Maroc (DH), la France (€), Dubaï (AED) et plus sur la carte.',
    isRead: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  },
  {
    id: 'n-3',
    category: 'message',
    title: 'Youssef El Fassi (Casablanca)',
    body: 'La Villa Californie est proposée à 7 800 000 DH.',
    isRead: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
  },
];

export function formatPrice(amount: number, period: Property['pricePeriod']): string {
  const formatted = `${amount.toLocaleString('fr-DZ')} DA`;
  if (period === 'night') return `${formatted} / nuit`;
  if (period === 'month') return `${formatted} / mois`;
  return formatted;
}

export function formatShortPrice(amount: number): string {
  if (amount >= 10_000_000) return `${(amount / 10_000_000).toFixed(1)} Mrd`;
  if (amount >= 1_000_000) return `${Math.round(amount / 10_000)} M`;
  if (amount >= 1000) return `${Math.round(amount / 1000)}k DA`;
  return `${amount} DA`;
}
