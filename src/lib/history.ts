import { copy } from './cms';

/**
 * Gardian's history (gardian.com/about-us, 2026-12-23), in order: four milestones per scroll step of the timeline.
 * Customers stay anonymous, as on gardian.com.
 */
const T = copy('story');
export interface Milestone { year: number; title: string; text: string }

export const MILESTONES: Milestone[] = [
  { year: 1976, title: T('history.m01-title', 'Avi-Gard®', { label: '1976: title' }), text: T('history.m01', 'Walnut Industries develops the Avi-Gard® restraint system.', { label: '1976: text' }) },
  { year: 1997, title: T('history.m02-title', 'Ty-Gard International', { label: '1997: title' }), text: T('history.m02', 'Ty-Gard International Inc. is formed to expand the business globally.', { label: '1997: text' }) },
  { year: 1998, title: T('history.m03-title', 'A base in Europe', { label: '1998: title' }), text: T('history.m03', 'Ty-Gard Europe Ltd. is founded as the base of our European operations.', { label: '1998: text' }) },
  { year: 1999, title: T('history.m04-title', 'High-capacity production', { label: '1999: title' }), text: T('history.m04', 'A new high-capacity production line is installed in Bensalem, Pennsylvania.', { label: '1999: text' }) },
  { year: 2006, title: T('history.m05-title', 'AAR approval', { label: '2006: title' }), text: T('history.m05', 'Ty-Gard® is approved by the Association of American Railroads.', { label: '2006: text' }) },
  { year: 2008, title: T('history.m06-title', 'ISO 9001', { label: '2008: title' }), text: T('history.m06', 'ISO 9001 certification brings quality traceability and a management system, and leads to supplying Fortune 500 companies.', { label: '2008: text' }) },
  { year: 2012, title: T('history.m07-title', 'Capacity doubles', { label: '2012, line: title' }), text: T('history.m07', 'A second production line in Bensalem doubles capacity.', { label: '2012, line: text' }) },
  { year: 2012, title: T('history.m08-title', 'Shock-Gard is founded', { label: '2012, Shock-Gard: title' }), text: T('history.m08', 'Shock-Gard LLC is founded to develop and produce sustainable, reusable shock-absorbing systems that prevent damage.', { label: '2012, Shock-Gard: text' }) },
  { year: 2018, title: T('history.m09-title', 'U.S. patents', { label: '2018: title' }), text: T('history.m09', 'U.S. patents are issued for Ty-Gard DS™ (double strength) and Shock-Gard®.', { label: '2018: text' }) },
  { year: 2019, title: T('history.m10-title', 'Military approval', { label: '2019: title' }), text: T('history.m10', 'The U.S. Army and NATO Defense Ammunition Center approves Ty-Gard DS™ for securing explosives and ammunition in commercial and military transport units.', { label: '2019: text' }) },
  { year: 2020, title: T('history.m11-title', 'Shock-Gard® in Texas', { label: '2020, Lancaster: title' }), text: T('history.m11', 'A state-of-the-art Shock-Gard® manufacturing line is installed in Lancaster, Texas.', { label: '2020, Lancaster: text' }) },
  { year: 2020, title: T('history.m12-title', 'Network-wide rollout', { label: '2020, rollout: title' }), text: T('history.m12', 'A Fortune 500 beer, wine and spirits producer adopts Shock-Gard® at all of its breweries and distribution centers.', { label: '2020, rollout: text' }) },
  { year: 2023, title: T('history.m13-title', 'Cross-dock network', { label: '2023, network: title' }), text: T('history.m13', 'A Fortune 10 company directs its entire North American cross-dock network to use Ty-Gard DS™.', { label: '2023, network: text' }) },
  { year: 2023, title: T('history.m14-title', 'A third line', { label: '2023, line: title' }), text: T('history.m14', 'A third, state-of-the-art manufacturing line starts in Bensalem.', { label: '2023, line: text' }) },
  { year: 2024, title: T('history.m15-title', 'Gardian Holdings', { label: '2024, Holdings: title' }), text: T('history.m15', 'Ty-Gard and Shock-Gard partner with Somera Private Equity to form Gardian Holdings, fueling the next phase of growth.', { label: '2024, Holdings: text' }) },
  { year: 2024, title: T('history.m16-title', 'Headquarters in Plano', { label: '2024, Plano: title' }), text: T('history.m16', 'Gardian establishes its new corporate headquarters in Plano, Texas.', { label: '2024, Plano: text' }) },
];
