import { ENEMY_STATS, REVENANT as T } from '../../data/tuning';
import type { Enemy, World } from '../state';
import { DIRS } from '../types';
import { blockBlow, dirOf, moveEnemy, setState, toPlayer, type EnemyType } from './common';
import { inFront } from './husk';

/** A ringer's guard, long dead and very good at it. It comes on in strings of blows, and only its back is ever open until it has finished. */
export const revenant: EnemyType = {
  update,
  react(w, e, hit) {
    if ((hit.weapon !== 'sword' && hit.weapon !== 'dart') || e.stun > 0 || e.state === 'dazed' || !inFront(e, hit)) return undefined;
    blockBlow(w, e);
    // Being struck only makes it angrier.
    if (e.state === 'walk' || e.state === 'rest') strike(w, e, T.quick);
    return true;
  },
  touch: (e) => (e.state === 'dazed' ? 0 : e.state === 'rush' ? T.blow : ENEMY_STATS.revenant.touch),
  art(e, step) {
    const side = e.facing === 'left' || e.facing === 'right';
    const pose = e.state === 'windup' ? 'Raise' : e.state === 'rush' ? 'Strike' : e.state === 'dazed' ? 'Bow' : String(e.state === 'walk' ? step : 0);
    return `revenant${side ? 'Right' : e.facing === 'up' ? 'Up' : 'Down'}${pose}`;
  },
};

/** Squares up for the next blow. */
function strike(w: World, e: Enemy, windup: number): void {
  const { dir } = toPlayer(w, e);
  e.facing = dirOf(dir);
  e.dir = dir;
  w.sfx('windup');
  setState(e, 'windup', windup);
}

function update(w: World, e: Enemy): void {
  if (e.state === 'windup') {
    if (e.timer > 0) return;
    w.sfx('swing');
    return setState(e, 'rush', T.lungeFrames);
  }
  if (e.state === 'rush') {
    const { facing } = e;
    const stopped = moveEnemy(w, e, e.dir, T.lungeSpeed);
    e.facing = facing;
    if (!stopped && e.timer > 0) return;
    if (++e.combo < T.blows) return strike(w, e, T.quick);
    e.combo = 0;
    return setState(e, 'dazed', T.tired);
  }
  if (e.state === 'walk') moveEnemy(w, e, e.dir, T.speed);
  if (e.timer > 0) return;
  const { dir, dist } = toPlayer(w, e);
  if (dist < T.reach) return strike(w, e, T.windup);
  e.dir = DIRS[dirOf(dir)];
  setState(e, 'walk', T.stride);
}
