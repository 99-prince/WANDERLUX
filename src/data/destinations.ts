// DEMO CONTENT — structured so a backend can supply the same shapes later.
// Coordinates are approximate and unverified. Hours, fees, ratings are intentionally left unfilled.

export type Level = 'country' | 'state' | 'city' | 'place'
export type Interest = 'history' | 'photography' | 'adventure' | 'food' | 'nature' | 'culture' | 'shopping'
export type Kind = 'Fort' | 'Palace' | 'Museum' | 'Monument' | 'Water' | 'Observatory'
export type FactStatus = 'verified' | 'estimate' | 'missing'
export interface Fact { value: string | null; status: FactStatus }
export interface PhotoSpot {
  name: string
  type: 'Sunrise' | 'Sunset' | 'Architecture' | 'Night' | 'Portrait' | 'Landscape' | 'Hidden viewpoint'
  bestTime: string
  lighting: string
  restrictions: string
  image: string
}
export interface Info { bestTime: string; budget: string; duration: string; language: string; currency: string; notes: string[] }

export interface Node {
  id: string
  slug: string
  level: Level
  parentId: string | null
  name: string
  tagline: string
  description: string
  image: string
  tags: string[]
  coords: [number, number] // [lat, lng]
  popularity: number
  relevance: number
  rating: number | null
  info?: Info
  isoNum?: number
  highlights?: { title: string; text: string }[]
  food?: { name: string; note: string }[]
  culture?: { name: string; note: string }[]
}

export interface Place extends Node {
  level: 'place'
  kind: Kind
  order: number
  zone: string
  built: string
  history: string
  whyVisit: string
  address: Fact
  hours: Fact
  ticket: Fact
  bestTimeOfDay: string
  bestSeason: string
  duration: string
  durationHrs: number
  photoSpots: PhotoSpot[]
  restrictions: Fact
  accessibility: Fact
  facilities: Fact
  safety: string[]
  nearby: string[]
  sources: { label: string; url: string }[]
  lastUpdated: string
  gallery: string[]
  interests: Interest[]
  hidden?: boolean
  accent: string
}

export const img = (id: string, w = 1600) => `https://images.unsplash.com/photo-${id}?w=${w}&q=75&auto=format&fit=crop`

const IMG = {
  hawa: '1706961121783-4ae6c933983a',
  hawaWide: '1477587458883-47145ed94245',
  hawaAlt: '1603262110263-fb0112e7cc33',
  amer: '1648217516771-74a081268aac',
  amerAlt: '1524309784716-6a4be8299c7f',
  palace: '1667099639128-4b10f464f4a2',
  palaceDoor: '1716534134003-ba47907e119b',
  jantar: '1602643163983-ed0babc39797',
  nahar: '1653495484044-479eeabe94ab',
  naharAerial: '1622225399403-548e2df0c908',
  jaigarh: '1681642153169-e5daa77025da',
  jaigarhLand: '1660416432340-3774fdf32b31',
  jal: '1661924326425-c14a6426d989',
  jalBirds: '1477586957327-847a0f3f4fe3',
  jalHill: '1504705759706-c5ee7158f8bb',
  albert: '1602339752474-f77aa7bcaecd',
  albertAlt: '1653730103294-9ba5edd1f349',
  patrika: '1757237367150-3c134720f075',
  patrikaAlt: '1642006139624-6313327f92f1',
  panna: '1698054634369-3e5ddec1a309',
  pannaAlt: '1677643096169-a9d1ab886510',
  desert: '1605944087400-8a5992d7b066',
  camels: '1697464026024-046547ebd141',
  kyoto: '1624253321171-1be53e12f5f4',
  amalfi: '1533656338503-b22f63e96cd8',
  iceland: '1500043357865-c6b8827edf10',
  marrakech: '1597212618440-806262de4f6b',
}
export { IMG }

const DAY = '2026-10-14'

const spot = (name: string, type: PhotoSpot['type'], bestTime: string, lighting: string, image: string, restrictions = 'Not verified — check signage and ask staff on arrival.'): PhotoSpot =>
  ({ name, type, bestTime, lighting, restrictions, image: img(image, 900) })

const missing: Fact = { value: null, status: 'missing' }
const SRC_HILL = { label: 'UNESCO — Hill Forts of Rajasthan', url: 'https://whc.unesco.org/en/list/247' }
const SRC_JM = { label: 'UNESCO — Jantar Mantar, Jaipur', url: 'https://whc.unesco.org/en/list/1338' }

