export const HOTEL_IMAGES = {
  heroPool: '/src/assets/images/hero_coastal_villa_1798058549948.jpg',
  afternoonCove: '/src/assets/images/story_afternoon_cove_1798058551776.jpg',
  nightCourtyard: '/src/assets/images/story_night_courtyard_1798058551880.jpg',
  suiteSea: '/src/assets/images/suite_cliffside_sea_1798058551138.jpg',
  suitePool: '/src/assets/images/suite_courtyard_pool_1798058551863.jpg',
  suiteBath: '/src/assets/images/suite_terrace_bath_1798058552072.jpg',
} as const;

export interface StoryChapter {
  id: 'morning' | 'afternoon' | 'night';
  index: string;
  time: string;
  label: string;
  title: string;
  subtitle: string;
  body: string;
  pullQuote: string;
  image: string;
  imageCaption: string;
  imageAlt: string;
  sensoryNotes: { label: string; value: string }[];
  theme: {
    bg: string;
    surface: string;
    border: string;
    text: string;
    muted: string;
    accent: string;
    tabActiveBg: string;
    tabActiveText: string;
  };
}

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'morning',
    index: '01',
    time: '07:30',
    label: 'Morning Light',
    title: 'Still Water & Warm Limestone',
    subtitle: 'First light crosses the headland before the fishing boats leave Cala Solena.',
    body: 'Windows swing open to dry fennel and salt air. Across the pool terrace, pale travertine holds the cool of night while the first swimmers slip into the infinity basin. Breakfast is unhurried: figs split on stoneware, warm sourdough from the wood oven, almond milk poured beneath the olive canopy.',
    pullQuote: 'At seven-thirty the sea has no ripples, only the pale silver trace of a quiet headland.',
    image: HOTEL_IMAGES.heroPool,
    imageCaption: 'Fig. 1 — Main infinity terrace looking south toward Cala Solena at 07:45.',
    imageAlt: 'Infinity pool overlooking a calm turquoise Mediterranean cove in morning sunlight at Casa Solena',
    sensoryNotes: [
      { label: 'Air & Water', value: '21°C breeze · 23°C cove' },
      { label: 'Light Direction', value: 'Soft east-southeast' },
      { label: 'Estate Rhythm', value: 'Open-air yoga, early swim' },
    ],
    theme: {
      bg: '#F4EFE6',
      surface: '#EAE3D6',
      border: '#D5CBB9',
      text: '#221F1A',
      muted: '#5C5449',
      accent: '#2B413A',
      tabActiveBg: '#2B413A',
      tabActiveText: '#F9F6F0',
    },
  },
  {
    id: 'afternoon',
    index: '02',
    time: '16:30',
    label: 'Golden Afternoon',
    title: 'Fig Shade & the Cove Path',
    subtitle: 'Long amber shadows stretch across dry-stone terraces toward the lower sea ledge.',
    body: 'As the midday sun softens, the estate turns toward the cliff edge. Follow forty limestone steps through fig and wild rosemary to the shaded pergola above the cove. Glasses of chilled Malvasía wait on a carved slab of sandstone while wooden llaut boats drift slowly back along the limestone cliffs.',
    pullQuote: 'Afternoon is measured not by the hour, but by how far the pergola shadow travels across the gravel.',
    image: HOTEL_IMAGES.afternoonCove,
    imageCaption: 'Fig. 2 — Lower cove path and bougainvillea pergola during late afternoon light.',
    imageAlt: 'Stone pathway winding through olive trees and a shaded pergola overlooking a turquoise cove',
    sensoryNotes: [
      { label: 'Air & Water', value: '27°C warmth · 24°C sea' },
      { label: 'Light Direction', value: 'Low amber southwest' },
      { label: 'Estate Rhythm', value: 'Cove swimming, chilled wine' },
    ],
    theme: {
      bg: '#E8DEC8',
      surface: '#DFD2B8',
      border: '#CBBBA0',
      text: '#241F18',
      muted: '#554B3E',
      accent: '#7A5434',
      tabActiveBg: '#241F18',
      tabActiveText: '#F9F6F0',
    },
  },
  {
    id: 'night',
    index: '03',
    time: '21:15',
    label: 'Lantern Dusk',
    title: 'Candlelight Beneath the Arches',
    subtitle: 'Deep blue hour settles over the headland as taper candles are lit along the courtyard table.',
    body: 'When the horizon turns deep slate indigo, dinner gathers beneath the old stone arcade. Caught that morning off Sóller, sea bream is grilled over olive wood alongside charred leeks and pressed estate oil. Overhead, woven brass lanterns glow quietly against cypress silhouettes and the hush of tide below.',
    pullQuote: 'After dusk there are no loudspeakers, only cutlery on linen, olive leaves, and the cove breathing below.',
    image: HOTEL_IMAGES.nightCourtyard,
    imageCaption: 'Fig. 3 — Courtyard stone arcade set for candlelit supper at twilight.',
    imageAlt: 'Stone arched Mediterranean villa courtyard lit by hanging brass lanterns and taper candles at dusk',
    sensoryNotes: [
      { label: 'Air & Sky', value: '19°C dusk · clear horizon' },
      { label: 'Light Direction', value: 'Beeswax & woven brass' },
      { label: 'Estate Rhythm', value: 'Courtyard supper, cellar pour' },
    ],
    theme: {
      bg: '#172025',
      surface: '#1F2B32',
      border: '#32424B',
      text: '#F3EFE6',
      muted: '#B5B0A4',
      accent: '#C9A87C',
      tabActiveBg: '#F3EFE6',
      tabActiveText: '#172025',
    },
  },
];

