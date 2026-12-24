import { centerX, centerY } from '../../engine/collision';
import { FROSTLING as T } from '../../data/tuning';
import { burst } from '../particles';
import { dropLoot } from '../pickups';
import { fireRing } from '../shots';
import type { Enemy, World } from '../state';
import { moveEnemy, setState, toPlayer, type EnemyType } from './common';

/** A lump of ice with a grudge. It slides, it can't stop, and it goes to pieces when it is beaten. */
export const frostling: EnemyType = {
  update,
  react: (_, __, { weapon }) => (weapon === 'frost' ? false : undefined),
  art: (e, step) => (e.state === 'rush' ? 'frostlingSlide' : e.state === 'dazed' ? 'frostling1' : `frostling${e.state === 'walk' ? step : 0}`),
  drop(w, e) {
    fireRing(w, e, T.shards, { speed: T.shardSpeed, damage: 1, art: 'shard', life: T.shardLife });
    burst(w, 'glass', centerX(e), centerY(e));
    dropLoot(w, 'enemy', centerX(e), centerY(e));
  },
};

function update(w: World, e: Enemy): void {
  if (e.state === 'rush') {
    // Picks up speed for as long as it is let.
    e.streak = Math.min(T.topSpeed, e.streak + T.push);
    const blocked = moveEnemy(w, e, e.dir, e.streak);
    if (blocked) w.sfx('bonk');
    if (blocked || e.timer <= 0) setState(e, 'dazed', T.tired);
    return;
  }
  if (e.state === 'walk') moveEnemy(w, e, e.dir, T.speed);
  if (e.timer > 0) return;
  const { dir, dist } = toPlayer(w, e);
  e.dir = dir;
  if (e.state === 'windup') {
    e.streak = 0;
    w.sfx('slide');
    return setState(e, 'rush', T.slide);
  }
  if (dist < T.sight && e.state === 'walk') return setState(e, 'windup', T.windup);
  setState(e, 'walk', T.stride);
}
