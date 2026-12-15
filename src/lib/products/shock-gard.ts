/**
 * Shock-Gard® brand page copy (sitemap: /products/shock-gard/ and its tabs; Anton 2026-12-10). Facts from
 * shock-gard.com (product, how it's made, sustainability pages). Items marked PLACEHOLDER still need real copy:
 * shock-gard.com has no text for Shock-Gard Air, Void-Gard, the installation steps, the How It Works video or
 * the manufacturing stages.
 */
import { copy } from '../cms';

// Copy is edited in the Gardian CMS (docs shock-gard, shock-gard-how-to-use, shock-gard-how-it-works,
// shock-gard-how-its-made); the strings here are the fallbacks.
const T = copy('shock-gard');
const USE = copy('shock-gard-how-to-use');
// the components register sits on the Overview tab (Anton 2026-12-15), so its copy is on the Shock-Gard page in the CMS
const WORKS = copy('shock-gard');
const MADE = copy('shock-gard-how-its-made');

export const SHOCK_GARD = {
  title: T('hero.title', 'Shock-Gard®'),
  /** 900 header image: for now (Anton 2026-12-15) the close-up rendering from shock-gard.com (Auto application): racks of
   * transmissions held by Shock-Gard® panels in a boxcar. To be replaced by a real-world image or a render of the
   * Tech Hub models. */
  heroImage: { src: '/images/products/shock-gard-hero.jpg', alt: T('hero.alt', 'Rendering: racks of transmissions held in place by Shock-Gard® panels in a boxcar', { hidden: true }) } as { src: string; alt: string } | undefined,
  intro: {
    heading: T('intro.heading', 'Reusable Shock-Absorbent Damage Prevention'),
    text: T('intro.text', 'Shock-Gard® is a safe, re-usable shock-absorbent damage prevention system: impact-tested panels that protect cargo by rail, then go back into service.'),
    link: { id: 'inquiry', label: 'Inquire about your securement →' }, // not shown: the 900px header has no intro link
  },
  portfolio: [
    {
      id: 'shock-gard',
      title: T('portfolio.panel-title', 'Shock-Gard® Panel', { label: 'Shock-Gard Panel: name' }),
      description: T('portfolio.panel', 'A patented expandable polystyrene foam core between fiber-reinforced facings: high compression strength that absorbs shock and springs back. Tested and approved by the AAR and the US Army.', { label: 'Shock-Gard Panel' }),
    },
    // PLACEHOLDER: no description on shock-gard.com yet.
    { id: 'shock-gard-air', title: T('portfolio.air-title', 'Shock-Gard® Air', { label: 'Shock-Gard Air: name' }), description: T('portfolio.air', '', { label: 'Shock-Gard Air (placeholder)' }) || undefined },
    // PLACEHOLDER: no description yet. Name as in the sitemap ("Void-Gard"; spelling still to confirm).
    { id: 'void-gard', title: T('portfolio.void-gard-title', 'Void-Gard®', { label: 'Void-Gard: name' }), description: T('portfolio.void-gard', '', { label: 'Void-Gard (placeholder)' }) || undefined },
  ],
  specs: {
    heading: T('specs.heading', 'Shock-Gard® Technical Specifications'),
    columns: T.list('specs.columns', 'Product · Dimensions · Features'),
    rows: [
      T.list('specs.row-1', 'Shock-Gard® Panel · 3 in × 36 in × 108 in · Fiber-reinforced facing, EPS foam core, RFID ready', { label: 'Row: Panel 36×108' }),
      T.list('specs.row-2', 'Shock-Gard® Panel · 3 in × 48 in × 96 in · Fiber-reinforced facing, EPS foam core, RFID ready', { label: 'Row: Panel 48×96' }),
      // PLACEHOLDER rows until the Air and Void-Gard specs are supplied.
      T.list('specs.row-3', 'Shock-Gard® Air · To be confirmed · To be confirmed', { label: 'Row: Air (placeholder)' }),
      T.list('specs.row-4', 'Void-Gard® · To be confirmed · To be confirmed', { label: 'Row: Void-Gard (placeholder)' }),
    ],
  },
  // PLACEHOLDER headline until the Shock-Gard case study (automotive parts by rail) is written.
  caseStudy: {
    label: T('case.label', 'Case study — Automotive parts by rail'),
    quoteMain: T('case.quote', 'Placeholder headline: how Shock-Gard® panels stopped damage to transmissions shipped by rail.', { label: 'Quote (placeholder)' }),
    quoteAccent: T('case.accent', '', { label: 'Accent line' }),
    links: [
      { id: 'read-case-study', label: T('case.read', 'Read the case study', { label: 'Read link' }) },
      { id: 'all-case-studies', label: T('case.all', 'All case studies', { label: 'All link' }) },
    ],
  },
  more: [
    { id: 'how-it-works', title: T('more.how-it-works-title', 'How It Works', { label: 'How It Works: title' }), text: T('more.how-it-works', 'Shock-absorbent sidewall geometry and an EPS foam core take the impact and spring back, load after load.', { label: 'How It Works' }) },
    { id: 'how-its-made', title: T('more.how-its-made-title', 'How It’s Made', { label: 'How It’s Made: title' }), text: T('more.how-its-made', 'A purpose-built manufacturing line uses clean, automated lean processes to deliver consistent quality.', { label: 'How It’s Made' }) },
    { id: 'circular-economy', title: T('more.circular-title', 'Circular Economy', { label: 'Circular Economy: title' }), text: T('more.circular', 'Panels stack efficiently for returns and carry RFID chips, so they go back into service instead of to landfill.', { label: 'Circular Economy' }) },
  ],
  /** The twelve components on shock-gard.com/product. */
  components: [
    { title: WORKS('components.c1-title', 'Fiber-reinforced facing', { label: 'Fiber-reinforced facing: name' }), text: WORKS('components.c1', 'High tensile, rub and puncture resistance.', { label: 'Fiber-reinforced facing' }) },
    { title: WORKS('components.c2-title', 'Patented EPS foam core', { label: 'Patented EPS foam core: name' }), text: WORKS('components.c2', 'Shock-absorbent foam core with high compression strength.', { label: 'Patented EPS foam core' }) },
    { title: WORKS('components.c3-title', 'Zero-gravity skates', { label: 'Zero-gravity skates: name' }), text: WORKS('components.c3', 'Slide on a loading dock for easy handling.', { label: 'Zero-gravity skates' }) },
    { title: WORKS('components.c4-title', 'Internal locking mechanism', { label: 'Internal locking mechanism: name' }), text: WORKS('components.c4', 'Protects the panel edges.', { label: 'Internal locking mechanism' }) },
    { title: WORKS('components.c5-title', 'Reinforced corners', { label: 'Reinforced corners: name' }), text: WORKS('components.c5', 'Stand up to repeated handling.', { label: 'Reinforced corners' }) },
    { title: WORKS('components.c6-title', 'Shock-absorbent sidewalls', { label: 'Shock-absorbent sidewalls: name' }), text: WORKS('components.c6', 'Geometry designed to absorb shock and spring back.', { label: 'Shock-absorbent sidewalls' }) },
    { title: WORKS('components.c7-title', 'Injection-molded sidewalls', { label: 'Injection-molded sidewalls: name' }), text: WORKS('components.c7', 'Designed for elasticity, compression and snap back.', { label: 'Injection-molded sidewalls' }) },
    { title: WORKS('components.c8-title', 'Handles', { label: 'Handles: name' }), text: WORKS('components.c8', 'For easy handling.', { label: 'Handles' }) },
    { title: WORKS('components.c9-title', 'Polycarbonate endcap', { label: 'Polycarbonate endcap: name' }), text: WORKS('components.c9', 'Keeps the panel square.', { label: 'Polycarbonate endcap' }) },
    { title: WORKS('components.c10-title', 'Antimicrobial facing', { label: 'Antimicrobial facing: name' }), text: WORKS('components.c10', 'Coated, high-tensile facing.', { label: 'Antimicrobial facing' }) },
    { title: WORKS('components.c11-title', 'RFID ready', { label: 'RFID ready: name' }), text: WORKS('components.c11', 'Embedded chips for inventory pool management.', { label: 'RFID ready' }) },
  ],
  facts: [
    { stat: T('facts.f1-stat', '70,000+', { label: 'Fact 1: figure' }), text: T('facts.f1', 'railcars safely secured with Shock-Gard® in 2021', { label: 'Fact 1' }) },
    { stat: T('facts.f2-stat', 'AAR + US Army', { label: 'Fact 2: figure' }), text: T('facts.f2', 'tested and approved, railroad impact tested', { label: 'Fact 2' }) },
  ],
  /** How to Use: PLACEHOLDER steps (sitemap: Demonstration & Training, then Installation Instructions 1–4). */
  steps: [
    { title: USE('steps.s1-title', 'Plan', { label: 'Plan: title' }), text: USE('steps.s1', 'PLACEHOLDER: choose panel sizes and positions from the load plan.', { label: 'Plan' }) },
    { title: USE('steps.s2-title', 'Place', { label: 'Place: title' }), text: USE('steps.s2', 'PLACEHOLDER: slide the panels into the voids on their skates.', { label: 'Place' }) },
    { title: USE('steps.s3-title', 'Lock', { label: 'Lock: title' }), text: USE('steps.s3', 'PLACEHOLDER: set the panels against the load so the sidewalls can take the impact.', { label: 'Lock' }) },
    { title: USE('steps.s4-title', 'Return', { label: 'Return: title' }), text: USE('steps.s4', 'PLACEHOLDER: stack the panels for the return trip; RFID scanning logs them back into the pool.', { label: 'Return' }) },
  ],
  /** How It's Made: the six stages named on shock-gard.com/how-its-made (no descriptions there yet). */
  made: {
    lead: MADE('made.lead', 'Shock-Gard®’s purpose-built manufacturing line uses clean, automated lean processes to deliver consistent quality.', { label: 'Lead' }),
    stages: MADE.list('made.stages', 'Feeder · Flying Splice · Molding · Plasma · Accumulator · PUR Laminator', { label: 'Stages' }),
  },
  /** Circular Economy carousel (sitemap). Copy from the reuse facts on shock-gard.com; PLACEHOLDER where noted. */
  circular: [
    { title: 'Built for reuse', text: 'Fiber-reinforced facings, reinforced corners and spring-back sidewalls are made to take load after load.' },
    { title: 'Recovery & reuse', text: 'Panels stack efficiently for returns, and embedded RFID chips keep the pool tracked through reverse logistics.' },
    { title: 'End-of-life recovery', text: 'PLACEHOLDER: what happens to a panel at the end of its service life.' },
    { title: 'Reuse vs. single-use', text: 'One-way wood bracing and nails are used once and thrown away. A Shock-Gard® panel goes back into service.' },
  ],
};
