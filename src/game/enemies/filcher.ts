import { centerX, centerY, overlaps } from '../../engine/collision';
import { normalize } from '../../engine/math';
import { FILCHER as T, PICKUP } from '../../data/tuning';
import { hurtPlayer } from '../harm';
import { burst } from '../particles';
import { dropLoot, spawnPickup } from '../pickups';
import type { Enemy, World } from '../state';
import { moveEnemy, toPlayer, type EnemyType } from './common';

/** `shell` is how many coins it has made off with. */
const isLoaded = (e: Enemy) => e.shell > 0;

/** Weaves in, helps itself to a few coins, and runs. Catch it to get them back, and a little over. */
export const filcher: EnemyType = {
  update,
  drop,
  art: (e, step) => (isLoaded(e) ? 'filcherSack' : 'filcher') + step,
};

function update(w: World, e: Enemy): void {
  if (e.timer > 0 && e.state === 'rest') return;
  e.state = 'walk';
  const { dir } = toPlayer(w, e);
  if (isLoaded(e)) {
    // Cornered, it slips along the wall.
    if (moveEnemy(w, e, { x: -dir.x, y: -dir.y }, T.fleeSpeed)) moveEnemy(w, e, { x: -dir.y, y: dir.x }, T.fleeSpeed);
    return;
  }
  const weave = Math.sin(e.timer / T.weaveFrames) * T.weave;
  moveEnemy(w, e, normalize(dir.x - dir.y * weave, dir.y + dir.x * weave), T.speed);
  const { player: p, progress } = w;
  if (!overlaps(e, p) || p.invuln > 0 || p.state === 'dash') return;
  if (progress.coins === 0) return void hurtPlayer(w, T.bite, e);
  e.shell = Math.min(T.takes, progress.coins);
  progress.coins -= e.shell;
  p.invuln = PICKUP.settle;
  burst(w, 'spark', centerX(p), centerY(p));
  w.sfx('catch');
}

function drop(w: World, e: Enemy): void {
  if (!isLoaded(e)) return dropLoot(w, 'enemy', centerX(e), centerY(e));
  for (let i = 0; i <= e.shell; i++) spawnPickup(w, 'coin', centerX(e) + (i - e.shell / 2) * 6, centerY(e) + ((i & 1) * 2 - 1) * 3);
}
