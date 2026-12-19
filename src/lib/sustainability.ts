/**
 * Sustainability data shared between pages. Copy is edited in the Gardian CMS (doc sustainability); the strings
 * here are the fallbacks. Used by /about/sustainability/ and the Shock-Gard Circular Economy tab.
 */
import { copy } from './cms';

const T = copy('sustainability');

/** Why rail section heading, shared by both pages. */
export const RAIL_COPY = {
  caption: T('rail.caption', 'Why rail', { label: 'Caption' }),
  heading: T('rail.heading', 'Rail moves more with less', { label: 'Heading' }),
};
// Why rail: one pinned section (RailImpact.astro, after the Awwwards score block; Anton 2026-12-10) in place of the
// three separate stat screens, which stay in the saved /sustainability-hero/ version.
export const RAIL = [
  {
    id: 'fuel',
    caption: T('rail.fuel-caption', 'Fuel efficiency', { label: 'Fuel efficiency: caption' }),
    stat: T('rail.fuel-stat', '480+ miles', { label: 'Fuel efficiency: figure' }),
    big: T('rail.fuel-big', '480+', { label: 'Fuel efficiency: big number' }),
    unit: T('rail.fuel-unit', 'miles per gallon, per ton', { label: 'Fuel efficiency: unit' }),
    text: T('rail.fuel', 'U.S. freight railroads move one ton of freight more than 480 miles on a gallon of fuel, on average: three to four times more fuel-efficient than trucks.', { label: 'Fuel efficiency' }),
  },
  {
    id: 'congestion',
    caption: T('rail.congestion-caption', 'Less congestion', { label: 'Less congestion: caption' }),
    stat: T('rail.congestion-stat', 'Several hundred trucks', { label: 'Less congestion: figure' }),
    big: T('rail.congestion-big', 'Hundreds', { label: 'Less congestion: big number' }),
    unit: T('rail.congestion-unit', 'of trucks off the road per train', { label: 'Less congestion: unit' }),
    text: T('rail.congestion', 'One freight train can take several hundred trucks off the highway, which means less congestion, less wear on roads and less need to build new ones.', { label: 'Less congestion' }),
  },
  {
    id: 'emissions',
    caption: T('rail.emissions-caption', 'Lower emissions', { label: 'Lower emissions: caption' }),
    stat: T('rail.emissions-stat', 'Up to 75%', { label: 'Lower emissions: figure' }),
    big: T('rail.emissions-big', 'Up to 75%', { label: 'Lower emissions: big number' }),
    unit: T('rail.emissions-unit', 'lower greenhouse gas emissions', { label: 'Lower emissions: unit' }),
    text: T('rail.emissions', 'Moving freight by rail instead of truck lowers greenhouse gas emissions by up to 75% on average, because emissions follow fuel use.', { label: 'Lower emissions' }),
  },
];

/** The linear → circular economy sequence (EconomySequence.astro), shared by the Shock-Gard Circular Economy tab and
 * /about/sustainability/ (Anton 2026-12-10: same content on both for now). */
const LINEAR_STEPS = T.list('linear.steps', 'Natural resources · Take · Make · Consume · Dump / waste', { label: 'Steps' });

export const LINEAR_ECONOMY = {
        caption: T('linear.caption', 'One-way securement', { label: 'Caption' }),
        heading: T('linear.heading', 'One-way securement is a linear economy', { label: 'Heading' }),
        text: T('linear.text', 'Wood bracing, nails and other one-way materials follow a straight line: taken from nature, used once, then thrown away.', { label: 'Text' }),
        steps: [
          { label: LINEAR_STEPS[0] ?? 'Natural resources', image: '/images/sustainability/natural-resources.webp', alt: T('linear.alt-1', 'A forested mountain valley with a glacial lake', { hidden: true, label: 'Step 1 image alt' }) },
          { label: LINEAR_STEPS[1] ?? 'Take', image: '/images/sustainability/take.webp', alt: T('linear.alt-2', 'An open-pit mine with haul trucks on its terraces', { hidden: true, label: 'Step 2 image alt' }) },
          { label: LINEAR_STEPS[2] ?? 'Make', image: '/images/sustainability/make.webp', alt: T('linear.alt-3', 'A factory hall producing wooden pallets and bracing', { hidden: true, label: 'Step 3 image alt' }) },
          { label: LINEAR_STEPS[3] ?? 'Consume', image: '/images/sustainability/consume.webp', alt: T('linear.alt-4', 'A loading dock where a trailer is unloaded, with used wooden blocking piled by the door', { hidden: true, label: 'Step 4 image alt' }) },
          { label: LINEAR_STEPS[4] ?? 'Dump / waste', image: '/images/sustainability/dump.webp', alt: T('linear.alt-5', 'A landfill piled with discarded pallets, crates and plastic', { hidden: true, label: 'Step 5 image alt' }) },
        ],
      };

