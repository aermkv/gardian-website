/**
 * Compliance page content (/resources/compliance/, Anton 2026-12-11).
 * Sources: the ty-gard.com "Intermodal Securement Regulations" panel (approvals list and the rail / highway / ocean
 * notes, lightly edited), the company overview deck's "Selected Regulatory Approvals" slide (agencies, logos and the
 * general cargo + dangerous goods line), and the on-screen titles of the test films (Defense Ammunition Center
 * transportability test, May 2018; AAR drum impact tests, Dec 2017 and Mar 2018; Shock-Gard transportability impact
 * testing at the Transportation Technology Center, Pueblo, May 12 2017).
 */

export const APPROVALS = [
  { id: 'uscg', name: 'U.S. Coast Guard', logo: '/images/compliance/uscg.svg' },
  { id: 'dow', name: 'U.S. Department of War', logo: '/images/compliance/dow.svg' },
  { id: 'aar', name: 'Association of American Railroads', logo: '/images/compliance/aar.svg' },
  { id: 'dot', name: 'U.S. Department of Transportation', logo: '/images/compliance/dot.svg' },
  { id: 'imo', name: 'International Maritime Organization', logo: '/images/compliance/imo.svg' },
];

/** Regulations and guidelines Ty-Gard DS™ is tested and approved against (ty-gard.com). */
export const DANGEROUS_GOODS = [
  { name: 'International Maritime Dangerous Goods Code', ref: 'IMDG §7.5.2.2' },
  { name: 'International Maritime Organization CTU Code', ref: 'IMO CCC1/9' },
  { name: 'United States Army Defense Ammunition Center', ref: 'DAC' },
  { name: 'United States Code of Federal Regulations', ref: '49 CFR §174.5' },
  { name: 'Association of American Railroads', ref: 'AAR' },
  { name: 'AAR Intermodal Loading Guide', ref: 'AAR' },
  { name: 'Bureau of Explosives Pamphlet 6C', ref: 'BOE 6C' },
  { name: 'ISPM 15', ref: 'Compliant' },
  { name: 'European Best Practices Guidelines on Cargo Securing', ref: 'European Commission' },
];

export const MODES = [
  {
    id: 'rail',
    title: 'Rail',
    text: 'Rail transport subjects transport units and cargo to extremely demanding longitudinal impacts, and rail authorities require shippers to secure dangerous goods and general cargo. Ty-Gard DS™ meets the guidelines for rail transport of dangerous goods set by the EU’s RID and, in the USA, by the Association of American Railroads (AAR).',
  },
  {
    id: 'over-the-road',
    title: 'Over the Road',
    text: 'Motor carriage of dangerous goods is governed by ADR in the EU and, in the United States, by the Federal Motor Carrier Safety Administration (FMCSA). Ty-Gard® meets all pertinent guidelines set forth in these documents.',
  },
  {
    id: 'ocean',
    title: 'Ocean',
    text: 'Securing dangerous goods in international ocean transport is subject to the performance-based standards of the International Maritime Dangerous Goods (IMDG) Code, section 7.5.2.2. The IMO CTU Code gives specific securing recommendations and references Ty-Gard®.',
  },
];

export const TESTS = [
  {
    id: 'ty-gard-ds',
    product: 'Ty-Gard DS™',
    meta: 'U.S. Army Defense Ammunition Center · AAR',
    title: 'Transportability and impact tests',
    facts: [
      'Defense Ammunition Center transportability test, May 2018: rail impacts up to 8.3 mph with two ISO containers',
      'Road hazard and washboard courses, including a container rigged at an extreme angle',
      'AAR drum impact tests, December 2017 and March 2018',
    ],
    loop: '/videos/compliance/ty-gard-ds-dac-loop.mp4',
    poster: '/videos/compliance/ty-gard-ds-dac-poster.jpg',
    full: '/videos/compliance/ty-gard-ds-army-aar-tests.mp4',
    duration: '4:43',
  },
  {
    id: 'shock-gard',
    product: 'Shock-Gard®',
    meta: 'Association of American Railroads',
    title: 'Transportability impact testing',
    facts: [
      'Transportation Technology Center, Pueblo, Colorado, operated by the AAR, May 2017',
      '48 tote bins, 150,000 lbs, in a boxcar',
      'Four impacts up to 6.4 mph, including a reverse impact',
    ],
    loop: '/videos/compliance/shock-gard-aar-loop.mp4',
    poster: '/videos/compliance/shock-gard-aar-poster.jpg',
    full: '/videos/compliance/shock-gard-aar-test.mp4',
    duration: '2:12',
  },
];
