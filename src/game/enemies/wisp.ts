import { centerX } from '../../engine/collision';
import { drawSprite } from '../../engine/sprites';
import { PALETTE as P } from '../../data/palette';
import { WISP as T } from '../../data/tuning';
import { ghost, rankedSprite } from '../assets';
import type { Enemy, World } from '../state';
import { driftEnemy, setState, toPlayer, type EnemyType } from './common';

const isSolid = (e: Enemy) => e.state === 'rush' || e.state === 'dazed' || e.stun > 0;

/** A light with nobody holding it. Blades go straight through until it makes up its mind to hurt somebody. */
export const wisp: EnemyType = {
  update,
  free: true,
  // A flame is a thing it can feel, whatever it is doing.
  react: (_, e, { weapon }) => (isSolid(e) || weapon === 'flame' ? undefined : false),
  touch: (e) => (e.state === 'rush' ? 1 : 0),
  shadow: isSolid,
  draw(ctx, e, time) {
    const lift = 5 + Math.round(Math.sin(time / 12) * 2);
    const name = `wisp${(time >> 3) & 1}`;
    const img = rankedSprite(name, e.rank);
    const [x, y] = [centerX(e) - img.w / 2, e.y + e.h - img.h - lift];
    if (isSolid(e)) return drawSprite(ctx, img, x, y, { flash: e.flash > 0 });
    // Shows itself more and more as it winds up.
    if (e.state !== 'windup' || (time >> 2) & 1) ctx.drawImage(ghost(name, P.e, false, e.state !== 'windup'), Math.round(x), Math.round(y));
    else drawSprite(ctx, img, x, y);
  },
};

function update(w: World, e: Enemy): void {
  const { dir, dist } = toPlayer(w, e);
  if (e.state === 'rush') {
    driftEnemy(e, e.dir, T.rushSpeed);
    if (e.timer <= 0) setState(e, 'dazed', T.tired);
    return;
  }
  if (e.state === 'walk') {
    // Circles, always a little nearer.
    e.angle += T.swirl;
    driftEnemy(e, { x: dir.x * T.close + Math.cos(e.angle), y: dir.y * T.close + Math.sin(e.angle) }, T.speed);
  }
  if (e.timer > 0) return;
  if (e.state === 'windup') {
    e.dir = dir;
    w.sfx('swoop');
    setState(e, 'rush', T.rushFrames);
  } else if (e.state === 'walk' && dist < T.reach) {
    w.sfx('windup');
    setState(e, 'windup', T.windup);
  } else setState(e, 'walk', T.drift);
}
