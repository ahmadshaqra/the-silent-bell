import { centerX, centerY, moveBox } from '../../engine/collision';
import { normalize, randomBetween, type Vec } from '../../engine/math';
import type { Dir, Enemy, EnemyState, World } from '../types';

/** Switches state for a fixed time, or a random time within a range. */
export function setState(e: Enemy, state: EnemyState, frames: number | readonly [number, number]): void {
  e.state = state;
  e.timer = Math.round(typeof frames === 'number' ? frames : randomBetween(frames));
}

/** Moves with collision and turns to face the way it is heading. Returns true if blocked. */
export function moveEnemy(w: World, e: Enemy, dir: Vec, speed: number): boolean {
  if (dir.x !== 0 || dir.y !== 0) e.facing = dirOf(dir);
  const { hitX, hitY } = moveBox(e, dir.x * speed, dir.y * speed, w.room.enemySolid);
  return hitX || hitY;
}

export function dirOf({ x, y }: Vec): Dir {
  if (Math.abs(x) > Math.abs(y)) return x < 0 ? 'left' : 'right';
  return y < 0 ? 'up' : 'down';
}

/** Unit vector and distance from an enemy to the player. */
export function toPlayer(w: World, e: Enemy): { dir: Vec; dist: number } {
  const dx = centerX(w.player) - centerX(e);
  const dy = centerY(w.player) - centerY(e);
  return { dir: normalize(dx, dy), dist: Math.hypot(dx, dy) };
}
