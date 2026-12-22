import { centerX } from '../../engine/collision';
import { SHOOTER as T } from '../../data/tuning';
import { fireShot } from '../shots';
import type { Enemy, World } from '../state';
import { moveEnemy, setState, toPlayer, type EnemyType } from './common';

/** Hovers at arm's length, circling, and flares up before it fires. */
export const shooter: EnemyType = {
  update,
  art: (e, step) => (e.state === 'windup' ? 'shooterLit' : `shooter${step}`),
  lift: (_, time) => 3 + Math.round(Math.sin(time / 14) * 1.5),
};

function update(w: World, e: Enemy): void {
  const { dir, dist } = toPlayer(w, e);
  if (e.state === 'windup') {
    if (e.timer > 0) return;
    fireShot(w, centerX(e), e.y, dir, { speed: T.shotSpeed, damage: T.shotDamage, art: 'shot' });
    w.sfx('shoot');
    setState(e, 'walk', T.reload);
    return;
  }

  if (e.timer <= 0) {
    w.sfx('windup');
    setState(e, 'windup', T.windup);
  } else if (dist < T.tooClose) moveEnemy(w, e, { x: -dir.x, y: -dir.y }, T.speed);
  else if (dist > T.tooFar) moveEnemy(w, e, dir, T.speed);
  // Circle the player, turning back whenever something is in the way.
  else if (moveEnemy(w, e, { x: -dir.y * e.dir.x, y: dir.x * e.dir.x }, T.speed * T.circle)) e.dir.x *= -1;
}