export type SuiteCategory = 'all' | 'sea' | 'garden' | 'villa';

export interface Suite {
  id: string;
  name: string;
  category: Exclude<SuiteCategory, 'all'>;
  categoryLabel: string;
  rate: number;
  sizeSqm: number;
  maxGuests: number;
  bedConfig: string;
  orientation: string;
  image: string;
  secondaryImage: string;
  summary: string;
  description: string;
  highlights: string[];
  mapLandmarkId: string;
}

export const SUITES: Suite[] = [
  {
    id: 'archway-sea-suite',
    name: 'Archway Sea Suite',
    category: 'sea',
    categoryLabel: 'Sea View',
    rate: 680,
    sizeSqm: 52,
    maxGuests: 2,
    bedConfig: 'King Belgian Linen Bed',
    orientation: 'South-West Sea Balcony',
    image: HOTEL_IMAGES.suiteSea,
    secondaryImage: HOTEL_IMAGES.suiteBath,
    summary: 'Wide arched French doors open directly over the limestone cliff and calm turquoise bay.',
    description:
      'Set on the upper floor of the main limestone house, the Archway Sea Suite pairs hand-troweled alabaster plaster with pale timber beams and honed travertine floors. Morning light floods through a single sweeping arch framing uninterrupted water views.',
    highlights: [
      'Private cantilevered limestone balcony',
      'Freestanding carved travertine soaking tub',
      'Daily wood-oven breakfast on the terrace',
      'Curated botanical bath apothecary',
    ],
    mapLandmarkId: 'upper-house',
  },
  {
    id: 'olive-plunge-casita',
    name: 'Olive Plunge Casita',
    category: 'garden',
    categoryLabel: 'Garden Pool',
    rate: 890,
    sizeSqm: 74,
    maxGuests: 3,
    bedConfig: 'King Bed & Linen Daybed',
    orientation: 'Sheltered West Courtyard',
    image: HOTEL_IMAGES.suitePool,
    secondaryImage: HOTEL_IMAGES.afternoonCove,
    summary: 'A walled stone casita with its own sage-stone plunge pool shaded by reed pergolas.',
    description:
      'Tucked quietly behind mature olive and rosemary walls, each casita offers complete privacy around a private sunlit courtyard. A heated 6-meter plunge pool sits beside low teak loungers and an outdoor limestone shower beneath climbing white jasmine.',
    highlights: [
      'Private heated sage-stone plunge pool',
      'Walled courtyard with reed pergola shade',
      'Outdoor rain shower and linen robes',
      'Direct garden path to the spa grotto',
    ],
    mapLandmarkId: 'casita-grove',
  },
  {
    id: 'limestone-horizon-suite',
    name: 'Limestone Horizon Suite',
    category: 'sea',
    categoryLabel: 'Sea View',
    rate: 760,
    sizeSqm: 64,
    maxGuests: 2,
    bedConfig: 'King Canopy Linen Bed',
    orientation: 'East-South Headland',
    image: HOTEL_IMAGES.suiteBath,
    secondaryImage: HOTEL_IMAGES.suiteSea,
    summary: 'Centered on a sculptural travertine soaking sanctuary overlooking olive hills and sea.',
    description:
      'Designed around quiet morning rituals, the Limestone Horizon Suite removes the boundary between bath and landscape. Sheer ivory linen billows softly across a tall arch opening onto terraced olive groves sloping directly down to Cala Solena.',
    highlights: [
      'Open-arch sculptural travertine bath',
      'Private shaded morning coffee loggia',
      'Soundless natural lime-plaster cooling',
      'Complimentary evening cellar tasting',
    ],
    mapLandmarkId: 'east-wing',
  },
  {
    id: 'casa-solena-residence',
    name: 'The Solena Residence',
    category: 'villa',
    categoryLabel: 'Private Villa',
    rate: 1480,
    sizeSqm: 165,
    maxGuests: 6,
    bedConfig: 'Three King Bedrooms',
    orientation: 'Panoramic Cliff & Cove',
    image: HOTEL_IMAGES.heroPool,
    secondaryImage: HOTEL_IMAGES.nightCourtyard,
    summary: 'Our flagship three-bedroom coastal villa with dedicated infinity pool and private dining loggia.',
    description:
      'Spanning the southern ridge above the cove, The Solena Residence accommodates families or small gatherings seeking complete autonomy. Includes an independent kitchen pantry, private stone stair descending to the water, and evening lantern service.',
    highlights: [
      'Private 14-meter cliffside infinity pool',
      'Three en-suite bedrooms with sea terraces',
      'Private chef supper available on request',
      'Priority morning llaut boat mooring',
    ],
    mapLandmarkId: 'residence-point',
  },
];

