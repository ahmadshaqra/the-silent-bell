import { centerX, centerY, type Rect } from '../engine/collision';
import type { World } from './state';

/** How far a straight line gets from a point before something solid stops it. */
export function lineOfSight(w: World, x: number, y: number, angle: number, most: number): number {
  const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
  for (let r = 0; r < most; r += 4) if (w.room.shotSolid(Math.floor((x + dx * r) / 16), Math.floor((y + dy * r) / 16))) return r;
  return most;
}

/** Whether nothing solid stands between a point and somebody. */
export function canSee(w: World, x: number, y: number, target: Rect): boolean {
  const [dx, dy] = [centerX(target) - x, centerY(target) - y];
  const dist = Math.hypot(dx, dy);
  return lineOfSight(w, x, y, Math.atan2(dy, dx), dist) >= dist;
}

/** Whether a beam from a point touches somebody. */
export function beamHits(x: number, y: number, angle: number, length: number, target: Rect): boolean {
  const [dx, dy] = [centerX(target) - x, centerY(target) - y];
  const along = dx * Math.cos(angle) + dy * Math.sin(angle);
  const across = Math.abs(dx * Math.sin(angle) - dy * Math.cos(angle));
  return along > 0 && along < length + target.w / 2 && across < target.w / 2 + 1;
}
