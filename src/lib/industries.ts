/** The nine industries of the sitemap: loads in the 3D panel and the solutions list (/industries/, copy doc industries). */
import { copy } from './cms';

const T = copy('industries');

// Left panel of the 3D viewer: the sitemap's nine industries; which Tech Hub scenes each one loads is in INDUSTRY_UNITS.
export const INDUSTRIES = [
  { id: 'food-beverage', title: T('loads.food-title', 'Food & Beverage', { label: 'Food & Beverage: title' }), text: T('loads.food', 'Cans, cases, kegs and fresh produce, dry or refrigerated, on road and rail.', { label: 'Food & Beverage' }) },
  { id: 'chemicals-haz-mat', title: T('loads.chemicals-title', 'Chemicals / Haz Mat', { label: 'Chemicals / Haz Mat: title' }), text: T('loads.chemicals', 'Drums and IBCs held to the container walls, so rows can’t shift or tip.', { label: 'Chemicals / Haz Mat' }) },
  { id: 'automotive', title: T('loads.automotive-title', 'Automotive', { label: 'Automotive: title' }), text: T('loads.automotive', 'Racks of components and reusable containers, with the gaps under control.', { label: 'Automotive' }) },
  { id: 'defense', title: T('loads.defense-title', 'Defense', { label: 'Defense: title' }), text: T('loads.defense', 'Dense, high-value loads that have to stay exactly where they were placed.', { label: 'Defense' }) },
  { id: 'pharmaceuticals', title: T('loads.pharma-title', 'Pharmaceuticals', { label: 'Pharmaceuticals: title' }), text: T('loads.pharma', 'Cartons and totes, held in place from dock to door.', { label: 'Pharmaceuticals' }) },
  { id: 'consumer-goods', title: T('loads.consumer-title', 'Consumer Goods', { label: 'Consumer Goods: title' }), text: T('loads.consumer', 'Floor-loaded cases, stacked pallets and bags, headed for retail.', { label: 'Consumer Goods' }) },
  { id: 'construction-materials', title: T('loads.construction-title', 'Construction Materials', { label: 'Construction Materials: title' }), text: T('loads.construction', 'Heavy bags and bulk bags, kept from leaning into the empty space.', { label: 'Construction Materials' }) },
  { id: 'agriculture', title: T('loads.agriculture-title', 'Agriculture', { label: 'Agriculture: title' }), text: T('loads.agriculture', 'Produce bins, bulk bags and sacks, from the field to the port.', { label: 'Agriculture' }) },
  { id: 'pulp-paper', title: T('loads.paper-title', 'Pulp & Paper', { label: 'Pulp & Paper: title' }), text: T('loads.paper', 'Rolls and bales cushioned by reusable panels that protect their edges.', { label: 'Pulp & Paper' }) },
];
const learnMore = T('solutions.learn-more', 'Learn more', { label: 'Link' });
// The list: Ty-Gard® or Shock-Gard®, with the case study where there is one. Facts are those of the Case Studies page.
export const INDUSTRY_SOLUTIONS = [
  {
    product: T('solutions.food-product', 'Ty-Gard®', { label: 'Food & Beverage: product in the list' }),
    caption: T('solutions.food-caption', 'Case study · Ty-Gard®', { label: 'Food & Beverage: caption' }),
    title: T('solutions.food-title', 'No more rejected loads', { label: 'Food & Beverage: title' }),
    text: T('solutions.food', 'A major retailer was turning away more than 30% of a coffee shipper’s loads because of shift and damage. Once the loads were secured with Ty-Gard®, rejections went to zero.', { label: 'Food & Beverage: abstract' }),
    href: '/resources/case-studies/#coffee',
    image: { src: '/images/case-studies/pallets.jpg', alt: T('solutions.food-alt', 'Palletized boxes in a trailer, held by Ty-Gard® bands and sealed with Ty-Patch®', { hidden: true, label: 'Food & Beverage: image description' }), position: '50% 75%' },
    more: { label: T('solutions.food-more', 'See also: Beer by rail', { label: 'Food & Beverage: second link' }), href: '/resources/case-studies/#brewery' },
  },
  {
    product: T('solutions.chemicals-product', 'Ty-Gard®', { label: 'Chemicals / Haz Mat: product in the list' }),
    caption: T('solutions.chemicals-caption', 'Solution · Ty-Gard®', { label: 'Chemicals / Haz Mat: caption' }),
    title: T('solutions.chemicals-title', 'Approved for dangerous goods', { label: 'Chemicals / Haz Mat: title' }),
    text: T('solutions.chemicals', 'Ty-Gard® bands hold drums and IBCs to the walls of the container. Gardian securement is tested and approved for general cargo and dangerous goods on road, rail and ocean.', { label: 'Chemicals / Haz Mat: abstract' }),
    href: '/resources/compliance/',
    image: { src: '/images/industries/chemicals.jpg', alt: T('solutions.chemicals-alt', 'Rendering: drums in a container, held to its walls by Ty-Gard® bands', { hidden: true, label: 'Chemicals / Haz Mat: image description' }) },
  },
  {
    product: T('solutions.automotive-product', 'Shock-Gard®', { label: 'Automotive: product in the list' }),
    caption: T('solutions.automotive-caption', 'Solution · Shock-Gard®', { label: 'Automotive: caption' }),
    title: T('solutions.automotive-title', 'Racks that stay put by rail', { label: 'Automotive: title' }),
    text: T('solutions.automotive', 'Reusable Shock-Gard® panels fill the gaps between racks of components in a boxcar and absorb the impacts along the way.', { label: 'Automotive: abstract' }),
    href: '/products/shock-gard/',
    image: { src: '/images/shock-gard/applications/auto-1.jpg', alt: T('solutions.automotive-alt', 'Racks of transmissions in a railcar, separated by Shock-Gard® panels', { hidden: true, label: 'Automotive: image description' }) },
  },
  {
    product: T('solutions.defense-product', 'Shock-Gard®', { label: 'Defense: product in the list' }),
    caption: T('solutions.defense-caption', 'Case study · Shock-Gard®', { label: 'Defense: caption' }),
    title: T('solutions.defense-title', 'From the road back to the railroad', { label: 'Defense: title' }),
    text: T('solutions.defense', 'Damage by rail was pushing artillery projectiles onto the road. General Dynamics put Shock-Gard® on trial in railcars, and it completed the trials with perfect results.', { label: 'Defense: abstract' }),
    href: '/resources/case-studies/#general-dynamics',
    image: { src: '/images/case-studies/defense.jpg', alt: T('solutions.defense-alt', 'Rows of palletized artillery projectiles outside a warehouse', { hidden: true, label: 'Defense: image description' }), position: '50% 75%' },
  },
  {
    product: T('solutions.pharma-product', 'Ty-Gard®', { label: 'Pharmaceuticals: product in the list' }),
    caption: T('solutions.pharma-caption', 'Solution · Ty-Gard®', { label: 'Pharmaceuticals: caption' }),
    title: T('solutions.pharma-title', 'Every carton in its place', { label: 'Pharmaceuticals: title' }),
    text: T('solutions.pharma', 'Adhesive-backed Ty-Gard® bands hold palletized cartons and totes to the walls of the trailer or container, so the load can’t move into the space around it.', { label: 'Pharmaceuticals: abstract' }),
    href: '/products/ty-gard/',
    image: { src: '/images/industries/pharmaceuticals.jpg', alt: T('solutions.pharma-alt', 'Rendering: palletized cartons in a container, secured by Ty-Gard® and Ty-Patch®', { hidden: true, label: 'Pharmaceuticals: image description' }) },
  },
  {
    product: T('solutions.consumer-product', 'Ty-Gard®', { label: 'Consumer Goods: product in the list' }),
    caption: T('solutions.consumer-caption', 'Case study · Ty-Gard®', { label: 'Consumer Goods: caption' }),
    title: T('solutions.consumer-title', 'Load failures, down to zero', { label: 'Consumer Goods: title' }),
    text: T('solutions.consumer', 'Cases loaded straight onto the trailer floor are hard to keep in place. One shipper saw more than 80 of its floor loads fail in the worst weeks. With Ty-Gard® across its network, failures dropped to zero.', { label: 'Consumer Goods: abstract' }),
    href: '/resources/case-studies/#floor-loads',
    image: { src: '/images/case-studies/floor-loads.jpg', alt: T('solutions.consumer-alt', 'Trailer cut open to show floor-loaded boxes held in place by Ty-Gard® bands', { hidden: true, label: 'Consumer Goods: image description' }), position: '50% 35%' },
  },
  {
    product: T('solutions.construction-product', 'Shock-Gard®', { label: 'Construction Materials: product in the list' }),
    caption: T('solutions.construction-caption', 'Solution · Shock-Gard®', { label: 'Construction Materials: caption' }),
    title: T('solutions.construction-title', 'No room to lean', { label: 'Construction Materials: title' }),
    text: T('solutions.construction', 'Bagged materials are heavy, and they settle into every gap. Shock-Gard® panels fill the voids between pallets and keep the stacks upright.', { label: 'Construction Materials: abstract' }),
    href: '/products/shock-gard/products/',
    image: { src: '/images/shock-gard/applications/bags-2.jpg', alt: T('solutions.construction-alt', 'Rendering: pallets of 50-lb bags in a railcar, braced by Shock-Gard® panels', { hidden: true, label: 'Construction Materials: image description' }) },
  },
  {
    product: T('solutions.agriculture-product', 'Ty-Gard®', { label: 'Agriculture: product in the list' }),
    caption: T('solutions.agriculture-caption', 'Solution · Ty-Gard®', { label: 'Agriculture: caption' }),
    title: T('solutions.agriculture-title', 'Fresh produce, held in place', { label: 'Agriculture: title' }),
    text: T('solutions.agriculture', 'Bulk bins of produce travel in a refrigerated unit, held to its walls by Ty-Gard® bands. The same system secures bulk bags in an ocean container.', { label: 'Agriculture: abstract' }),
    href: '/modes-of-transportation/',
    image: { src: '/images/industries/agriculture.jpg', alt: T('solutions.agriculture-alt', 'Rendering: bulk bins of produce in a refrigerated trailer, secured by Ty-Gard® and Ty-Patch®', { hidden: true, label: 'Agriculture: image description' }) },
  },
  {
    product: T('solutions.paper-product', 'Shock-Gard®', { label: 'Pulp & Paper: product in the list' }),
    caption: T('solutions.paper-caption', 'Solution · Shock-Gard®', { label: 'Pulp & Paper: caption' }),
    title: T('solutions.paper-title', 'Protection down to the edge', { label: 'Pulp & Paper: title' }),
    text: T('solutions.paper', 'Paper rolls and pulp bales are easily damaged at the edges. Shock-Gard® panels cushion them in the railcar, and come back to be used again.', { label: 'Pulp & Paper: abstract' }),
    href: '/products/shock-gard/how-it-works/',
    image: { src: '/images/industries/pulp-paper.jpg', alt: T('solutions.paper-alt', 'Rendering: stacked paper rolls in a railcar, protected by Shock-Gard® panels', { hidden: true, label: 'Pulp & Paper: image description' }) },
  },
].map((s, i) => ({ ...s, id: INDUSTRIES[i].id, name: INDUSTRIES[i].title, link: { label: learnMore, href: s.href } }));
