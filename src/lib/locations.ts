import { copy } from './cms';

/** Gardian's addresses, shown on Our Story and Contact. One set of CMS items (page "Our Story", section Locations). */
const T = copy('story');

export const LOCATIONS = [
  { id: 'plano', lat: 33.08, lon: -96.8, side: 'up' as const, city: T('locations.plano', 'Plano, Texas', { label: 'Plano: name' }), role: T('locations.plano-role', 'Corporate headquarters', { label: 'Plano: role' }), address: T('locations.plano-address', '5700 Tennyson, Suite 275, Plano, TX 75024', { label: 'Plano: address' }) },
  { id: 'bensalem', lat: 40.1, lon: -74.94, side: 'left' as const, city: T('locations.bensalem', 'Bensalem, Pennsylvania', { label: 'Bensalem: name' }), role: T('locations.bensalem-role', 'Ty-Gard® manufacturing', { label: 'Bensalem: role' }), address: T('locations.bensalem-address', '1356 Adams Rd, Bensalem, PA 19020', { label: 'Bensalem: address' }) },
  { id: 'lancaster', lat: 32.6, lon: -96.77, side: 'down' as const, city: T('locations.lancaster', 'Lancaster, Texas', { label: 'Lancaster: name' }), role: T('locations.lancaster-role', 'Shock-Gard® manufacturing', { label: 'Lancaster: role' }), address: T('locations.lancaster-address', '3951 Corporate Dr, Suite 200, Lancaster, TX 75134', { label: 'Lancaster: address' }) },
];
