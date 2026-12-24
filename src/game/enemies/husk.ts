import { centerX, centerY } from '../../engine/collision';
import { ENEMY_STATS, HUSK as T } from '../../data/tuning';
import type { Enemy, World } from '../state';
import { DIRS } from '../types';
import { blockBlow, dirOf, moveEnemy, setState, toPlayer, type EnemyType, type Hit } from './common';

/** An empty suit of armour. It turns blades from the front, so get behind it, or let it lunge and miss. */
export const husk: EnemyType = {
  update,
  react(w, e, hit) {
    if (hit.weapon !== 'sword' || e.stun > 0 || e.state === 'dazed' || !inFront(e, hit)) return undefined;
    blockBlow(w, e);
    return true;
  },
  touch: (e) => (e.state === 'dazed' ? 0 : e.state === 'rush' ? T.lungeDamage : ENEMY_STATS.husk.touch),
  art(e, step) {
    const side = e.facing === 'left' || e.facing === 'right';
    return `husk${side ? 'Right' : e.facing === 'up' ? 'Up' : 'Down'}${e.state === 'walk' ? step : 0}`;
  },
};

export function inFront(e: Enemy, { from }: Hit): boolean {
  const { x, y } = DIRS[e.facing];
  const [dx, dy] = [centerX(from) - centerX(e), centerY(from) - centerY(e)];
  return dx * x + dy * y > Math.hypot(dx, dy) * 0.35;
}

function update(w: World, e: Enemy): void {
  switch (e.state) {
    case 'windup':
      if (e.timer > 0) return;
      w.sfx('swing');
      return setState(e, 'rush', T.lungeFrames);
    case 'rush':
      if (moveEnemy(w, e, e.dir, T.lungeSpeed) || e.timer <= 0) setState(e, 'dazed', T.recover);
      return;
    case 'walk':
      // It commits to a heading for a while, which is what lets you slip round the side.
      moveEnemy(w, e, e.dir, T.speed);
      if (e.timer > 0) return;
      break;
    default:
      if (e.timer > 0) return;
  }
  const { dir, dist } = toPlayer(w, e);
  e.dir = DIRS[dirOf(dir)];
  e.facing = dirOf(dir);
  const aligned = Math.min(Math.abs(dir.x), Math.abs(dir.y)) * dist < T.lane;
  if (dist < T.reach && aligned) {
    w.sfx('windup');
    setState(e, 'windup', T.windup);
  } else setState(e, 'walk', T.stride);
}
