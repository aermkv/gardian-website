/**
 * Ty-Gard brand page copy (Figma "Ty-Gard — Portfolio" 1504:27, "How to Use" 1526:1487, "Load Planner" 1527:1799).
 * Installation steps from ty-gard.com/how-to-use; spec rows as entered in the Figma table. Items marked
 * PLACEHOLDER still need real copy.
 */
export const TY_GARD = {
  title: 'Ty-Gard®',
  /** 900 header photo (Figma 1717:1936, Anton 2026-12-11). */
  heroImage: { src: '/images/products/ty-gard-hero.jpg', alt: 'IBC totes in a container, held by a Ty-Gard® band sealed with Ty-Patch®' },
  intro: {
    heading: 'Flexible Cargo Restraint Systems',
    text: 'Ty-Gard® is a flexible restraint system that prevents cargo damage across rail, ocean and trucking, without anchor points or nails.',
    link: { id: 'inquiry', label: 'Inquire about your securement →' },
  },
  portfolio: [
    { id: 'ty-gard', title: 'Ty-Gard®', description: 'The original flexible band restraint for containers and trailers.' },
    { id: 'ty-gard-lp', title: 'Ty-Gard LP™', description: 'A narrow, low-profile 12 in (30 cm) band for a quick, easy application.' },
    { id: 'ty-gard-ds', title: 'Ty-Gard DS™', description: 'Double the strength in a 24 in (61 cm) band. One band of Ty-Gard DS™ replaces two bands of the original.' },
    // PLACEHOLDER: no description yet.
    { id: 'bulk-packaging-kits', title: 'Bulk Packaging Kits' },
  ],
  /** Tools & Accessories tab (Tech Hub "Ty-Gard products" options; copy from their descriptions, 2026-12-11). */
  tools: [
    {
      id: 'ty-tool',
      title: 'Ty-Gard® Tensioning Tool',
      description:
        'Custom designed for safe, easy tensioning, from lightweight, durable materials with anti-pinch geometry for handling with or without gloves. Comes in three sizes, to match Ty-Gard®, Ty-Gard DS™ and Ty-Gard LP™.',
      spec: ['Ty-Gard® Tensioning Tool', 'Three sizes: Ty-Gard®, Ty-Gard DS™ (29 in / 0.7 m long), Ty-Gard LP™', 'Tensioning the band at the face of the load'],
    },
    {
      id: 'mobile-dispenser',
      title: 'Mobile Dispenser III™',
      description:
        'A mobile platform on casters for ergonomic dispensing and preparation of Ty-Gard® and Ty-Patch®, with a soft-grip surface to keep the Ty-Tool™ at hand.',
      spec: ['Mobile Dispenser III™', '33.25 × 26.5 × 41 in (0.9 × 0.7 × 1.0 m)', 'Dispensing and preparing Ty-Gard® and Ty-Patch®'],
    },
    {
      id: 'installation-cart',
      title: 'Installation Cart',
      description:
        'A mobile platform for pre-cut kits of Ty-Gard® and Ty-Patch®, keeping the securement products at the installation site, with a soft-grip surface for the Ty-Tools needed for the application.',
      spec: ['Installation Cart', '38 × 25 × 39 in (1.0 × 0.6 × 1.0 m)', 'Carrying pre-cut kits to the installation site'],
    },
  ],
  specs: {
    heading: 'Ty-Gard® Technical Specifications',
    columns: ['Product', 'Dimensions', 'Applications'],
    rows: [
      ['Ty-Gard®', '16 in (40 cm) wide band', 'The original all-purpose securement band'],
      ['Ty-Gard DS™', '24 in (61 cm) wide band', 'Double the strength for extra heavy loads'],
      ['Ty-Gard LP™', '12 in (30 cm) wide band', 'A narrow low-profile band for a quick, easy application'],
    ],
  },
  // PLACEHOLDER headline until the Kellanova case study is written.
  caseStudy: {
    label: 'Case study — Kellanova',
    quoteMain: 'Placeholder headline: how Kellanova secures FIBC bulk bags for intermodal transit with Ty-Gard®.',
    quoteAccent: '',
    links: [
      { id: 'read-case-study', label: 'Read the case study' },
      { id: 'all-case-studies', label: 'All case studies' },
    ],
  },
  more: [
    { id: 'technology', title: 'Technology', text: 'One band of Ty-Gard DS™ replaces two bands of the original, halving installation time.' },
    { id: 'how-to-use', title: 'How to Use', text: 'Each band of Ty-Gard DS™ installs in about 3 minutes in four steps: prepare, load, tension and seal.' },
    { id: 'tools-accessories', title: 'Tools & Accessories', text: 'The Ty-Tool™, Mobile Dispenser III™ and Installation Cart make every install quick and consistent.' },
  ],
  steps: [
    {
      n: 1,
      title: 'Prepare',
      text: 'Cut two sections of Ty-Gard DS™ and one section of Ty-Patch DS™ for each band. Peel away the release liner, apply the adhesive side to the sidewall in the planned position and press it down with a bonding roller or squeegee.',
      layers: { container: true, 'ty-gard': true, cargo: false, 'ty-patch': false },
    },
    {
      n: 2,
      title: 'Load',
      text: 'Finish loading the cargo, then pull the Ty-Gard DS™ strips across the face of the load so the ends overlap by about 1 ft (30 cm).',
      layers: { container: true, 'ty-gard': true, cargo: true, 'ty-patch': false },
    },
    {
      n: 3,
      title: 'Tension',
      text: 'Insert the Ty-Tool™ down through the overlapping bands and place the magnet. Cut any excess overlap, then tension with the small wrench.',
      layers: { container: true, 'ty-gard': true, cargo: true, 'ty-patch': false },
    },
    {
      n: 4,
      title: 'Seal',
      text: 'Remove the release liner from the 5 ft length of Ty-Patch® and place it across the tensioned Ty-Gard DS™ barrier. Press it down with a bonding roller or squeegee.',
      layers: { container: true, 'ty-gard': true, cargo: true, 'ty-patch': true },
    },
  ],
};