export type MapCategory = 'all' | 'suites' | 'dining' | 'wellness';

export interface EstateLandmark {
  id: string;
  code: string;
  name: string;
  category: Exclude<MapCategory, 'all'>;
  categoryLabel: string;
  x: number; // SVG coordinate 0..900
  y: number; // SVG coordinate 0..540
  walkTime: string;
  bestLight: string;
  description: string;
  image: string;
  experienceId?: string;
}

export const ESTATE_LANDMARKS: EstateLandmark[] = [
  {
    id: 'courtyard',
    code: '01',
    name: 'Main Courtyard & Arcade',
    category: 'dining',
    categoryLabel: 'Dining & Gathering',
    x: 430,
    y: 235,
    walkTime: 'Center of estate',
    bestLight: '20:30 – 22:30 Dusk',
    description:
      'The historic stone heart of Casa Solena. Framed by three original lime arches, this is where morning sourdough is laid out and lantern-lit suppers gather under olive branches.',
    image: HOTEL_IMAGES.nightCourtyard,
    experienceId: 'courtyard-supper',
  },
  {
    id: 'infinity-pool',
    code: '02',
    name: 'Main Infinity Terrace',
    category: 'dining',
    categoryLabel: 'Pool & Terrace',
    x: 525,
    y: 300,
    walkTime: '1 min from Courtyard',
    bestLight: '07:15 – 10:30 Morning',
    description:
      'An 18-meter honed limestone basin floating directly over Cala Solena. Sunbeds draped in unbleached Belgian linen face uninterrupted southern water.',
    image: HOTEL_IMAGES.heroPool,
    experienceId: 'morning-swim',
  },
  {
    id: 'upper-house',
    code: '03',
    name: 'Archway Sea Wing',
    category: 'suites',
    categoryLabel: 'Suites',
    x: 375,
    y: 175,
    walkTime: '1 min from Courtyard',
    bestLight: '08:00 – 11:00 Morning',
    description:
      'Six upper-floor suites oriented southwest toward the cove mouth, featuring arched French doors and cantilevered stone balconies.',
    image: HOTEL_IMAGES.suiteSea,
  },
  {
    id: 'casita-grove',
    code: '04',
    name: 'Olive Grove Casitas',
    category: 'suites',
    categoryLabel: 'Suites',
    x: 245,
    y: 225,
    walkTime: '3 min from Courtyard',
    bestLight: '15:30 – 18:00 Afternoon',
    description:
      'Four walled garden casitas nestled amid centenary olive trees and rosemary hedges, each built around a private heated sage-stone plunge pool.',
    image: HOTEL_IMAGES.suitePool,
  },
  {
    id: 'east-wing',
    code: '05',
    name: 'Limestone Horizon Wing',
    category: 'suites',
    categoryLabel: 'Suites',
    x: 575,
    y: 170,
    walkTime: '2 min from Courtyard',
    bestLight: '07:00 – 09:30 Dawn',
    description:
      'Quiet suites tucked along the eastern terrace edge, defined by sculptural freestanding travertine tubs opening straight to olive hills and sea.',
    image: HOTEL_IMAGES.suiteBath,
  },
  {
    id: 'residence-point',
    code: '06',
    name: 'The Solena Residence',
    category: 'suites',
    categoryLabel: 'Private Villa',
    x: 685,
    y: 235,
    walkTime: '4 min from Courtyard',
    bestLight: 'All-day exposure',
    description:
      'Our secluded three-bedroom cliffside residence perched on the eastern ridge with its own infinity pool and private stone sea access.',
    image: HOTEL_IMAGES.heroPool,
    experienceId: 'sunset-aperitivo',
  },
  {
    id: 'cove-pergola',
    code: '07',
    name: 'Cove Pergola & Sea Ledge',
    category: 'wellness',
    categoryLabel: 'Sea & Cove',
    x: 415,
    y: 398,
    walkTime: '5 min downhill',
    bestLight: '16:00 – 18:30 Golden Hour',
    description:
      'Descend forty hand-laid limestone steps to our shaded pergola and flat coastal swimming ledge beside clear sheltered turquoise water.',
    image: HOTEL_IMAGES.afternoonCove,
    experienceId: 'cove-pergola-wine',
  },
  {
    id: 'spa-grotto',
    code: '08',
    name: 'Botanical Bathhouse',
    category: 'wellness',
    categoryLabel: 'Wellness',
    x: 225,
    y: 325,
    walkTime: '4 min from Courtyard',
    bestLight: '14:00 – 17:00 Quiet Hours',
    description:
      'A vaulted limestone sanctuary offering rosemary salt scrubs, cold herbal plunge troughs, and open-air massage tables beneath pine shade.',
    image: HOTEL_IMAGES.suiteBath,
    experienceId: 'botanical-ritual',
  },
];

