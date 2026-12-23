import { centerX, centerY } from '../../engine/collision';
import { DIGGER as T, ENEMY_STATS } from '../../data/tuning';
import { burst } from '../particles';
import type { Enemy, World } from '../state';
import { moveEnemy, setState, toPlayer, type EnemyType } from './common';

const isBuried = (e: Enemy) => (e.state === 'walk' || e.state === 'windup') && e.stun === 0;

/** Tunnels towards footsteps as a moving hump of sand, then bursts out underneath them. */
export const digger: EnemyType = {
  update,
  react: (_, e) => (isBuried(e) ? false : undefined),
  touch: (e) => (e.state === 'rush' ? ENEMY_STATS.digger.touch : 0),
  shadow: (e) => !isBuried(e),
  art: (e, step) => (isBuried(e) ? `mound${step}` : e.state === 'rush' ? `digger${step}` : 'diggerTired'),
};

function update(w: World, e: Enemy): void {
  switch (e.state) {
    case 'walk': {
      const { dir, dist } = toPlayer(w, e);
      if (dist < T.sight) moveEnemy(w, e, dir, T.speed);
      if (dist > T.reach || e.timer > 0) return;
      w.sfx('push');
      return setState(e, 'windup', T.windup);
    }
    case 'windup':
      if (e.timer > 0) return;
      burst(w, 'shard', centerX(e), centerY(e));
      w.sfx('smash');
      return setState(e, 'rush', T.bite);
    case 'rush':
      if (e.timer <= 0) setState(e, 'dazed', T.tired);
      return;
    default:
      if (e.timer <= 0) setState(e, 'walk', T.dig);
  }
}
