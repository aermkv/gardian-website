import meta from '../content/vimeo.json';
import { copy } from './cms';

/**
 * The films on /resources/videos/ (Anton 2026-12-23), embedded from Gardian's Vimeo page by id, in the order shown;
 * the first is the featured one. Thumbnail, length and date come from src/content/vimeo.json, which
 * scripts/vimeo-meta.mjs refreshes before each build: a new film needs a line here and an entry there.
 *
 * Left out: films that show a customer's name (customers stay anonymous on public pages), raw clips and duplicates.
 */
const T = copy('videos');

export type VideoProduct = 'ty-gard' | 'shock-gard';
export interface Video {
  id: string;
  products: VideoProduct[];
  title: string;
  text: string;
  /** ISO date and duration, for the structured data */
  date: string;
  iso: string;
  /** "3:01" */
  length: string;
  thumb: (width: number) => string;
}

const LIST: { id: string; products: VideoProduct[]; title: string; text: string }[] = [
  { id: '1130296013', products: ['ty-gard'], title: T('films.application-title', 'How Ty-Gard® is applied', { label: 'Application process: title' }), text: T('films.application', 'The full application process, from bonding the bands to the container walls to closing them over the load.', { label: 'Application process: text' }) },
  { id: '1130294984', products: ['ty-gard'], title: T('films.palletized-title', 'Palletized goods in a 20 ft container', { label: '20 ft container: title' }), text: T('films.palletized', 'Ty-Gard® securing palletized cased goods in a 20 ft ocean container.', { label: '20 ft container: text' }) },
  { id: '220794787', products: ['shock-gard'], title: T('films.shock-gard-title', 'Meet Shock-Gard®', { label: 'Shock-Gard film: title' }), text: T('films.shock-gard', 'An introduction to the reusable Shock-Gard® panel.', { label: 'Shock-Gard film: text' }) },
  { id: '867712358', products: ['ty-gard'], title: T('films.install-title', 'How to install Ty-Gard®', { label: 'Install: title' }), text: T('films.install', 'A step-by-step installation guide for loading crews.', { label: 'Install: text' }) },
  { id: '217715866', products: ['shock-gard'], title: T('films.sg-aar-title', 'Shock-Gard® AAR test', { label: 'Shock-Gard AAR test: title' }), text: T('films.sg-aar', 'Shock-Gard® in testing for the Association of American Railroads.', { label: 'Shock-Gard AAR test: text' }) },
  { id: '1154717918', products: ['ty-gard', 'shock-gard'], title: T('films.receiver-title', 'Receiving a load', { label: 'Receiver: title' }), text: T('films.receiver', 'For receivers: a load secured with Ty-Gard® and Shock-Gard® Air.', { label: 'Receiver: text' }) },
  { id: '1122455713', products: ['ty-gard'], title: T('films.ezp-title', 'Easy Peel (EZP™) technology', { label: 'Easy Peel: title' }), text: T('films.ezp', 'How Easy Peel makes Ty-Gard® easier to remove once the load arrives.', { label: 'Easy Peel: text' }) },
  { id: '1221225770', products: ['ty-gard'], title: T('films.ezp-how-title', 'Easy Peel instructions', { label: 'Easy Peel instructions: title' }), text: T('films.ezp-how', 'Short instructions for working with Easy Peel.', { label: 'Easy Peel instructions: text' }) },
  { id: '1213629590', products: ['ty-gard'], title: T('films.ezp-receiver-title', 'Easy Peel for receivers', { label: 'Easy Peel, receiver: title' }), text: T('films.ezp-receiver', 'Removing Ty-Gard® at the receiving dock.', { label: 'Easy Peel, receiver: text' }) },
  { id: '1157596017', products: ['shock-gard'], title: T('films.void-gard-title', 'Void Gard®', { label: 'Void-Gard: title' }), text: T('films.void-gard', 'A short look at Void Gard®, from the Shock-Gard® family.', { label: 'Void-Gard: text' }) },
  { id: '1044757864', products: ['ty-gard'], title: T('films.toolkit-title', 'Quick-release tool kit', { label: 'Tool kit: title' }), text: T('films.toolkit', 'The quick-release tool kit for Ty-Gard DS™.', { label: 'Tool kit: text' }) },
  { id: '876753630', products: ['ty-gard'], title: T('films.peel-title', 'How to peel Ty-Gard®', { label: 'Peel: title' }), text: T('films.peel', 'Taking the bands off the wall after delivery.', { label: 'Peel: text' }) },
  { id: '997060590', products: ['ty-gard'], title: T('films.buddy-title', 'Peeling with the buddy system', { label: 'Buddy system: title' }), text: T('films.buddy', 'Two people removing Ty-Gard® together.', { label: 'Buddy system: text' }) },
  { id: '268057819', products: ['ty-gard'], title: T('films.army-title', 'U.S. Army and AAR tests', { label: 'Army and AAR tests: title' }), text: T('films.army', 'Impact and transportability tests of Ty-Gard DS™.', { label: 'Army and AAR tests: text' }) },
  { id: '260453425', products: ['ty-gard'], title: T('films.ds-demo-title', 'Ty-Gard DS™ demonstration', { label: 'DS demo: title' }), text: T('films.ds-demo', 'Ty-Gard DS™, the double-strength version, shown in use.', { label: 'DS demo: text' }) },
  { id: '258113497', products: ['ty-gard'], title: T('films.ds-story-title', 'The Ty-Gard DS™ story', { label: 'DS story: title' }), text: T('films.ds-story', 'The background to the double-strength version of Ty-Gard®.', { label: 'DS story: text' }) },
];

const META = meta as Record<string, { date: string; seconds: number; thumb: string }>;
export const VIDEOS: Video[] = LIST.map((v) => {
  const m = META[v.id];
  if (!m) throw new Error(`Vimeo film ${v.id} is missing from src/content/vimeo.json.`);
  const [min, sec] = [Math.floor(m.seconds / 60), m.seconds % 60];
  return {
    ...v,
    date: m.date,
    iso: `PT${min}M${sec}S`,
    length: `${min}:${String(sec).padStart(2, '0')}`,
    thumb: (width) => `${m.thumb}_${width}`,
  };
});