export type ExperienceCategory = 'sea' | 'dining' | 'wellness' | 'culture';

export interface CuratedExperience {
  id: string;
  title: string;
  category: ExperienceCategory;
  categoryLabel: string;
  defaultTime: string;
  duration: string;
  location: string;
  costLabel: string;
  description: string;
}

export const CURATED_EXPERIENCES: CuratedExperience[] = [
  {
    id: 'morning-swim',
    title: 'First Light Pool & Espresso',
    category: 'wellness',
    categoryLabel: 'Wellness',
    defaultTime: '07:45',
    duration: '1 hr',
    location: 'Main Infinity Terrace',
    costLabel: 'Included',
    description: 'Quiet unhurried laps before breakfast followed by freshly pulled espresso and warm ensaimada.',
  },
  {
    id: 'coastal-breakfast',
    title: 'Courtyard Wood-Oven Breakfast',
    category: 'dining',
    categoryLabel: 'Dining',
    defaultTime: '09:00',
    duration: '1.5 hrs',
    location: 'Main Courtyard',
    costLabel: 'Included',
    description: 'Seasonal figs, farm goat cheese, toasted sourdough, estate olive oil, and pressed orange juice.',
  },
  {
    id: 'llaut-charter',
    title: 'Traditional Llaut Cove Sail',
    category: 'sea',
    categoryLabel: 'Sea',
    defaultTime: '11:00',
    duration: '3 hrs',
    location: 'Cala Solena Mooring',
    costLabel: '€240 / boat',
    description: 'Skippered timber boat charter visiting hidden limestone sea caves with snorkels and chilled towels.',
  },
  {
    id: 'botanical-ritual',
    title: 'Sea Salt & Rosemary Bath Ritual',
    category: 'wellness',
    categoryLabel: 'Wellness',
    defaultTime: '14:30',
    duration: '75 min',
    location: 'Botanical Bathhouse',
    costLabel: '€165 / guest',
    description: 'Exfoliating coastal salt polish and deep restorative oil massage in the vaulted limestone suite.',
  },
  {
    id: 'cove-pergola-wine',
    title: 'Afternoon Malvasía at the Pergola',
    category: 'dining',
    categoryLabel: 'Dining',
    defaultTime: '17:00',
    duration: '1 hr',
    location: 'Cove Pergola',
    costLabel: '€58 / pair',
    description: 'A chilled bottle of island white wine with marinated olives and salted almonds above the turquoise bay.',
  },
  {
    id: 'sunset-aperitivo',
    title: 'Headland Vermouth Hour',
    category: 'dining',
    categoryLabel: 'Dining',
    defaultTime: '19:15',
    duration: '1 hr',
    location: 'South Terrace',
    costLabel: '€34 / guest',
    description: 'House-infused bitter orange vermouth served on the cliff parapet as shadows stretch across the water.',
  },
  {
    id: 'courtyard-supper',
    title: 'Candlelit Arcade Tasting Supper',
    category: 'dining',
    categoryLabel: 'Dining',
    defaultTime: '21:00',
    duration: '2 hrs',
    location: 'Main Courtyard',
    costLabel: '€115 / guest',
    description: 'Four-course coastal menu centered on day-boat fish grilled over olive wood with cellar pairings.',
  },
  {
    id: 'ceramic-studio',
    title: 'Village Ceramicist Visit',
    category: 'culture',
    categoryLabel: 'Culture',
    defaultTime: '10:30',
    duration: '2 hrs',
    location: 'Santanyí Workshop (15 min)',
    costLabel: '€95 / guest',
    description: 'Private morning studio tour with local stoneware makers crafting our dining vessels and vases.',
  },
  {
    id: 'cliff-yoga',
    title: 'Sunrise Cliffside Flow',
    category: 'wellness',
    categoryLabel: 'Wellness',
    defaultTime: '08:00',
    duration: '1 hr',
    location: 'East Olive Terrace',
    costLabel: 'Included',
    description: 'Gentle guided breathwork and stretching overlooking the morning horizon.',
  },
  {
    id: 'olive-press',
    title: 'Estate Olive Oil Tasting',
    category: 'culture',
    categoryLabel: 'Culture',
    defaultTime: '16:00',
    duration: '45 min',
    location: 'Cellar Vault',
    costLabel: 'Included',
    description: 'Guided flight of three single-harvest cold-pressed oils alongside warm rustic bread and sea salt.',
  },
];