type PlaceInput = Omit<Place, 'level' | 'parentId' | 'address' | 'hours' | 'ticket' | 'restrictions' | 'accessibility' | 'facilities' | 'lastUpdated' | 'rating' | 'tags' | 'image' | 'sources'> & {
  imageId: string
  sources?: Place['sources']
}
const P = (p: PlaceInput): Place => {
  const { imageId, sources, ...rest } = p
  return {
    ...rest,
    level: 'place',
    parentId: 'jaipur',
    image: img(imageId, 1800),
    tags: [rest.kind.toLowerCase(), ...rest.interests, ...(rest.hidden ? ['hidden'] : [])],
    rating: null,
    address: { value: null, status: 'missing' },
    hours: missing,
    ticket: missing,
    restrictions: missing,
    accessibility: missing,
    facilities: missing,
    sources: sources ?? [],
    lastUpdated: DAY,
  }
}

export const countries: Node[] = [
  {
    id: 'india', slug: 'india', level: 'country', parentId: null, name: 'India', isoNum: 356,
    tagline: 'A civilisation told in sandstone, spice and sunrise',
    description: 'From Himalayan ridgelines to the palaces of Rajasthan, India layers four thousand years of living history into every street. Our demo starts in the pink city of Jaipur.',
    image: img(IMG.desert, 1800), tags: ['history', 'culture', 'food', 'photography'], coords: [22.5, 79], popularity: 98, relevance: 96, rating: null,
    info: { bestTime: 'Oct – Mar (varies by region)', budget: 'Wide range — estimate only', duration: '2–3 weeks for a first visit', language: 'Hindi, English, 20+ regional languages', currency: 'Indian Rupee (INR)', notes: ['Seasons differ sharply between north, south and the Himalaya.', 'Check visa rules with official government sources.'] },
    highlights: [
      { title: 'Palaces & forts', text: 'Rajasthan\'s hill forts are among the most dramatic in Asia.' },
      { title: 'Living cuisine', text: 'Every state has its own table — from thalis to street chaat.' },
      { title: 'Festival calendar', text: 'Diwali, Holi and regional fairs transform entire cities.' },
    ],
  },
  {
    id: 'japan', slug: 'japan', level: 'country', parentId: null, name: 'Japan', isoNum: 392,
    tagline: 'Where quiet ritual meets neon velocity',
    description: 'Temple lanes at dawn, bullet trains at noon, izakaya lanterns by night. Japan rewards the slow traveller and the planner alike.',
    image: img(IMG.kyoto, 1800), tags: ['culture', 'food', 'nature', 'photography'], coords: [36, 138], popularity: 96, relevance: 90, rating: null,
    info: { bestTime: 'Mar – May, Oct – Nov', budget: 'Mid to high — estimate only', duration: '10–14 days', language: 'Japanese', currency: 'Japanese Yen (JPY)', notes: ['Demo country — place data not yet curated.'] },
  },
  {
    id: 'italy', slug: 'italy', level: 'country', parentId: null, name: 'Italy', isoNum: 380,
    tagline: 'Cliffside villages and long, golden lunches',
    description: 'A coastline of lemon terraces, Renaissance cities and tables that make time disappear.',
    image: img(IMG.amalfi, 1800), tags: ['food', 'history', 'culture', 'nature'], coords: [42.5, 12.5], popularity: 94, relevance: 88, rating: null,
    info: { bestTime: 'Apr – Jun, Sep – Oct', budget: 'Mid to high — estimate only', duration: '7–12 days', language: 'Italian', currency: 'Euro (EUR)', notes: ['Demo country — place data not yet curated.'] },
  },
  {
    id: 'iceland', slug: 'iceland', level: 'country', parentId: null, name: 'Iceland', isoNum: 352,
    tagline: 'Fire, ice and the northern lights',
    description: 'Black-sand beaches, glacial lagoons and skies that put on a show for those who wait.',
    image: img(IMG.iceland, 1800), tags: ['nature', 'adventure', 'photography'], coords: [64.9, -18.5], popularity: 90, relevance: 86, rating: null,
    info: { bestTime: 'Jun – Aug (midnight sun), Sep – Mar (aurora)', budget: 'High — estimate only', duration: '6–9 days', language: 'Icelandic', currency: 'Icelandic Króna (ISK)', notes: ['Demo country — place data not yet curated.'] },
  },
  {
    id: 'morocco', slug: 'morocco', level: 'country', parentId: null, name: 'Morocco', isoNum: 504,
    tagline: 'Medinas, minarets and the Atlas at your back',
    description: 'Labyrinthine souks, riad courtyards and desert horizons, all within a few hours of each other.',
    image: img(IMG.marrakech, 1800), tags: ['culture', 'shopping', 'food', 'photography'], coords: [31.8, -7], popularity: 89, relevance: 84, rating: null,
    info: { bestTime: 'Mar – May, Sep – Nov', budget: 'Low to mid — estimate only', duration: '7–10 days', language: 'Arabic, Amazigh, French', currency: 'Moroccan Dirham (MAD)', notes: ['Demo country — place data not yet curated.'] },
  },
]

