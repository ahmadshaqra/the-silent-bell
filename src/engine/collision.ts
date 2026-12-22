import { clamp } from './math';

export const TILE = 16;

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Answers "is this tile solid?" for whoever is moving. */
export type SolidAt = (tx: number, ty: number) => boolean;

type Axis = 'x' | 'y';
const EPS = 1e-6;

export const centerX = (r: Rect) => r.x + r.w / 2;
export const centerY = (r: Rect) => r.y + r.h / 2;

export function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

export function tileRect(tx: number, ty: number): Rect {
  return { x: tx * TILE, y: ty * TILE, w: TILE, h: TILE };
}

export function touchesSolid(r: Rect, solid: SolidAt): boolean {
  const x1 = Math.floor((r.x + r.w - EPS) / TILE);
  const y1 = Math.floor((r.y + r.h - EPS) / TILE);
  for (let ty = Math.floor(r.y / TILE); ty <= y1; ty++) {
    for (let tx = Math.floor(r.x / TILE); tx <= x1; tx++) if (solid(tx, ty)) return true;
  }
  return false;
}

/** Moves one axis at a time, stopping flush against solid tiles. Reports which axes were blocked. */
export function moveBox(box: Rect, dx: number, dy: number, solid: SolidAt): { hitX: boolean; hitY: boolean } {
  return { hitX: moveAxis(box, 'x', dx, solid), hitY: moveAxis(box, 'y', dy, solid) };
}

function moveAxis(box: Rect, axis: Axis, delta: number, solid: SolidAt): boolean {
  const size = axis === 'x' ? box.w : box.h;
  let left = delta;
  while (left !== 0) {
    // Steps stay under one tile so fast movers can't tunnel through walls.
    const step = clamp(left, 1 - TILE, TILE - 1);
    const from = box[axis];
    box[axis] = from + step;
    if (touchesSolid(box, solid)) {
      box[axis] =
        step > 0 ? Math.ceil((from + size - EPS) / TILE) * TILE - size : Math.floor((from + EPS) / TILE) * TILE;
      return true;
    }
    left -= step;
  }
  return false;
}

/**
 * When a straight move is blocked by only the corner of a tile, returns the signed sideways
 * distance that would clear it. Returns 0 if the way is open or the overlap exceeds `reach`.
 */
export function cornerNudge(box: Rect, axis: Axis, dir: number, solid: SolidAt, reach: number): number {
  const probe: Rect = { ...box };
  probe[axis] += dir;
  if (!touchesSolid(probe, solid)) return 0;

  const cross: Axis = axis === 'x' ? 'y' : 'x';
  for (let dist = 1; dist <= reach; dist++) {
    for (const shift of [-dist, dist]) {
      probe[cross] = box[cross] + shift;
      probe[axis] = box[axis] + dir;
      if (touchesSolid(probe, solid)) continue;
      probe[axis] = box[axis];
      if (!touchesSolid(probe, solid)) return shift;
    }
  }
  return 0;
}

/** Safety net: moves a box that overlaps solid tiles to the nearest free spot. */
export function eject(box: Rect, solid: SolidAt, maxDist = TILE * 4): boolean {
  if (!touchesSolid(box, solid)) return false;
  const { x, y } = box;
  for (let d = 1; d <= maxDist; d++) {
    for (const [sx, sy] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      box.x = x + sx * d;
      box.y = y + sy * d;
      if (!touchesSolid(box, solid)) return true;
    }
  }
  box.x = x;
  box.y = y;
  return false;
}
