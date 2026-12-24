import { centerX, centerY, moveBox } from '../../engine/collision';
import { GEODE as T } from '../../data/tuning';
import { burst } from '../particles';
import { dropLoot } from '../pickups';
import type { Enemy, World } from '../state';
import { createEnemy, type EnemyType } from './common';

/** `phase` is 1 for the pieces. */
const isPiece = (e: Enemy) => e.phase > 0;

/** Rolls from wall to wall at an angle and never stops. Break one and there are two. */
export const geode: EnemyType = {
  update,
  drop: split,
  art: (e, step) => (isPiece(e) ? 'geodelet' : 'geode') + step,
};

function update(w: World, e: Enemy): void {
  if (e.state === 'rest') {
    e.state = 'walk';
    if (Math.abs(e.dir.x) === 1) e.dir = { x: Math.random() < 0.5 ? -0.7 : 0.7, y: Math.random() < 0.5 ? -0.7 : 0.7 };
  }
  const speed = isPiece(e) ? T.small.speed : T.speed;
  const { hitX, hitY } = moveBox(e, e.dir.x * speed, e.dir.y * speed, w.room.enemySolid);
  if (hitX) e.dir.x *= -1;
  if (hitY) e.dir.y *= -1;
}

function split(w: World, e: Enemy): void {
  if (isPiece(e)) return dropLoot(w, 'enemy', centerX(e), centerY(e));
  burst(w, 'glass', centerX(e), centerY(e));
  w.sfx('shatter');
  const { size, hp } = T.small;
  for (const side of [-1, 1]) {
    const piece = { ...createEnemy('geode', 0, 0, w.room.def), x: centerX(e) - size / 2 + side * 4, y: centerY(e) - size / 2, w: size, h: size, hp, phase: 1 };
    piece.dir = { x: side * 0.7, y: Math.random() < 0.5 ? -0.7 : 0.7 };
    w.enemies.push(piece);
    // The blow that broke it doesn't count against the pieces.
    w.player.struck.add(piece);
  }
}
