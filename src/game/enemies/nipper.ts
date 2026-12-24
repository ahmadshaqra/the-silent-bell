import { centerX, centerY } from '../../engine/collision';
import { NIPPER as T } from '../../data/tuning';
import type { Enemy, World } from '../state';
import { DIRS } from '../types';
import { blockBlow, dirOf, moveEnemy, setState, toPlayer, type EnemyType } from './common';

/** A crab. It goes sideways round the player with its claws up, then snaps, and takes a moment to get them back. */
export const nipper: EnemyType = {
  update,
  react(w, e, hit) {
    const guarded = e.state === 'walk' || e.state === 'windup';
    if (!guarded || e.stun > 0 || (hit.weapon !== 'sword' && hit.weapon !== 'dart') || isBehind(e, hit.from)) return undefined;
    blockBlow(w, e);
    return true;
  },
  touch: (e) => (e.state === 'dazed' ? 0 : e.state === 'rush' ? T.snap : 1),
  art: (e, step) => (e.state === 'windup' || e.state === 'rush' ? 'nipperOpen' : e.state === 'dazed' ? 'nipperDown' : `nipper${step}`),
};

function isBehind(e: Enemy, from: World['player'] | { x: number; y: number; w: number; h: number }): boolean {
  const { x, y } = DIRS[e.facing];
  return (centerX(from) - centerX(e)) * x + (centerY(from) - centerY(e)) * y < 0;
}

function update(w: World, e: Enemy): void {
  if (e.state === 'windup') {
    if (e.timer > 0) return;
    w.sfx('swing');
    return setState(e, 'rush', T.lungeFrames);
  }
  if (e.state === 'rush') {
    if (moveEnemy(w, e, e.dir, T.lungeSpeed) || e.timer <= 0) setState(e, 'dazed', T.tired);
    return;
  }
  const { dir, dist } = toPlayer(w, e);
  if (e.state === 'walk') {
    // Side to side, keeping its face to the player and closing in a little as it goes.
    const side = { x: -dir.y * e.dir.x + dir.x * T.close, y: dir.x * e.dir.x + dir.y * T.close };
    if (moveEnemy(w, e, side, T.speed)) e.dir = { x: -e.dir.x, y: 0 };
    e.facing = dirOf(dir);
  }
  if (e.timer > 0) return;
  if (dist < T.reach && e.state === 'walk') {
    e.dir = dir;
    w.sfx('windup');
    return setState(e, 'windup', T.windup);
  }
  e.dir = { x: Math.random() < 0.5 ? 1 : -1, y: 0 };
  setState(e, 'walk', T.stride);
}