const states: Node[] = [
  {
    id: 'rajasthan', slug: 'rajasthan', level: 'state', parentId: 'india', name: 'Rajasthan',
    tagline: 'The land of kings',
    description: 'Thar Desert dunes, lake palaces and the UNESCO-listed hill forts. Rajasthan is India\'s most theatrical landscape.',
    image: img(IMG.camels, 1800), tags: ['history', 'photography', 'culture', 'adventure'], coords: [26.9, 74.3], popularity: 95, relevance: 94, rating: null,
    info: { bestTime: 'Oct – Mar', budget: 'Flexible — estimate only', duration: '7–10 days for the main circuit', language: 'Hindi, Rajasthani', currency: 'INR', notes: ['Summers (Apr–Jun) are extremely hot.', 'Jaipur, Jodhpur, Udaipur and Jaisalmer form the classic circuit.'] },
    highlights: [
      { title: 'Hill forts', text: 'Six UNESCO-listed forts crown ridgelines across the state.' },
      { title: 'Desert nights', text: 'Camp under a sky almost free of city light.' },
      { title: 'Craft traditions', text: 'Block printing, blue pottery, miniature painting.' },
    ],
  },
  { id: 'kyoto-pref', slug: 'kyoto-prefecture', level: 'state', parentId: 'japan', name: 'Kyoto Prefecture', tagline: 'Imperial capital for a thousand years', description: 'Temples, tea houses and wooden machiya streets.', image: img(IMG.kyoto, 1600), tags: ['culture', 'history'], coords: [35.0, 135.7], popularity: 92, relevance: 90, rating: null, info: { bestTime: 'Late Mar – Apr, Nov', budget: 'Estimate pending', duration: '3–4 days', language: 'Japanese', currency: 'JPY', notes: ['Demo region.'] } },
  { id: 'campania', slug: 'campania', level: 'state', parentId: 'italy', name: 'Campania', tagline: 'Naples, Pompeii and the Amalfi Coast', description: 'Volcanic soil, lemon groves and a coastline carved by cliffs.', image: img(IMG.amalfi, 1600), tags: ['food', 'nature'], coords: [40.8, 14.8], popularity: 90, relevance: 86, rating: null, info: { bestTime: 'May – Jun, Sep', budget: 'Estimate pending', duration: '4–6 days', language: 'Italian', currency: 'EUR', notes: ['Demo region.'] } },
  { id: 'southern-iceland', slug: 'southern-region', level: 'state', parentId: 'iceland', name: 'Southern Region', tagline: 'Waterfalls, glaciers, black sand', description: 'The Ring Road\'s most photographed stretch.', image: img(IMG.iceland, 1600), tags: ['nature', 'photography'], coords: [63.8, -19.5], popularity: 91, relevance: 90, rating: null, info: { bestTime: 'Jun – Aug', budget: 'Estimate pending', duration: '3–4 days', language: 'Icelandic', currency: 'ISK', notes: ['Demo region.'] } },
  { id: 'marrakech-safi', slug: 'marrakech-safi', level: 'state', parentId: 'morocco', name: 'Marrakech-Safi', tagline: 'The red city and its mountains', description: 'Medina, palaces and the High Atlas on the horizon.', image: img(IMG.marrakech, 1600), tags: ['culture', 'shopping'], coords: [31.6, -8.0], popularity: 88, relevance: 84, rating: null, info: { bestTime: 'Mar – May', budget: 'Estimate pending', duration: '3–4 days', language: 'Arabic, French', currency: 'MAD', notes: ['Demo region.'] } },
]