export const CIRCULAR_ECONOMY = {
        caption: T('circular.caption', 'Shock-Gard® circular economy', { label: 'Caption' }),
        heading: T('circular.heading', 'Shock-Gard® keeps securement in the loop', { label: 'Heading' }),
        text: T('circular.text', 'Shock-Gard® is a safe, re-usable shock-absorbent damage prevention system. Instead of ending as waste after one trip, it goes back into service.', { label: 'Text' }),
        note: T('circular.note', 'Draft: confirm the stages of the loop.', { label: 'Note' }),
        steps: T.list('circular.steps', 'Make · Use · Return · Reuse', { label: 'Loop stages' }),
      };

/**
 * Paper dunnage each mill would no longer use, short tons a year (2026 Shock-Gard® RFP estimate for a paper and
 * packaging producer; anonymized, largest first; 18 mills, 1,690 t in all). Drawn as the dots of the ring chart on
 * /about/sustainability/.
 */
export const MILLS = [192.0, 190.2, 188.2, 186.6, 159.0, 152.4, 131.4, 96.6, 75.1, 62.7, 54.1, 48.9, 46.5, 42.0, 36.2, 9.6, 9.4, 9.4];

/**
 * One Shock-Gard® panel's travels (RFID 00140169: 25 cycles, 73,402 miles), for the trip map on
 * /about/sustainability/.
 */
// Shock-Gard® panel SG-3-36-108-00140169, RFID trip history 12/2021–11/2025 (Anton 2026-12-19): 25 cycles. Each
// cycle: Dallas → Nava, Coahuila → the DC → back to Dallas. Hutchins and Tucson miles are from the earlier trip data;
// the other legs are estimates (great-circle distance × 1.25 for rail circuity) until real miles are supplied.
export const TRIP_CITIES = [
  { id: 'dallas', label: 'Dallas, TX', lat: 32.7767, lon: -96.797, dx: -6, dy: -10, anchor: 'end' as const },
  { id: 'hutchins', label: 'Hutchins, TX', lat: 32.6493, lon: -96.7111, dx: 10, dy: 4 },
  { id: 'arlington', label: 'Arlington, TX', lat: 32.7357, lon: -97.1081, dx: -16, dy: 16, anchor: 'end' as const },
  { id: 'houston', label: 'Houston, TX', lat: 29.7604, lon: -95.3698, dx: 10, dy: 12 },
  { id: 'nava', label: 'Nava, Coahuila', lat: 28.4214, lon: -100.7656, dx: -10, dy: 16, anchor: 'end' as const },
  { id: 'tucson', label: 'Tucson, AZ', lat: 32.2226, lon: -110.9747, dx: -10, anchor: 'end' as const },
  { id: 'ontario', label: 'Ontario, CA', lat: 34.0633, lon: -117.6509, dx: -10, dy: 6, anchor: 'end' as const },
  { id: 'benicia', label: 'Benicia, CA', lat: 38.0494, lon: -122.1586, dx: 6, dy: -9 },
  { id: 'aurora', label: 'Aurora, CO', lat: 39.7294, lon: -104.8319 },
  { id: 'northlake', label: 'Northlake, IL', lat: 41.9175, lon: -87.8956, dx: -10, dy: -8, anchor: 'end' as const },
  { id: 'greenville', label: 'Greenville, SC', lat: 34.8526, lon: -82.394 },
  { id: 'levittown', label: 'Levittown, PA', lat: 40.1551, lon: -74.8288, dx: -10, dy: 14, anchor: 'end' as const },
  { id: 'newark', label: 'Newark, NJ', lat: 40.7357, lon: -74.1724, dx: 10, dy: 8 },
  { id: 'readville', label: 'Readville, MA', lat: 42.239, lon: -71.1337, dx: -10, dy: -8, anchor: 'end' as const },
];
// miles: Nava → DC, DC → Dallas
const MILES: Record<string, [number, number]> = {
  hutchins: [441, 11],
  tucson: [1313, 941],
  arlington: [461, 23],
  houston: [423, 281],
  ontario: [1337, 1505],
  benicia: [1749, 1836],
  aurora: [1019, 820],
  northlake: [1474, 997],
  greenville: [1458, 1048],
  levittown: [2099, 1648],
  newark: [2157, 1703],
  readville: [2387, 1929],
};
const cycle = (to: string): [string, string, number][] => [
  ['dallas', 'nava', 444],
  ['nava', to, MILES[to][0]],
  [to, 'dallas', MILES[to][1]],
];
// in order, cycle 1 (12/2021) to cycle 25 (7/2025)
export const TRIP_CYCLES: [string, string, number][][] = [
  'readville', 'hutchins', 'benicia', 'readville', 'arlington', 'northlake', 'ontario', 'newark', 'arlington', 'hutchins',
  'northlake', 'readville', 'ontario', 'hutchins', 'hutchins', 'greenville', 'benicia', 'levittown', 'newark', 'aurora',
  'benicia', 'ontario', 'houston', 'benicia', 'tucson',
].map(cycle);