export interface ItineraryItem {
  uid: string;
  title: string;
  time: string;
  duration: string;
  location: string;
  categoryLabel: string;
  notes: string;
}

export interface ItineraryDay {
  dayNumber: number;
  label: string;
  items: ItineraryItem[];
}

export const INITIAL_ITINERARY: ItineraryDay[] = [
  {
    dayNumber: 1,
    label: 'Arrival & First Dusk',
    items: [
      {
        uid: 'd1-1',
        title: 'Afternoon Malvasía at the Pergola',
        time: '17:00',
        duration: '1 hr',
        location: 'Cove Pergola',
        categoryLabel: 'Dining',
        notes: 'Check in and walk down to the lower ledge before sunset.',
      },
      {
        uid: 'd1-2',
        title: 'Candlelit Arcade Tasting Supper',
        time: '21:00',
        duration: '2 hrs',
        location: 'Main Courtyard',
        categoryLabel: 'Dining',
        notes: 'Ask for the corner table under the center arch.',
      },
    ],
  },
  {
    dayNumber: 2,
    label: 'Sea Caves & Stillness',
    items: [
      {
        uid: 'd2-1',
        title: 'First Light Pool & Espresso',
        time: '07:45',
        duration: '1 hr',
        location: 'Main Infinity Terrace',
        categoryLabel: 'Wellness',
        notes: 'Swim before the terrace fills.',
      },
      {
        uid: 'd2-2',
        title: 'Traditional Llaut Cove Sail',
        time: '11:00',
        duration: '3 hrs',
        location: 'Cala Solena Mooring',
        categoryLabel: 'Sea',
        notes: 'Bring linen overshirt and reef-safe sun balm.',
      },
      {
        uid: 'd2-3',
        title: 'Sea Salt & Rosemary Bath Ritual',
        time: '15:30',
        duration: '75 min',
        location: 'Botanical Bathhouse',
        categoryLabel: 'Wellness',
        notes: 'Book adjacent suites for unhurried transition.',
      },
    ],
  },
  {
    dayNumber: 3,
    label: 'Slow Craft & Departure',
    items: [
      {
        uid: 'd3-1',
        title: 'Courtyard Wood-Oven Breakfast',
        time: '09:00',
        duration: '1.5 hrs',
        location: 'Main Courtyard',
        categoryLabel: 'Dining',
        notes: 'Try the fig preserve and roasted almonds.',
      },
      {
        uid: 'd3-2',
        title: 'Village Ceramicist Visit',
        time: '10:30',
        duration: '2 hrs',
        location: 'Santanyí Workshop',
        categoryLabel: 'Culture',
        notes: 'Private driver departs main gate at 10:15.',
      },
    ],
  },
];

