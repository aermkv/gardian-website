/**
 * Compliance page content (/resources/compliance/, Anton 2026-12-11).
 * Sources: the ty-gard.com "Intermodal Securement Regulations" panel (approvals list and the rail / highway / ocean
 * notes, lightly edited), the company overview deck's "Selected Regulatory Approvals" slide (agencies, logos and the
 * general cargo + dangerous goods line), and the on-screen titles of the test films (Defense Ammunition Center
 * transportability test, May 2018; AAR drum impact tests, Dec 2017 and Mar 2018; Shock-Gard transportability impact
 * testing at the Transportation Technology Center, Pueblo, May 12 2017).
 */

import { copy } from './cms';

// Copy is edited in the Gardian CMS (doc compliance); the strings here are the fallbacks.
const T = copy('compliance');
const APPROVAL_NAMES = T.list('approvals.list', 'U.S. Coast Guard · U.S. Department of War · Association of American Railroads · U.S. Department of Transportation · International Maritime Organization', { label: 'Agencies' });

export const APPROVALS = [
  { id: 'uscg', name: APPROVAL_NAMES[0] ?? 'U.S. Coast Guard', logo: '/images/compliance/uscg.svg' },
  { id: 'dow', name: APPROVAL_NAMES[1] ?? 'U.S. Department of War', logo: '/images/compliance/dow.svg' },
  { id: 'aar', name: APPROVAL_NAMES[2] ?? 'Association of American Railroads', logo: '/images/compliance/aar.svg' },
  { id: 'dot', name: APPROVAL_NAMES[3] ?? 'U.S. Department of Transportation', logo: '/images/compliance/dot.svg' },
  { id: 'imo', name: APPROVAL_NAMES[4] ?? 'International Maritime Organization', logo: '/images/compliance/imo.svg' },
];

/**
 * Regulations and guidelines Ty-Gard DS™ is tested and approved against (ty-gard.com; links and the AAR Circular 43-I
 * replacing BOE Pamphlet 6C from Anton, 2026-12-15). Each name links to its source; `doc` is a second document where
 * there is one. Every link is a CMS link (right-click the item in the Copy tab to change it).
 */
export const DANGEROUS_GOODS: { name: string; ref: string; href?: string; doc?: { label: string; href: string } }[] = [
  {
    name: T('dg.r1', 'International Maritime Dangerous Goods Code', { label: 'Regulation 1' }),
    ref: T('dg.r1-ref', 'IMDG §7.5.2.2', { label: 'Regulation 1: reference' }),
    href: T.href('dg.r1', 'https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/MSCResolutions/MSC.556%28108%29.pdf#page=3'),
  },
  {
    name: T('dg.r2', 'International Maritime Organization CTU Code', { label: 'Regulation 2' }),
    ref: T('dg.r2-ref', 'IMO CCC1/9', { label: 'Regulation 2: reference' }),
    href: T.href('dg.r2', 'https://www.imo.org/en/ourwork/safety/pages/ctu-code.aspx'),
    doc: { label: T('dg.r2-doc', 'MSC.1/Circ.1497', { label: 'Regulation 2: document' }), href: T.href('dg.r2-doc', 'https://wwwcdn.imo.org/localresources/en/OurWork/Safety/Documents/1497.pdf') },
  },
  {
    name: T('dg.r3', 'United States Army Defense Ammunition Center', { label: 'Regulation 3' }),
    ref: T('dg.r3-ref', 'DAC', { label: 'Regulation 3: reference' }),
    href: T.href('dg.r3', 'https://quicksearch.dla.mil/qsDocDetails.aspx?ident_number=36253'),
  },
  {
    name: T('dg.r4', 'United States Code of Federal Regulations', { label: 'Regulation 4' }),
    ref: T('dg.r4-ref', '49 CFR §174.5', { label: 'Regulation 4: reference' }),
    href: T.href('dg.r4', 'https://www.ecfr.gov/current/title-49/subtitle-B/chapter-I/subchapter-C/part-174/subpart-A/section-174.5'),
  },
  {
    name: T('dg.r5', 'AAR Closed Car Loading Guides', { label: 'Regulation 5' }),
    ref: T('dg.r5-ref', 'AAR', { label: 'Regulation 5: reference' }),
    href: T.href('dg.r5', 'https://aar.com/standards/damage-publications.php'),
  },
  {
    name: T('dg.r6', 'AAR Intermodal Loading Guide', { label: 'Regulation 6' }),
    ref: T('dg.r6-ref', 'AAR', { label: 'Regulation 6: reference' }),
    href: T.href('dg.r6', 'https://aar.com/standards/DPLS-content-locked/2024%20Intermodal%20Loading%20Guide.pdf'),
    doc: { label: T('dg.r6-doc', 'For products in closed containers and trailers (2/2024)', { label: 'Regulation 6: document' }), href: T.href('dg.r6-doc', 'https://aar.com/standards/DPLS-content-locked/2024%20Intermodal%20Loading%20Guide.pdf') },
  },
  {
    name: T('dg.r7', 'AAR Circular No. 43-I', { label: 'Regulation 7' }),
    ref: T('dg.r7-ref', 'Section H: Explosives', { label: 'Regulation 7: reference' }),
    href: T.href('dg.r7', 'https://aar.com/standards/documentServer.php?document=DPLS-content-locked%2FCircular_43.20250331.pdf'),
  },
  {
    name: T('dg.r8', 'ISPM 15', { label: 'Regulation 8' }),
    ref: T('dg.r8-ref', 'Compliant', { label: 'Regulation 8: reference' }),
    href: T.href('dg.r8', 'https://www.ippc.int/en/publications/regulation-wood-packaging-material-international-trade-0/'),
    doc: { label: T('dg.r8-doc', 'ISPM 15 (2018), PDF', { label: 'Regulation 8: document' }), href: T.href('dg.r8-doc', 'https://www.ippc.int/static/media/files/publication/en/2019/02/ISPM_15_2018_En_WoodPackaging_Post-CPM13_Rev_Annex1and2_Fixed_2019-02-01.pdf') },
  },
  {
    name: T('dg.r9', 'European Best Practices Guidelines on Cargo Securing', { label: 'Regulation 9' }),
    ref: T('dg.r9-ref', 'European Commission', { label: 'Regulation 9: reference' }),
    href: T.href('dg.r9', 'https://op.europa.eu/en/publication-detail/-/publication/30c7c1dc-f26e-44af-bd4c-2434b43edd7e/language-en'),
  },
];

