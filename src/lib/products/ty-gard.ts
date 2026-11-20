/**
 * Ty-Gard brand page copy (Figma "Ty-Gard — Portfolio" 1504:27, "How to Use" 1526:1487, "Load Planner" 1527:1799).
 * Installation steps from ty-gard.com/how-to-use; spec rows as entered in the Figma table. Items marked
 * PLACEHOLDER still need real copy.
 */
export const TY_GARD = {
  title: 'Ty-Gard®',
  intro: {
    heading: 'Flexible cargo restraint systems',
    text: 'Ty-Gard is a flexible restraint system that prevents cargo damage across rail, ocean and trucking, without anchor points or nails.',
    link: { id: 'inquiry', label: 'Inquire about your securement →' },
  },
  portfolio: [
    { id: 'ty-gard', title: 'Ty-Gard®', description: 'The original flexible band restraint for containers and trailers.' },
    { id: 'ty-gard-lp', title: 'Ty-Gard LP™', description: 'A narrow, low-profile 12 in (30 cm) band for a quick, easy application.' },
    { id: 'ty-gard-ds', title: 'Ty-Gard DS®', description: 'Double the strength in a 24 in (61 cm) band. One band of Ty-Gard DS® replaces two bands of the original.' },
    // PLACEHOLDER: no description yet.
    { id: 'bulk-packaging-kits', title: 'Bulk Packaging Kits' },
  ],
  specs: {
    heading: 'Ty-Gard® Technical Specifications',
    columns: ['Product', 'Dimensions', 'Applications'],
    rows: [
      ['Ty-Gard®', '16 in (40 cm) wide band', 'The original all-purpose securement band'],
      ['Ty-Gard DS®', '24 in (61 cm) wide band', 'Double the strength for extra heavy loads'],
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
    { id: 'technology', title: 'Technology', text: 'One band of Ty-Gard DS® replaces two bands of the original, halving installation time.' },
    { id: 'how-to-use', title: 'How to Use', text: 'Each band of Ty-Gard DS® installs in about 3 minutes in four steps: prepare, load, tension and seal.' },
    { id: 'tools-accessories', title: 'Tools & Accessories', text: 'The Ty-Tool, Mobile Dispenser and Installation Cart make every install quick and consistent.' },
  ],
  steps: [
    {
      n: 1,
      title: 'Prepare',
      text: 'Cut two sections of Ty-Gard DS® and one section of Ty-Patch® DS for each band. Peel away the release liner, apply the adhesive side to the sidewall in the planned position and press it down with a bonding roller or squeegee.',
      layers: { container: true, 'ty-gard': true, cargo: false, 'ty-patch': false },
    },
    {
      n: 2,
      title: 'Load',
      text: 'Finish loading the cargo, then pull the Ty-Gard DS® strips across the face of the load so the ends overlap by about 1 ft (30 cm).',
      layers: { container: true, 'ty-gard': true, cargo: true, 'ty-patch': false },
    },
    {
      n: 3,
      title: 'Tension',
      text: 'Insert the Ty-Tool® down through the overlapping bands and place the magnet. Cut any excess overlap, then tension with the small wrench.',
      layers: { container: true, 'ty-gard': true, cargo: true, 'ty-patch': false },
    },
    {
      n: 4,
      title: 'Seal',
      text: 'Remove the release liner from the 5 ft length of Ty-Patch® and place it across the tensioned Ty-Gard DS® barrier. Press it down with a bonding roller or squeegee.',
      layers: { container: true, 'ty-gard': true, cargo: true, 'ty-patch': true },
    },
  ],
};
