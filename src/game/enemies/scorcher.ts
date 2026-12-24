import { centerX, centerY } from '../../engine/collision';
import { SCORCHER as T } from '../../data/tuning';
import { fireShot } from '../shots';
import type { Enemy, World } from '../state';
import { DIRS } from '../types';
import { dirOf, moveEnemy, setState, toPlayer, type EnemyType } from './common';

/** A lizard that lines itself up and breathes fire for as long as its breath lasts. Keep to its side. */
export const scorcher: EnemyType = {
  update,
  // It is made of the stuff.
  react: (_, e, { weapon }) => (weapon === 'flame' && e.stun === 0 ? false : undefined),
  art(e, step) {
    const side = e.facing === 'left' || e.facing === 'right';
    const mouth = e.state === 'windup' ? 'Puff' : e.state === 'rush' ? 'Open' : String(e.state === 'walk' ? step : 0);
    return `scorcher${side ? 'Side' : e.facing === 'up' ? 'Up' : 'Down'}${mouth}`;
  },
};

function update(w: World, e: Enemy): void {
  const { x, y } = DIRS[e.facing];
  if (e.state === 'rush') {
    if (e.timer % T.gap === 0) {
      const wobble = Math.sin(e.timer / 5) * T.wobble;
      const dir = { x: x + y * wobble, y: y + x * wobble };
      fireShot(w, centerX(e) + x * 10, centerY(e) + y * 10, dir, { speed: T.shotSpeed, damage: 1, art: 'fire', life: T.life });
      if (e.timer % (T.gap * 3) === 0) w.sfx('burn');
    }
    if (e.timer <= 0) setState(e, 'rest', T.tired);
    return;
  }
  if (e.state === 'walk') moveEnemy(w, e, e.dir, T.speed);
  if (e.timer > 0) return;
  if (e.state === 'windup') return setState(e, 'rush', T.breath);
  const { dir, dist } = toPlayer(w, e);
  const [across, along] = Math.abs(dir.x) > Math.abs(dir.y) ? [dir.y, dir.x] : [dir.x, dir.y];
  if (dist < T.reach && Math.abs(across) * dist < T.lane) {
    e.facing = dirOf(dir);
    w.sfx('windup');
    return setState(e, 'windup', T.windup);
  }
  // Shuffles sideways into line, or straight in once it is there.
  const lined = Math.abs(across) * dist < T.lane;
  const step = lined ? { x: 0, y: 0, ...(Math.abs(dir.x) > Math.abs(dir.y) ? { x: Math.sign(along) } : { y: Math.sign(along) }) } : Math.abs(dir.x) > Math.abs(dir.y) ? { x: 0, y: Math.sign(across) } : { x: Math.sign(across), y: 0 };
  e.dir = step;
  setState(e, 'walk', T.stride);
}
