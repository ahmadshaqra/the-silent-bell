import { centerX, centerY } from '../../engine/collision';
import { CLOD as T, ENEMY_RECOVER, ENEMY_STATS, FEEL } from '../../data/tuning';
import { burst } from '../particles';
import type { Enemy, World } from '../state';
import { blockBlow, moveEnemy, setState, toPlayer, type EnemyType, type Hit } from './common';

/** Something soft that lives inside a rock. Break the rock, and it only wants to get away. */
export const clod: EnemyType = {
  update,
  react,
  touch: (e) => (isBare(e) ? 0 : ENEMY_STATS.clod.touch),
  art: (e, step) => (isBare(e) ? `clodBare${step}` : `clod${e.state === 'walk' ? step : 0}`),
};

const isBare = (e: Enemy) => e.phase > 0;

function react(w: World, e: Enemy, { weapon }: Hit): boolean | undefined {
  if (isBare(e) || weapon === 'boomerang' || weapon === 'hook') return undefined;
  if (weapon !== 'maul' && weapon !== 'blast') {
    blockBlow(w, e);
    return true;
  }
  e.phase = 1;
  e.stun = 0;
  burst(w, 'rubble', centerX(e), centerY(e));
  w.freeze = FEEL.hitFreeze;
  w.sfx('smash');
  setState(e, 'rest', ENEMY_RECOVER);
  return true;
}

function update(w: World, e: Enemy): void {
  const { dir, dist } = toPlayer(w, e);
  if (isBare(e)) {
    if (e.state === 'rest' && e.timer > 0) return;
    e.state = 'walk';
    if (dist < T.scare) moveEnemy(w, e, { x: -dir.x, y: -dir.y }, T.fleeSpeed);
    return;
  }
  if (e.state === 'walk') {
    if (dist < T.sight) e.dir = dir;
    if (moveEnemy(w, e, e.dir, T.speed) || e.timer <= 0) setState(e, 'rest', T.pause);
  } else if (e.timer <= 0) setState(e, 'walk', T.stride);
}
