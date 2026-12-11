/**
 * Shock-Gard® brand page copy (sitemap: /products/shock-gard/ and its tabs; Anton 2026-12-10). Facts from
 * shock-gard.com (product, how it's made, sustainability pages). Items marked PLACEHOLDER still need real copy:
 * shock-gard.com has no text for Shock-Gard Air, Void-Gard, the installation steps, the How It Works video or
 * the manufacturing stages.
 */
export const SHOCK_GARD = {
  title: 'Shock-Gard®',
  /** 900 header photo: none of its own yet, so the homepage hero (trailer with Shock-Gard® panels) is used. */
  heroImage: { src: '/images/products/shock-gard-hero.jpg', alt: 'A test locomotive and a boxcar with its door open, showing cargo held by Shock-Gard® panels' } as { src: string; alt: string } | undefined,
  intro: {
    heading: 'Reusable Shock-Absorbent Damage Prevention',
    text: 'Shock-Gard® is a safe, re-usable shock-absorbent damage prevention system: impact-tested panels that protect cargo by rail, then go back into service.',
    link: { id: 'inquiry', label: 'Inquire about your securement →' },
  },
  portfolio: [
    {
      id: 'shock-gard',
      title: 'Shock-Gard® Panel',
      description:
        'A patented expandable polystyrene foam core between fiber-reinforced facings: high compression strength that absorbs shock and springs back. Tested and approved by the AAR and the US Army.',
    },
    // PLACEHOLDER: no description on shock-gard.com yet.
    { id: 'shock-gard-air', title: 'Shock-Gard® Air' },
    // PLACEHOLDER: no description yet. Name as in the sitemap ("Void-Gard"; spelling still to confirm).
    { id: 'void-gard', title: 'Void-Gard®' },
  ],
  specs: {
    heading: 'Shock-Gard® Technical Specifications',
    columns: ['Product', 'Dimensions', 'Features'],
    rows: [
      ['Shock-Gard® Panel', '3 in × 36 in × 108 in', 'Fiber-reinforced facing, EPS foam core, RFID ready'],
      ['Shock-Gard® Panel', '3 in × 48 in × 96 in', 'Fiber-reinforced facing, EPS foam core, RFID ready'],
      // PLACEHOLDER rows until the Air and Void-Gard specs are supplied.
      ['Shock-Gard® Air', 'To be confirmed', 'To be confirmed'],
      ['Void-Gard®', 'To be confirmed', 'To be confirmed'],
    ],
  },
  // PLACEHOLDER headline until the Shock-Gard case study (automotive parts by rail) is written.
  caseStudy: {
    label: 'Case study — Automotive parts by rail',
    quoteMain: 'Placeholder headline: how Shock-Gard® panels stopped damage to transmissions shipped by rail.',
    quoteAccent: '',
    links: [
      { id: 'read-case-study', label: 'Read the case study' },
      { id: 'all-case-studies', label: 'All case studies' },
    ],
  },
  more: [
    { id: 'how-it-works', title: 'How It Works', text: 'Shock-absorbent sidewall geometry and an EPS foam core take the impact and spring back, load after load.' },
    { id: 'how-its-made', title: 'How It’s Made', text: 'A purpose-built manufacturing line uses clean, automated lean processes to deliver consistent quality.' },
    { id: 'circular-economy', title: 'Circular Economy', text: 'Panels stack efficiently for returns and carry RFID chips, so they go back into service instead of to landfill.' },
  ],
  /** The twelve components on shock-gard.com/product. */
  components: [
    { title: 'Fiber-reinforced facing', text: 'High tensile, rub and puncture resistance.' },
    { title: 'Patented EPS foam core', text: 'Shock-absorbent foam core with high compression strength.' },
    { title: 'Zero-gravity skates', text: 'Slide on a loading dock for easy handling.' },
    { title: 'Internal locking mechanism', text: 'Protects the panel edges.' },
    { title: 'Reinforced corners', text: 'Stand up to repeated handling.' },
    { title: 'Shock-absorbent sidewalls', text: 'Geometry designed to absorb shock and spring back.' },
    { title: 'Injection-molded sidewalls', text: 'Designed for elasticity, compression and snap back.' },
    { title: 'Handles', text: 'For easy handling.' },
    { title: 'Polycarbonate endcap', text: 'Keeps the panel square.' },
    { title: 'Antimicrobial facing', text: 'Coated, high-tensile facing.' },
    { title: 'RFID ready', text: 'Embedded chips for inventory pool management.' },
  ],
  facts: [
    { stat: '70,000+', text: 'railcars safely secured with Shock-Gard® in 2021' },
    { stat: 'AAR + US Army', text: 'tested and approved, railroad impact tested' },
  ],
  /** How to Use: PLACEHOLDER steps (sitemap: Demonstration & Training, then Installation Instructions 1–4). */
  steps: [
    { title: 'Plan', text: 'PLACEHOLDER: choose panel sizes and positions from the load plan.' },
    { title: 'Place', text: 'PLACEHOLDER: slide the panels into the voids on their skates.' },
    { title: 'Lock', text: 'PLACEHOLDER: set the panels against the load so the sidewalls can take the impact.' },
    { title: 'Return', text: 'PLACEHOLDER: stack the panels for the return trip; RFID scanning logs them back into the pool.' },
  ],
  /** How It's Made: the six stages named on shock-gard.com/how-its-made (no descriptions there yet). */
  made: {
    lead: 'Shock-Gard®’s purpose-built manufacturing line uses clean, automated lean processes to deliver consistent quality.',
    stages: ['Feeder', 'Flying Splice', 'Molding', 'Plasma', 'Accumulator', 'PUR Laminator'],
  },
  /** Circular Economy carousel (sitemap). Copy from the reuse facts on shock-gard.com; PLACEHOLDER where noted. */
  circular: [
    { title: 'Built for reuse', text: 'Fiber-reinforced facings, reinforced corners and spring-back sidewalls are made to take load after load.' },
    { title: 'Recovery & reuse', text: 'Panels stack efficiently for returns, and embedded RFID chips keep the pool tracked through reverse logistics.' },
    { title: 'End-of-life recovery', text: 'PLACEHOLDER: what happens to a panel at the end of its service life.' },
    { title: 'Reuse vs. single-use', text: 'One-way wood bracing and nails are used once and thrown away. A Shock-Gard® panel goes back into service.' },
  ],
};
