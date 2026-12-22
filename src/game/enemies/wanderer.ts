import { pick } from '../../engine/math';
import { WANDERER as T } from '../../data/tuning';
import type { Enemy, World } from '../state';
import { DIRS } from '../types';
import { moveEnemy, setState, type EnemyType } from './common';

/** Ambles in a random direction, pauses, and picks another. */
export const wanderer: EnemyType = { update };

function update(w: World, e: Enemy): void {
  if (e.state === 'walk') {
    const blocked = moveEnemy(w, e, e.dir, T.speed);
    if (blocked || e.timer <= 0) setState(e, 'rest', T.restFrames);
  } else if (e.timer <= 0) {
    e.dir = pick(Object.values(DIRS));
    setState(e, 'walk', T.walkFrames);
  }
}