export interface BookingEnhancement {
  id: string;
  label: string;
  price: number;
  billing: 'stay' | 'night';
  description: string;
}

export const BOOKING_ENHANCEMENTS: BookingEnhancement[] = [
  {
    id: 'airport-transfer',
    label: 'Private Coastal Transfer',
    price: 120,
    billing: 'stay',
    description: 'Chauffeured sedan from Palma Airport (PMI) with chilled citrus water.',
  },
  {
    id: 'welcome-supper',
    label: 'Arrival Courtyard Supper',
    price: 195,
    billing: 'stay',
    description: 'Reserved candlelit table for two with wine pairing on your first night.',
  },
  {
    id: 'llaut-morning',
    label: 'Private Llaut Boat Morning',
    price: 240,
    billing: 'stay',
    description: 'Three-hour timber boat excursion departing directly from Cala Solena.',
  },
];

export function formatEUR(amount: number): string {
  return `€${amount.toLocaleString('en-US')}`;
}

export function formatDisplayDate(iso: string): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 0;
  const [y1, m1, d1] = checkIn.split('-').map(Number);
  const [y2, m2, d2] = checkOut.split('-').map(Number);
  const a = new Date(y1, m1 - 1, d1).getTime();
  const b = new Date(y2, m2 - 1, d2).getTime();
  const diff = Math.round((b - a) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
}