const cities: Node[] = [
  {
    id: 'jaipur', slug: 'jaipur', level: 'city', parentId: 'rajasthan', name: 'Jaipur',
    tagline: 'The Pink City, planned by the stars',
    description: 'Founded in 1727 by Maharaja Sawai Jai Singh II, Jaipur is one of India\'s earliest planned cities. Rose-washed bazaars sit beneath hilltop forts, and an astronomical observatory still tells the time by shadow.',
    image: img(IMG.hawaWide, 2000), tags: ['history', 'photography', 'culture', 'food', 'shopping'], coords: [26.9124, 75.7873], popularity: 100, relevance: 100, rating: null,
    info: { bestTime: 'Oct – Mar (cool, dry)', budget: '₹3,000–9,000 / day per person (rough estimate)', duration: '2–3 days', language: 'Hindi, Rajasthani, English', currency: 'Indian Rupee (INR)', notes: ['Apr–Jun regularly exceeds 40 °C — plan forts for early morning.', 'Weather summary will connect to a live data provider; none is shown here.', 'Dress modestly at religious sites.'] },
    highlights: [
      { title: 'Sunrise at the forts', text: 'Amer and Nahargarh are quietest and warmest-lit at first light.' },
      { title: 'A day inside the old city', text: 'Hawa Mahal, City Palace and Jantar Mantar sit within a short walk of each other.' },
      { title: 'Evening on the water', text: 'Jal Mahal glows at dusk from the Man Sagar promenade.' },
    ],
    food: [
      { name: 'Dal baati churma', note: 'Baked wheat balls, lentils and sweet crumble — the Rajasthani classic.' },
      { name: 'Pyaaz kachori', note: 'Flaky, spiced onion pastry, a Jaipur breakfast staple.' },
      { name: 'Ghewar', note: 'Honeycomb-textured sweet, seasonal around Teej.' },
      { name: 'Laal maas', note: 'Fiery mutton curry from royal hunting kitchens.' },
    ],
    culture: [
      { name: 'Block printing', note: 'Hand-stamped textiles — workshops operate around Sanganer and Bagru.' },
      { name: 'Blue pottery', note: 'A Jaipur craft glazed with cobalt and turquoise.' },
      { name: 'Folk music & puppetry', note: 'Kathputli traditions performed in evening shows across the city.' },
    ],
  },
  { id: 'kyoto', slug: 'kyoto', level: 'city', parentId: 'kyoto-pref', name: 'Kyoto', tagline: 'Pagodas above narrow lanes', description: 'Over a thousand temples and the last geisha districts in Japan.', image: img(IMG.kyoto, 1800), tags: ['culture', 'history'], coords: [35.0116, 135.7681], popularity: 95, relevance: 92, rating: null, info: { bestTime: 'Apr, Nov', budget: 'Estimate pending', duration: '3 days', language: 'Japanese', currency: 'JPY', notes: ['Demo city — attractions not yet added.'] } },
  { id: 'amalfi', slug: 'amalfi', level: 'city', parentId: 'campania', name: 'Amalfi', tagline: 'Lemon terraces above the sea', description: 'A small maritime republic turned cliffside postcard.', image: img(IMG.amalfi, 1800), tags: ['food', 'nature'], coords: [40.634, 14.6027], popularity: 91, relevance: 86, rating: null, info: { bestTime: 'Jun, Sep', budget: 'Estimate pending', duration: '2 days', language: 'Italian', currency: 'EUR', notes: ['Demo city — attractions not yet added.'] } },
  { id: 'vik', slug: 'vik', level: 'city', parentId: 'southern-iceland', name: 'Vík', tagline: 'Black sand and basalt sea stacks', description: 'Iceland\'s southernmost village, wrapped in moss and mist.', image: img(IMG.iceland, 1800), tags: ['nature', 'photography'], coords: [63.4186, -19.006], popularity: 89, relevance: 88, rating: null, info: { bestTime: 'Jun – Aug', budget: 'Estimate pending', duration: '1–2 days', language: 'Icelandic', currency: 'ISK', notes: ['Demo city — attractions not yet added.'] } },
  { id: 'marrakech', slug: 'marrakech', level: 'city', parentId: 'marrakech-safi', name: 'Marrakech', tagline: 'Rose-walled medina beneath the Atlas', description: 'Souks, riads and the call to prayer from the Koutoubia.', image: img(IMG.marrakech, 1800), tags: ['culture', 'shopping'], coords: [31.6295, -7.9811], popularity: 90, relevance: 85, rating: null, info: { bestTime: 'Mar – May', budget: 'Estimate pending', duration: '3 days', language: 'Arabic, French', currency: 'MAD', notes: ['Demo city — attractions not yet added.'] } },
]

