import { normalize, randomBetween } from '../../engine/math';
import { SKITTER as T } from '../../data/tuning';
import type { Enemy, World } from '../state';
import { moveEnemy, setState, toPlayer, type EnemyType } from './common';

/** All stops and starts. It darts roughly towards the player, freezes, and darts again. */
export const skitter: EnemyType = {
  update,
  art: (e, step) => `skitter${e.state === 'rush' ? step : 0}`,
};

function update(w: World, e: Enemy): void {
  if (e.state === 'rush') {
    if (moveEnemy(w, e, e.dir, T.speed) || e.timer <= 0) setState(e, 'rest', T.pause);
    return;
  }
  if (e.timer > 0) return;
  const { dir } = toPlayer(w, e);
  const veer = randomBetween(T.veer) * (Math.random() < 0.5 ? -1 : 1);
  e.dir = normalize(dir.x - dir.y * veer, dir.y + dir.x * veer);
  setState(e, 'rush', T.dart);
}
