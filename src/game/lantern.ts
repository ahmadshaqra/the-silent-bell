import { centerX, centerY } from '../engine/collision';
import { LANTERN as T } from '../data/tuning';
import { fireShot } from './shots';
import type { World } from './state';
import { DIRS } from './types';

/** Breathes a short-lived flame straight ahead. What it touches is decided by `updateShots`. */
export function breatheFlame(w: World): boolean {
  if (w.shots.some((s) => s.art === 'flame')) return false;
  const p = w.player;
  const dir = DIRS[p.facing];
  const [x, y] = [centerX(p) + dir.x * T.reach, centerY(p) + dir.y * T.reach];
  fireShot(w, x, y, dir, { speed: T.speed, damage: T.damage, art: 'flame', life: T.life, friendly: true });
  w.sfx('burn');
  return true;
}
