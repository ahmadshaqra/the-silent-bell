import { FLITTER as T } from '../../data/tuning';
import type { Enemy, World } from '../state';
import { driftEnemy, setState, toPlayer, type EnemyType } from './common';

/** Hangs still until somebody comes near, then flutters at them in loops, over walls and chasms alike. */
export const flitter: EnemyType = {
  update,
  free: true,
  art: (e, step) => (e.state === 'walk' ? `flitter${step}` : 'flitterRest'),
  lift: (e, time) => (e.stun > 0 ? 1 : 7 + Math.round(Math.sin(time / 9) * 2)),
};

function update(w: World, e: Enemy): void {
  const { dir, dist } = toPlayer(w, e);
  if (e.state !== 'walk') {
    if (e.timer <= 0 && dist < T.sight) {
      w.sfx('flutter');
      setState(e, 'walk', T.flyFrames);
    }
    return;
  }
  const swerve = Math.sin(w.time / T.swerveFrames + e.hp + e.w) * T.swerve;
  const [cos, sin] = [Math.cos(swerve), Math.sin(swerve)];
  driftEnemy(e, { x: dir.x * cos - dir.y * sin, y: dir.x * sin + dir.y * cos }, T.speed);
  if (e.timer <= 0) setState(e, 'rest', T.restFrames);
}