export const MODES = [
  {
    id: 'rail',
    title: T('modes.rail-title', 'Rail', { label: 'Rail: title' }),
    text: T('modes.rail', 'Rail transport subjects transport units and cargo to extremely demanding longitudinal impacts, and rail authorities require shippers to secure dangerous goods and general cargo. Ty-Gard DS™ meets the guidelines for rail transport of dangerous goods set by the EU’s RID and, in the USA, by the Association of American Railroads (AAR).', { label: 'Rail' }),
  },
  {
    id: 'over-the-road',
    title: T('modes.otr-title', 'Over the Road', { label: 'Over the Road: title' }),
    text: T('modes.otr', 'Motor carriage of dangerous goods is governed by ADR in the EU and, in the United States, by the Federal Motor Carrier Safety Administration (FMCSA). Ty-Gard® meets all pertinent guidelines set forth in these documents.', { label: 'Over the Road' }),
  },
  {
    id: 'ocean',
    title: T('modes.ocean-title', 'Ocean', { label: 'Ocean: title' }),
    text: T('modes.ocean', 'Securing dangerous goods in international ocean transport is subject to the performance-based standards of the International Maritime Dangerous Goods (IMDG) Code, section 7.5.2.2. The IMO CTU Code gives specific securing recommendations and references Ty-Gard®.', { label: 'Ocean' }),
  },
];

export const TESTS = [
  {
    id: 'ty-gard-ds',
    product: T('tests.ds-product', 'Ty-Gard DS™', { label: 'Ty-Gard DS: product' }),
    meta: T('tests.ds-meta', 'U.S. Army Defense Ammunition Center · AAR', { label: 'Ty-Gard DS: where' }),
    title: T('tests.ds-title', 'Transportability and impact tests', { label: 'Ty-Gard DS: title' }),
    facts: [
      T('tests.ds-fact-1', 'Defense Ammunition Center transportability test, May 2018: rail impacts up to 8.3 mph with two ISO containers', { label: 'Ty-Gard DS: fact 1' }),
      T('tests.ds-fact-2', 'Road hazard and washboard courses, including a container rigged at an extreme angle', { label: 'Ty-Gard DS: fact 2' }),
      T('tests.ds-fact-3', 'AAR drum impact tests, December 2017 and March 2018', { label: 'Ty-Gard DS: fact 3' }),
    ],
    loop: '/videos/compliance/ty-gard-ds-dac-loop.mp4',
    poster: '/videos/compliance/ty-gard-ds-dac-poster.jpg',
    full: '/videos/compliance/ty-gard-ds-army-aar-tests.mp4',
    duration: T('tests.ds-duration', '4:43', { label: 'Ty-Gard DS: running time' }),
  },
  {
    id: 'shock-gard',
    product: T('tests.sg-product', 'Shock-Gard®', { label: 'Shock-Gard: product' }),
    meta: T('tests.sg-meta', 'Association of American Railroads', { label: 'Shock-Gard: where' }),
    title: T('tests.sg-title', 'Transportability impact testing', { label: 'Shock-Gard: title' }),
    facts: [
      T('tests.sg-fact-1', 'Transportation Technology Center, Pueblo, Colorado, operated by the AAR, May 2017', { label: 'Shock-Gard: fact 1' }),
      T('tests.sg-fact-2', '48 tote bins, 150,000 lbs, in a boxcar', { label: 'Shock-Gard: fact 2' }),
      T('tests.sg-fact-3', 'Four impacts up to 6.4 mph, including a reverse impact', { label: 'Shock-Gard: fact 3' }),
    ],
    loop: '/videos/compliance/shock-gard-aar-loop.mp4',
    poster: '/videos/compliance/shock-gard-aar-poster.jpg',
    full: '/videos/compliance/shock-gard-aar-test.mp4',
    duration: T('tests.sg-duration', '2:12', { label: 'Shock-Gard: running time' }),
  },
];
