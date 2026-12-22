import { centerX } from '../../engine/collision';
import { SHOOTER as T } from '../../data/tuning';
import { fireShot } from '../shots';
import type { Enemy, World } from '../types';
import { moveEnemy, setState, toPlayer } from './common';

/** Hovers at arm's length, circling, and flares up before it fires. */
export function updateShooter(w: World, e: Enemy): void {
  const { dir, dist } = toPlayer(w, e);
  if (e.state === 'windup') {
    if (e.timer > 0) return;
    fireShot(w, centerX(e), e.y, dir, T.shotSpeed, T.shotDamage, 'shot');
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
