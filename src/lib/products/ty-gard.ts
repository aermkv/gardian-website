/**
 * Ty-Gard brand page copy (Figma "Ty-Gard — Portfolio" 1504:27, "How to Use" 1526:1487, "Load Planner" 1527:1799).
 * Installation steps from ty-gard.com/how-to-use; spec rows as entered in the Figma table. Items marked
 * PLACEHOLDER still need real copy.
 */
import { copy } from '../cms';

// Copy is edited in the Gardian CMS (docs ty-gard, ty-gard-tools, ty-gard-how-to-use); the strings here are the fallbacks.
const T = copy('ty-gard');
const TOOLS = copy('ty-gard-tools');
const HOW = copy('ty-gard-how-to-use');

export const TY_GARD = {
  title: T('hero.title', 'Ty-Gard®'),
  /** 900 header photo (Figma 1717:1936, Anton 2026-12-11). */
  heroImage: { src: '/images/products/ty-gard-hero.jpg', alt: T('hero.alt', 'IBC totes in a container, held by a Ty-Gard® band sealed with Ty-Patch®', { hidden: true }) },
  intro: {
    heading: T('intro.heading', 'Flexible Cargo Restraint Systems'),
    text: T('intro.text', 'Ty-Gard® is a flexible restraint system that prevents cargo damage across rail, ocean and trucking, without anchor points or nails.'),
    link: { id: 'inquiry', label: 'Inquire about your securement →' }, // not shown: the 900px header has no intro link
  },
  portfolio: [
    { id: 'ty-gard', title: T('portfolio.ty-gard-title', 'Ty-Gard®', { label: 'Ty-Gard: name' }), description: T('portfolio.ty-gard', 'The original flexible band restraint for containers and trailers.') },
    { id: 'ty-gard-lp', title: T('portfolio.ty-gard-lp-title', 'Ty-Gard LP™', { label: 'Ty-Gard LP: name' }), description: T('portfolio.ty-gard-lp', 'A narrow, low-profile 12 in (30 cm) band for a quick, easy application.') },
    { id: 'ty-gard-ds', title: T('portfolio.ty-gard-ds-title', 'Ty-Gard DS™', { label: 'Ty-Gard DS: name' }), description: T('portfolio.ty-gard-ds', 'Double the strength in a 24 in (61 cm) band. One band of Ty-Gard DS™ replaces two bands of the original.') },
    // PLACEHOLDER: no description yet (empty in the CMS shows the placeholder).
    { id: 'bulk-packaging-kits', title: T('portfolio.bulk-kits-title', 'Bulk Packaging Kits', { label: 'Bulk Packaging Kits: name' }), description: T('portfolio.bulk-kits', '') || undefined },
  ],
  /** Tools & Accessories tab (Tech Hub "Ty-Gard products" options; copy from their descriptions, 2026-12-11). */
  tools: [
    {
      id: 'ty-tool',
      title: TOOLS('tools.ty-tool-title', 'Ty-Gard® Tensioning Tool', { label: 'Tensioning tool: name' }),
      description: TOOLS('tools.ty-tool', 'Custom designed for safe, easy tensioning, from lightweight, durable materials with anti-pinch geometry for handling with or without gloves. Comes in three sizes, to match Ty-Gard®, Ty-Gard DS™ and Ty-Gard LP™.', { label: 'Tensioning tool' }),
      spec: TOOLS.list('tools.ty-tool-spec', 'Ty-Gard® Tensioning Tool · Three sizes: Ty-Gard®, Ty-Gard DS™ (29 in / 0.7 m long), Ty-Gard LP™ · Tensioning the band at the face of the load', { label: 'Tensioning tool spec' }),
    },
    {
      id: 'mobile-dispenser',
      title: TOOLS('tools.dispenser-title', 'Mobile Dispenser III™', { label: 'Mobile Dispenser: name' }),
      description: TOOLS('tools.dispenser', 'A mobile platform on casters for ergonomic dispensing and preparation of Ty-Gard® and Ty-Patch®, with a soft-grip surface to keep the Ty-Tool™ at hand.', { label: 'Mobile Dispenser' }),
      spec: TOOLS.list('tools.dispenser-spec', 'Mobile Dispenser III™ · 33.25 × 26.5 × 41 in (0.9 × 0.7 × 1.0 m) · Dispensing and preparing Ty-Gard® and Ty-Patch®', { label: 'Mobile Dispenser spec' }),
    },
    {
      id: 'installation-cart',
      title: TOOLS('tools.cart-title', 'Installation Cart', { label: 'Installation Cart: name' }),
      description: TOOLS('tools.cart', 'A mobile platform for pre-cut kits of Ty-Gard® and Ty-Patch®, keeping the securement products at the installation site, with a soft-grip surface for the Ty-Tools needed for the application.', { label: 'Installation Cart' }),
      spec: TOOLS.list('tools.cart-spec', 'Installation Cart · 38 × 25 × 39 in (1.0 × 0.6 × 1.0 m) · Carrying pre-cut kits to the installation site', { label: 'Installation Cart spec' }),
    },
  ],
  specs: {
    heading: T('specs.heading', 'Ty-Gard® Technical Specifications'),
    columns: T.list('specs.columns', 'Product · Dimensions · Applications'),
    rows: [
      T.list('specs.row-1', 'Ty-Gard® · 16 in (40 cm) wide band · The original all-purpose securement band', { label: 'Row: Ty-Gard' }),
      T.list('specs.row-2', 'Ty-Gard DS™ · 24 in (61 cm) wide band · Double the strength for extra heavy loads', { label: 'Row: Ty-Gard DS' }),
      T.list('specs.row-3', 'Ty-Gard LP™ · 12 in (30 cm) wide band · A narrow low-profile band for a quick, easy application', { label: 'Row: Ty-Gard LP' }),
    ],
  },
  // PLACEHOLDER headline until the Kellanova case study is written.
  caseStudy: {
    label: T('case.label', 'Case study — Kellanova'),
    quoteMain: T('case.quote', 'Placeholder headline: how Kellanova secures FIBC bulk bags for intermodal transit with Ty-Gard®.', { label: 'Quote (placeholder)' }),
    quoteAccent: T('case.accent', '', { label: 'Accent line' }),
    links: [
      { id: 'read-case-study', label: T('case.read', 'Read the case study', { label: 'Read link' }) },
      { id: 'all-case-studies', label: T('case.all', 'All case studies', { label: 'All link' }) },
    ],
  },
  more: [
    { id: 'technology', title: T('more.technology-title', 'Technology', { label: 'Technology: title' }), text: T('more.technology', 'One band of Ty-Gard DS™ replaces two bands of the original, halving installation time.', { label: 'Technology' }) },
    { id: 'how-to-use', title: T('more.how-to-use-title', 'How to Use', { label: 'How to Use: title' }), text: T('more.how-to-use', 'Each band of Ty-Gard DS™ installs in about 3 minutes in four steps: prepare, load, tension and seal.', { label: 'How to Use' }) },
    { id: 'tools-accessories', title: T('more.tools-title', 'Tools & Accessories', { label: 'Tools & Accessories: title' }), text: T('more.tools', 'The Ty-Tool™, Mobile Dispenser III™ and Installation Cart make every install quick and consistent.', { label: 'Tools & Accessories' }) },
  ],
  steps: [
    {
      n: 1,
      title: HOW('steps.s1-title', 'Prepare', { label: '1 Prepare: title' }),
      text: HOW('steps.s1', 'Cut two sections of Ty-Gard DS™ and one section of Ty-Patch DS™ for each band. Peel away the release liner, apply the adhesive side to the sidewall in the planned position and press it down with a bonding roller or squeegee.', { label: '1 Prepare' }),
      layers: { container: true, 'ty-gard': true, cargo: false, 'ty-patch': false },
    },
    {
      n: 2,
      title: HOW('steps.s2-title', 'Load', { label: '2 Load: title' }),
      text: HOW('steps.s2', 'Finish loading the cargo, then pull the Ty-Gard DS™ strips across the face of the load so the ends overlap by about 1 ft (30 cm).', { label: '2 Load' }),
      layers: { container: true, 'ty-gard': true, cargo: true, 'ty-patch': false },
    },
    {
      n: 3,
      title: HOW('steps.s3-title', 'Tension', { label: '3 Tension: title' }),
      text: HOW('steps.s3', 'Insert the Ty-Tool™ down through the overlapping bands and place the magnet. Cut any excess overlap, then tension with the small wrench.', { label: '3 Tension' }),
      layers: { container: true, 'ty-gard': true, cargo: true, 'ty-patch': false },
    },
    {
      n: 4,
      title: HOW('steps.s4-title', 'Seal', { label: '4 Seal: title' }),
      text: HOW('steps.s4', 'Remove the release liner from the 5 ft length of Ty-Patch® and place it across the tensioned Ty-Gard DS™ barrier. Press it down with a bonding roller or squeegee.', { label: '4 Seal' }),
      layers: { container: true, 'ty-gard': true, cargo: true, 'ty-patch': true },
    },
  ],
};
