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
 * One Shock-Gard® panel's travels (RFID 0336108, from its trip history: 14 cycles, 39,635 miles), for the trip map on
 * /about/sustainability/. Each cycle: Dallas → Nava → the customer site → back to Dallas. Cycle 5's return leg reads
 * "Lakeland, FL → Dallas, TX, 11 mi" in the source chart; with 11 miles it's taken as Hutchins, TX (to confirm).
 */
export const TRIP_CITIES = [
  { id: 'dallas', label: 'Dallas, TX', lat: 32.7767, lon: -96.797, dx: -10, dy: -8, anchor: 'end' as const },
  { id: 'hutchins', label: 'Hutchins, TX', lat: 32.6493, lon: -96.7111, dx: 10, dy: 14 },
  { id: 'nava', label: 'Nava, Coahuila', lat: 28.4214, lon: -100.7656, dx: -10, dy: 16, anchor: 'end' as const },
  { id: 'denver', label: 'Denver, CO', lat: 39.7392, lon: -104.9903 },
  { id: 'tucson', label: 'Tucson, AZ', lat: 32.2226, lon: -110.9747, dx: -10, anchor: 'end' as const },
  { id: 'chino', label: 'Chino, CA', lat: 34.0122, lon: -117.6889, dx: -10, anchor: 'end' as const },
  { id: 'marion', label: 'Marion, OH', lat: 40.5887, lon: -83.1285, dx: -10, dy: -8, anchor: 'end' as const },
  { id: 'carlisle', label: 'Carlisle, PA', lat: 40.2015, lon: -77.1889 },
  { id: 'atlanta', label: 'Atlanta, GA', lat: 33.749, lon: -84.388 },
];
const cycle = (to: string, out: number, back: number): [string, string, number][] => [
  ['dallas', 'nava', 444],
  ['nava', to, out],
  [to, 'dallas', back],
];
export const TRIP_CYCLES: [string, string, number][][] = [
  cycle('denver', 4556, 779),
  cycle('hutchins', 441, 11),
  cycle('tucson', 1313, 941),
  cycle('carlisle', 2921, 1371),
  cycle('hutchins', 441, 11),
  cycle('marion', 1519, 1076),
  cycle('hutchins', 441, 11),
  cycle('tucson', 1313, 941),
  cycle('atlanta', 1156, 781),
  cycle('marion', 1519, 1076),
  cycle('carlisle', 2921, 1371),
  cycle('hutchins', 441, 11),
  cycle('chino', 2056, 1406),
  cycle('marion', 1519, 1076),
];
