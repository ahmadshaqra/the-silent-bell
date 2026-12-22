import { centerX, centerY } from '../../engine/collision';
import { pick, type Vec } from '../../engine/math';
import { CHARGER as T, FEEL } from '../../data/tuning';
import type { Enemy, World } from '../state';
import { DIRS } from '../types';
import { dirOf, moveEnemy, setState, type EnemyType } from './common';

/** Patrols until the player crosses its lane, then paws the ground and rushes. */
export const charger: EnemyType = {
  update,
  art(e, step) {
    const side = e.facing === 'left' || e.facing === 'right';
    return `charger${side ? 'Right' : e.facing === 'up' ? 'Up' : 'Down'}${step}`;
  },
};

function update(w: World, e: Enemy): void {
  switch (e.state) {
    case 'windup':
      if (e.timer <= 0) setState(e, 'rush', T.rushFrames);
      return;
    case 'rush':
      if (moveEnemy(w, e, e.dir, T.rushSpeed)) {
        w.sfx('bonk');
        w.shake = Math.max(w.shake, FEEL.shakeLight);
        setState(e, 'dazed', T.dazed);
      } else if (e.timer <= 0) setState(e, 'rest', T.restFrames);
      return;
    case 'dazed':
      if (e.timer <= 0) setState(e, 'rest', T.restFrames);
      return;
  }

  const lane = laneToPlayer(w, e);
  if (lane) {
    e.dir = lane;
    e.facing = dirOf(lane);
    w.sfx('windup');
    setState(e, 'windup', T.windup);
  } else if (e.state === 'walk') {
    if (moveEnemy(w, e, e.dir, T.speed) || e.timer <= 0) setState(e, 'rest', T.restFrames);
  } else if (e.timer <= 0) {
    e.dir = pick(Object.values(DIRS));
    setState(e, 'walk', T.walkFrames);
  }
}

/** The straight direction to the player, if they are lined up, in range and not behind a wall. */
function laneToPlayer(w: World, e: Enemy): Vec | null {
  const dx = centerX(w.player) - centerX(e);
  const dy = centerY(w.player) - centerY(e);
  const dist = Math.max(Math.abs(dx), Math.abs(dy));
  if (Math.min(Math.abs(dx), Math.abs(dy)) > T.lane || dist > T.sight) return null;
  const dir = Math.abs(dx) > Math.abs(dy) ? { x: Math.sign(dx), y: 0 } : { x: 0, y: Math.sign(dy) };
  for (let d = 8; d < dist; d += 8) {
    const tx = Math.floor((centerX(e) + dir.x * d) / 16);
    const ty = Math.floor((centerY(e) + dir.y * d) / 16);
    if (w.room.solid(tx, ty)) return null;
  }
  return dir;
}
