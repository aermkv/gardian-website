/**
 * Isometric drawing helpers for the editorial graphics (IsoStack, IsoLoad; Anton 2026-12-16, after the DeepBook
 * illustrations). Everything is computed at build time into plain SVG polygons, so the graphics are crisp, light and
 * styled with CSS (fills and strokes come from classes, so the light / dark versions can restyle them).
 *
 * World axes: x runs down-right, y runs down-left, z runs up. One world unit = one SVG unit along an axis.
 */
const C = Math.cos(Math.PI / 6); // 0.866
const S = 0.5; // sin 30°

export type Pt = [number, number];

/** World (x, y, z) → screen (X, Y). */
export function iso(x: number, y: number, z: number): Pt {
  return [(x - y) * C, (x + y) * S - z];
}

export const pts = (list: Pt[]) => list.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');

export interface Box {
  top: string;
  left: string;
  right: string;
  /** painter's order: draw lower values first */
  depth: number;
}

/** The three visible faces of a box at (x, y, z) sized (w along x, d along y, h up). */
export function box(x: number, y: number, z: number, w: number, d: number, h: number): Box {
  const p = (a: number, b: number, c: number) => iso(a, b, c);
  return {
    top: pts([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)]),
    // the face along y at x + w (faces down-right on screen)
    right: pts([p(x + w, y, z), p(x + w, y + d, z), p(x + w, y + d, z + h), p(x + w, y, z + h)]),
    // the face along x at y + d (faces down-left on screen)
    left: pts([p(x, y + d, z), p(x + w, y + d, z), p(x + w, y + d, z + h), p(x, y + d, z + h)]),
    depth: x + y + z + (w + d) / 2,
  };
}

/** The outline of a flat rectangle at height z (for floors, ghost plates and void outlines). */
export function rect(x: number, y: number, z: number, w: number, d: number): string {
  return pts([iso(x, y, z), iso(x + w, y, z), iso(x + w, y + d, z), iso(x, y + d, z)]);
}

/**
 * An SVG transform that writes text on a vertical face: 'left' faces run along x (text slopes down to the right),
 * 'right' faces run along y (text slopes up to the right). `at` is the start of the baseline on screen.
 */
export function onFace(face: 'left' | 'right', at: Pt): string {
  const [X, Y] = at;
  return face === 'left'
    ? `matrix(${C.toFixed(4)} ${S} 0 1 ${X.toFixed(2)} ${Y.toFixed(2)})`
    : `matrix(${C.toFixed(4)} ${-S} 0 1 ${X.toFixed(2)} ${Y.toFixed(2)})`;
}
