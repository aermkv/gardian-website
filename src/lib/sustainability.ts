/**
 * Sustainability data shared between pages.
 */
// Why rail: one pinned section (RailImpact.astro, after the Awwwards score block; Anton 2026-12-10) in place of the
// three separate stat screens, which stay in the saved /sustainability-hero/ version.
export const RAIL = [
  {
    id: 'fuel',
    caption: 'Fuel efficiency',
    stat: '480+ miles',
    big: '480+',
    unit: 'miles per gallon, per ton',
    text: 'U.S. freight railroads move one ton of freight more than 480 miles on a gallon of fuel, on average: three to four times more fuel-efficient than trucks.',
  },
  {
    id: 'congestion',
    caption: 'Less congestion',
    stat: 'Several hundred trucks',
    big: 'Hundreds',
    unit: 'of trucks off the road per train',
    text: 'One freight train can take several hundred trucks off the highway, which means less congestion, less wear on roads and less need to build new ones.',
  },
  {
    id: 'emissions',
    caption: 'Lower emissions',
    stat: 'Up to 75%',
    big: 'Up to 75%',
    unit: 'lower greenhouse gas emissions',
    text: 'Moving freight by rail instead of truck lowers greenhouse gas emissions by up to 75% on average, because emissions follow fuel use.',
  },
];

/** The linear → circular economy sequence (EconomySequence.astro), shared by the Shock-Gard Circular Economy tab and
 * /about/sustainability/ (Anton 2026-12-10: same content on both for now). */
export const LINEAR_ECONOMY = {
        caption: 'One-way securement',
        heading: 'One-way securement is a linear economy',
        text: 'Wood bracing, nails and other one-way materials follow a straight line: taken from nature, used once, then thrown away.',
        steps: [
          { label: 'Natural resources', image: '/images/sustainability/natural-resources.webp', alt: 'A forested mountain valley with a glacial lake' },
          { label: 'Take', image: '/images/sustainability/take.webp', alt: 'An open-pit mine with haul trucks on its terraces' },
          { label: 'Make', image: '/images/sustainability/make.webp', alt: 'A factory hall producing wooden pallets and bracing' },
          { label: 'Consume', image: '/images/sustainability/consume.webp', alt: 'A loading dock where a trailer is unloaded, with used wooden blocking piled by the door' },
          { label: 'Dump / waste', image: '/images/sustainability/dump.webp', alt: 'A landfill piled with discarded pallets, crates and plastic' },
        ],
      };

export const CIRCULAR_ECONOMY = {
        caption: 'Shock-Gard® circular economy',
        heading: 'Shock-Gard® keeps securement in the loop',
        text: 'Shock-Gard® is a safe, re-usable shock-absorbent damage prevention system. Instead of ending as waste after one trip, it goes back into service.',
        note: 'Draft: confirm the stages of the loop.',
        steps: ['Make', 'Use', 'Return', 'Reuse'],
      };
