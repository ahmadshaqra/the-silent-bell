import { pick } from '../../engine/math';
import { WANDERER as T } from '../../data/tuning';
import { DIRS, type Enemy, type World } from '../types';
import { moveEnemy, setState } from './common';

/** Ambles in a random direction, pauses, and picks another. */
export function updateWanderer(w: World, e: Enemy): void {
  if (e.state === 'walk') {
    const blocked = moveEnemy(w, e, e.dir, T.speed);
    if (blocked || e.timer <= 0) setState(e, 'rest', T.restFrames);
  } else if (e.timer <= 0) {
    e.dir = pick(Object.values(DIRS));
    setState(e, 'walk', T.walkFrames);
  }
}