export const placeList: Place[] = [
  P({
    id: 'hawa-mahal', slug: 'hawa-mahal', name: 'Hawa Mahal', kind: 'Palace', order: 6, zone: 'Old City', imageId: IMG.hawa,
    tagline: 'The Palace of Winds — 953 small windows catching the breeze',
    description: 'A five-storey honeycomb of pink and red sandstone, built so royal women could watch street life unseen.',
    built: '1799', coords: [26.9239, 75.8267], popularity: 99, relevance: 98,
    history: 'Commissioned in 1799 by Maharaja Sawai Pratap Singh and credited to architect Lal Chand Ustad, the façade is shaped like the crown of Krishna. Its jharokhas (latticed windows) allowed cooling airflow and private viewing of processions below.',
    whyVisit: 'It is the defining image of Jaipur — and best appreciated from across the street at sunrise, when the sandstone turns from rose to amber.',
    bestTimeOfDay: 'Sunrise (façade is front-lit, streets are quiet)', bestSeason: 'Oct – Mar', duration: '1 – 1.5 hours', durationHrs: 1.25,
    photoSpots: [
      spot('Rooftop cafés opposite the façade', 'Sunrise', '30 min after sunrise', 'Warm side-light on the east-facing front', IMG.hawa),
      spot('Street-level wide angle', 'Architecture', 'Early morning', 'Soft, even; fewer crowds', IMG.hawaAlt),
      spot('Ceremonial procession lane', 'Portrait', 'Mid-morning', 'Open shade; vivid colour', IMG.hawaWide),
    ],
    safety: ['Mind traffic — the viewing street is busy.', 'Politely decline unsolicited guides and touts.', 'Rooftop viewpoints vary in quality; compare before paying.'],
    nearby: ['city-palace', 'jantar-mantar', 'albert-hall'], interests: ['history', 'photography', 'culture'], accent: '#d98a6c',
    gallery: [IMG.hawa, IMG.hawaWide, IMG.hawaAlt], sources: [],
  }),
  P({
    id: 'amer-fort', slug: 'amer-fort', name: 'Amer Fort', kind: 'Fort', order: 2, zone: 'Amer', imageId: IMG.amer,
    tagline: 'A ridge-top citadel mirrored in Maota Lake',
    description: 'Golden sandstone and white marble ramparts climbing the Aravalli hills above Maota Lake.',
    built: '1592 (begun)', coords: [26.9855, 75.8513], popularity: 98, relevance: 97,
    history: 'Raja Man Singh I began construction in 1592; later rulers, notably Sawai Jai Singh I, extended it. Amer was the Kachwaha capital before Jaipur was founded. It is part of the UNESCO World Heritage listing "Hill Forts of Rajasthan" (2013).',
    whyVisit: 'The approach, the mirror-work of Sheesh Mahal and the sweeping view along the fort walls make this the most cinematic half-day in the region.',
    bestTimeOfDay: 'Early morning, before tour groups arrive', bestSeason: 'Oct – Mar', duration: '2.5 – 3 hours', durationHrs: 2.75,
    photoSpots: [
      spot('Maota Lake shoreline', 'Sunrise', 'First light', 'Fort glows against a dark hillside', IMG.amer),
      spot('Ganesh Pol courtyards', 'Architecture', 'Mid-morning', 'Even shade, rich ornament', IMG.amerAlt),
      spot('Rampart walk toward Jaigarh', 'Landscape', 'Late afternoon', 'Low sun along the walls', IMG.jaigarhLand),
    ],
    safety: ['Carry water; the climb is exposed.', 'Elephant rides raise animal-welfare concerns — consider walking or a jeep.', 'Wear shoes with grip on polished stone ramps.'],
    nearby: ['jaigarh-fort', 'panna-meena-ka-kund', 'jal-mahal'], interests: ['history', 'photography', 'adventure'], accent: '#e0b46a',
    gallery: [IMG.amer, IMG.amerAlt, IMG.jaigarhLand], sources: [SRC_HILL],
  }),
  P({
    id: 'city-palace', slug: 'city-palace', name: 'City Palace', kind: 'Palace', order: 7, zone: 'Old City', imageId: IMG.palace,
    tagline: 'A royal residence that is still a royal residence',
    description: 'A courtyard complex of palaces, gates and museums blending Rajput, Mughal and European design.',
    built: '1729 – 1732', coords: [26.9258, 75.8237], popularity: 94, relevance: 93,
    history: 'Raised under Sawai Jai Singh II as the seat of the new capital, with later additions by successive maharajas. Parts remain the residence of the Jaipur royal family while other wings are museums.',
    whyVisit: 'Painted gateways, textile and armoury galleries, and courtyards where the pink city\'s royal ceremony still feels alive.',
    bestTimeOfDay: 'Morning, then step out for the old city bazaars', bestSeason: 'Oct – Mar', duration: '2 – 2.5 hours', durationHrs: 2.25,
    photoSpots: [
      spot('Peacock Gate (Pritam Niwas Chowk)', 'Architecture', 'Mid-morning', 'Soft reflected light on enamel colours', IMG.palaceDoor),
      spot('Outer courtyards', 'Portrait', 'Late afternoon', 'Open shade', IMG.palace),
    ],
    safety: ['Keep valuables secure in busy courtyards.', 'Interior photography rules vary by gallery — check before shooting.'],
    nearby: ['jantar-mantar', 'hawa-mahal', 'albert-hall'], interests: ['history', 'culture', 'photography'], accent: '#d6ba86',
    gallery: [IMG.palace, IMG.palaceDoor], sources: [],
  }),
  P({
    id: 'jantar-mantar', slug: 'jantar-mantar', name: 'Jantar Mantar', kind: 'Observatory', order: 8, zone: 'Old City', imageId: IMG.jantar,
    tagline: 'Giant instruments that read the sky by shadow',
    description: 'Eighteenth-century astronomical instruments built from stone and marble, some still accurate to a couple of seconds.',
    built: '1724 – 1734', coords: [26.9247, 75.8246], popularity: 90, relevance: 91,
    history: 'Sawai Jai Singh II built five observatories across northern India; the Jaipur example is the largest and best preserved. It is inscribed as a UNESCO World Heritage Site (2010) and includes the Samrat Yantra, one of the world\'s largest stone sundials.',
    whyVisit: 'Sculptural geometry that rewards photographers and the curious alike — shadows are the main character.',
    bestTimeOfDay: 'Late morning to early afternoon (strongest shadows)', bestSeason: 'Oct – Mar', duration: '1 – 1.5 hours', durationHrs: 1.25,
    photoSpots: [
      spot('Samrat Yantra staircase', 'Architecture', '10:30 – 13:00', 'Hard light draws crisp shadow lines', IMG.jantar),
      spot('Chakra Yantra detail', 'Hidden viewpoint', 'Late afternoon', 'Angled side-light', IMG.hawaAlt),
    ],
    safety: ['Little shade — bring sun protection.', 'Steps can be slippery; avoid climbing restricted instruments.'],
    nearby: ['city-palace', 'hawa-mahal'], interests: ['history', 'photography', 'culture'], accent: '#e9c987',
    gallery: [IMG.jantar, IMG.hawaAlt], sources: [SRC_JM],
  }),
  P({
    id: 'nahargarh-fort', slug: 'nahargarh-fort', name: 'Nahargarh Fort', kind: 'Fort', order: 5, zone: 'Aravalli ridge', imageId: IMG.nahar,
    tagline: 'Sunset over a pink grid, from the ridge above it',
    description: 'A ridge fort overlooking Jaipur, famous for its sweeping dusk views.',
    built: '1734', coords: [26.9373, 75.8155], popularity: 88, relevance: 90,
    history: 'Built in 1734 by Sawai Jai Singh II as a defensive outpost, later expanded. Its name is commonly translated as "abode of tigers".',
    whyVisit: 'The best vantage point to see Jaipur\'s planned grid melt into evening haze, with Jal Mahal visible on clear days.',
    bestTimeOfDay: 'Late afternoon into sunset', bestSeason: 'Oct – Mar', duration: '1.5 – 2 hours', durationHrs: 1.75,
    photoSpots: [
      spot('Western rampart', 'Sunset', '45 min before sunset', 'Golden hour with long city shadows', IMG.naharAerial),
      spot('Stone approach path', 'Landscape', 'Late afternoon', 'Warm raking light on the walls', IMG.nahar),
      spot('Ridge after dark', 'Night', 'Blue hour', 'City light-trails; bring a tripod if permitted', IMG.naharAerial),
    ],
    safety: ['Plan your descent before dark; the road is winding.', 'Keep back from unfenced edges.'],
    nearby: ['jaigarh-fort', 'hawa-mahal', 'jal-mahal'], interests: ['photography', 'adventure', 'history'], accent: '#e08e5e',
    gallery: [IMG.nahar, IMG.naharAerial], sources: [SRC_HILL],
  }),
  P({
    id: 'jaigarh-fort', slug: 'jaigarh-fort', name: 'Jaigarh Fort', kind: 'Fort', order: 3, zone: 'Aravalli ridge', imageId: IMG.jaigarh,
    tagline: 'The fort of victory and the world\'s largest wheeled cannon',
    description: 'A fortress of long ramparts above Amer, built to guard it and its treasure.',
    built: '1726', coords: [26.9853, 75.8456], popularity: 85, relevance: 86,
    history: 'Built around 1726 by Sawai Jai Singh II. It holds the Jaivana cannon, once the largest cannon on wheels in the world, cast on-site in the foundry within the fort.',
    whyVisit: 'Wide ramparts, a quiet sense of scale and a panorama over Amer Fort and Maota Lake.',
    bestTimeOfDay: 'Morning or late afternoon', bestSeason: 'Oct – Mar', duration: '1.5 – 2 hours', durationHrs: 1.75,
    photoSpots: [
      spot('Rampart view over Amer', 'Landscape', 'Late afternoon', 'Warm, side-lit hill textures', IMG.jaigarhLand),
      spot('Courtyard fountains', 'Hidden viewpoint', 'Morning', 'Soft overhead light', IMG.jaigarh),
    ],
    safety: ['Carry water; shade is limited.', 'Use caution on uneven stone.'],
    nearby: ['amer-fort', 'nahargarh-fort', 'panna-meena-ka-kund'], interests: ['history', 'photography', 'adventure'], accent: '#c9a56a',
    gallery: [IMG.jaigarh, IMG.jaigarhLand], hidden: true, sources: [SRC_HILL],
  }),
  P({
    id: 'jal-mahal', slug: 'jal-mahal', name: 'Jal Mahal', kind: 'Water', order: 4, zone: 'Man Sagar Lake', imageId: IMG.jal,
    tagline: 'A palace that floats between hills and mirror',
    description: 'A sandstone water palace seemingly adrift in the middle of Man Sagar Lake.',
    built: '18th century', coords: [26.9534, 75.8461], popularity: 86, relevance: 85,
    history: 'The palace dates to the 18th century and was later renovated. Most of it sits below the waterline when the lake is full. Interior access is generally not offered — it is best viewed from the lakeside promenade.',
    whyVisit: 'A calm, reflective pause between the fort-heavy itinerary — particularly at golden hour.',
    bestTimeOfDay: 'Golden hour and early evening', bestSeason: 'Oct – Mar (clear, still water)', duration: '30 – 45 minutes', durationHrs: 0.6,
    photoSpots: [
      spot('Lakeside promenade', 'Sunset', 'Sunset to blue hour', 'Gold on the palace, deep blue hills behind', IMG.jal),
      spot('Birdlife at the shoreline', 'Landscape', 'Early morning', 'Soft, directional light', IMG.jalBirds),
    ],
    safety: ['Stay behind lakeside railings.', 'Evenings get crowded near vendors.'],
    nearby: ['amer-fort', 'nahargarh-fort'], interests: ['photography', 'nature'], accent: '#7fa8c9',
    gallery: [IMG.jal, IMG.jalBirds, IMG.jalHill], sources: [],
  }),
  P({
    id: 'albert-hall', slug: 'albert-hall-museum', name: 'Albert Hall Museum', kind: 'Museum', order: 9, zone: 'Ram Niwas Garden', imageId: IMG.albert,
    tagline: 'Indo-Saracenic grandeur, floodlit at night',
    description: 'Jaipur\'s oldest museum, in a cream-and-pink Indo-Saracenic building inside Ram Niwas Garden.',
    built: 'Foundation 1876; opened 1887', coords: [26.9116, 75.8195], popularity: 80, relevance: 82,
    history: 'Designed by Sir Samuel Swinton Jacob, the foundation stone was laid by the Prince of Wales in 1876, and it opened as a museum in 1887. The collection spans decorative arts, textiles, metalwork and sculpture.',
    whyVisit: 'One of the best-composed buildings in the city — particularly dramatic when lit after dark.',
    bestTimeOfDay: 'Evening, for the floodlit exterior', bestSeason: 'Oct – Mar', duration: '1 – 1.5 hours', durationHrs: 1.25,
    photoSpots: [
      spot('Garden-side symmetry shot', 'Night', 'Blue hour to after dark', 'Warm floodlights against deep-blue sky', IMG.albert),
      spot('Arcade corridors', 'Architecture', 'Midday', 'Repeating arches and patterned shade', IMG.albertAlt),
    ],
    safety: ['Take care after dark in the surrounding streets.'],
    nearby: ['hawa-mahal', 'city-palace', 'patrika-gate'], interests: ['history', 'culture', 'photography'], accent: '#e6a37b',
    gallery: [IMG.albert, IMG.albertAlt], sources: [],
  }),
  P({
    id: 'patrika-gate', slug: 'patrika-gate', name: 'Patrika Gate', kind: 'Monument', order: 10, zone: 'Jawahar Circle', imageId: IMG.patrika,
    tagline: 'A modern gateway painted in the colours of the old city',
    description: 'A decorative gate at Jawahar Circle Garden, covered in miniature-style murals of Rajasthani architecture.',
    built: '2016', coords: [26.8441, 75.8084], popularity: 78, relevance: 76,
    history: 'Opened in 2016 by the Rajasthan Patrika newspaper group, with painted panels depicting Rajasthan\'s forts, palaces and traditions.',
    whyVisit: 'A colourful, symmetrical frame — popular for portraits and short stops while crossing the south of the city.',
    bestTimeOfDay: 'Early morning for fewer people', bestSeason: 'Oct – Mar', duration: '30 – 45 minutes', durationHrs: 0.6,
    photoSpots: [
      spot('Central archway', 'Portrait', 'Early morning', 'Soft frontal light on painted panels', IMG.patrika),
      spot('Garden promenade', 'Architecture', 'Late afternoon', 'Warm side-light', IMG.patrikaAlt),
    ],
    safety: ['Cross roads at the garden entrances only.'],
    nearby: ['albert-hall'], interests: ['photography', 'culture'], accent: '#e29a86',
    gallery: [IMG.patrika, IMG.patrikaAlt], sources: [],
  }),
  P({
    id: 'panna-meena-ka-kund', slug: 'panna-meena-ka-kund', name: 'Panna Meena ka Kund', kind: 'Water', order: 1, zone: 'Amer', imageId: IMG.panna,
    tagline: 'A geometry of stairs descending into still water',
    description: 'A historic stepwell near Amer with symmetrical staircases on every side.',
    built: '16th – 17th century (attributed)', coords: [26.9887, 75.8566], popularity: 72, relevance: 80,
    history: 'A traditional stepwell (baori) in the Amer area, widely attributed to the 16th–17th century. Stepwells were built to store water and offer shade for travellers and pilgrims. Exact dating should be confirmed against a primary source.',
    whyVisit: 'A little-known, graphic space that photographs beautifully — a perfect counterpoint to the fort crowds nearby.',
    bestTimeOfDay: 'Early morning or just before sunset', bestSeason: 'Oct – Mar', duration: '30 – 45 minutes', durationHrs: 0.6,
    photoSpots: [
      spot('Top-down staircase view', 'Hidden viewpoint', 'Mid-morning', 'Sun reaches steps; sharp diagonals', IMG.panna),
      spot('Edge of the water', 'Architecture', 'Late afternoon', 'Warm light grazing the steps', IMG.pannaAlt),
    ],
    safety: ['Steps can be slippery; do not step onto steps closed off by staff.', 'Water is not for swimming.'],
    nearby: ['amer-fort', 'jaigarh-fort'], interests: ['photography', 'history', 'culture'], accent: '#c5a27a',
    gallery: [IMG.panna, IMG.pannaAlt], hidden: true, sources: [],
  }),
]

