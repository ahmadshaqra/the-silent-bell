import { centerX, centerY } from '../../engine/collision';
import { normalize } from '../../engine/math';
import { EMBER as T } from '../../data/tuning';
import { fireShot } from '../shots';
import type { Enemy, World } from '../state';
import { moveEnemy, setState, toPlayer, type EnemyType } from './common';

/** A blob of live slag. It hops after the player, and the floor burns wherever it comes down. */
export const ember: EnemyType = {
  update,
  burns: true,
  // Fire only makes it happier.
  react: (_, e, { weapon }) => (weapon === 'flame' && e.stun === 0 ? false : undefined),
  art: (e) => (e.state === 'rush' || (e.state === 'rest' && e.timer < T.crouch && e.timer > 4) ? 'ember1' : 'ember0'),
  lift: (e) => (e.state === 'rush' ? Math.sin((e.timer / T.hop) * Math.PI) * T.height : 0),
};

function update(w: World, e: Enemy): void {
  if (e.state === 'rush') {
    moveEnemy(w, e, e.dir, T.speed);
    if (e.timer > 0) return;
    fireShot(w, centerX(e), centerY(e) + 2, { x: 0, y: 0 }, { speed: 0, damage: T.burnDamage, art: 'fire', life: T.burn });
    return setState(e, 'rest', T.pause);
  }
  if (e.timer > 0) return;
  // Never quite straight at the player, or a retreat would always lead it into a line.
  const { dir } = toPlayer(w, e);
  const stray = (Math.random() - 0.5) * T.stray;
  e.dir = normalize(dir.x - dir.y * stray, dir.y + dir.x * stray);
  setState(e, 'rush', T.hop);
}