export const nodes: Node[] = [...countries, ...states, ...cities, ...placeList]
export const byId = new Map(nodes.map((n) => [n.id, n]))
export const isPlace = (n: Node | undefined): n is Place => !!n && n.level === 'place'

export const chain = (n: Node): Node[] => {
  const out: Node[] = []
  let cur: Node | undefined = n
  while (cur) {
    out.unshift(cur)
    cur = cur.parentId ? byId.get(cur.parentId) : undefined
  }
  return out
}
export const pathOf = (n: Node) => '/d/' + chain(n).map((c) => c.slug).join('/')
export const childrenOf = (id: string) => nodes.filter((n) => n.parentId === id)
export const placesUnder = (id: string): Place[] => {
  const n = byId.get(id)
  if (!n) return []
  if (isPlace(n)) return [n]
  return childrenOf(id).flatMap((c) => placesUnder(c.id))
}
export const resolve = (slugs: string[]): Node | undefined => {
  let parent: string | null = null
  let found: Node | undefined
  for (const s of slugs) {
    found = nodes.find((n) => n.parentId === parent && n.slug === s)
    if (!found) return undefined
    parent = found.id
  }
  return found
}
export const levelLabel: Record<Level, string> = { country: 'Country', state: 'State / Region', city: 'City', place: 'Place' }
export const childLabel: Record<Level, string> = { country: 'States & regions', state: 'Cities', city: 'Places', place: '' }

export const km = (a: [number, number], b: [number, number]) => {
  const r = Math.PI / 180
  const dLat = (b[0] - a[0]) * r
  const dLng = (b[1] - a[1]) * r
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLng / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}

export const interests: { id: Interest; label: string }[] = [
  { id: 'history', label: 'History' }, { id: 'photography', label: 'Photography' }, { id: 'adventure', label: 'Adventure' },
  { id: 'food', label: 'Food' }, { id: 'nature', label: 'Nature' }, { id: 'culture', label: 'Culture' }, { id: 'shopping', label: 'Shopping' },
]

export const searchNodes = (q: string, tag?: string): Node[] => {
  const s = q.trim().toLowerCase()
  return nodes
    .filter((n) => {
      if (tag && !n.tags.includes(tag)) return false
      if (!s) return !!tag
      const crumbs = chain(n).map((c) => c.name).join(' ').toLowerCase()
      return crumbs.includes(s) || n.tags.some((t) => t.includes(s)) || n.description.toLowerCase().includes(s) || n.tagline.toLowerCase().includes(s)
    })
    .sort((a, b) => b.popularity - a.popularity)
}

export type GuideT = { id: string; title: string; dek: string; image: string; read: string; cityId: string; tag: string }
export const guides: GuideT[] = [
  { id: 'jaipur-2-days', title: 'Jaipur in two days', dek: 'Forts at dawn, old city by midday, the lake at dusk.', image: img(IMG.hawaWide, 1400), read: '6 min', cityId: 'jaipur', tag: 'Itinerary' },
  { id: 'jaipur-dawn', title: 'Chasing first light in Jaipur', dek: 'Where to be at sunrise, and when the crowds arrive.', image: img(IMG.amer, 1000), read: '5 min', cityId: 'jaipur', tag: 'Photography' },
  { id: 'stepwells', title: 'The quiet geometry of stepwells', dek: 'Why Panna Meena ka Kund is worth the detour.', image: img(IMG.panna, 1000), read: '4 min', cityId: 'jaipur', tag: 'Hidden gems' },
  { id: 'hill-forts', title: 'Reading the hill forts of Rajasthan', dek: 'A short field guide to Amer, Jaigarh and Nahargarh.', image: img(IMG.nahar, 1000), read: '7 min', cityId: 'jaipur', tag: 'History' },
  { id: 'heat', title: 'Travelling Rajasthan in the heat', dek: 'Timing, hydration and what to skip between April and June.', image: img(IMG.camels, 1000), read: '5 min', cityId: 'jaipur', tag: 'Practical' },
  { id: 'kyoto-lanes', title: 'Kyoto before the tour buses', dek: 'A demo guide — content pending.', image: img(IMG.kyoto, 1000), read: '—', cityId: 'kyoto', tag: 'Demo' },
]
