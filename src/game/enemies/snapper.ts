import { centerX, centerY, moveBox } from '../../engine/collision';
import { normalize } from '../../engine/math';
import type { Ctx } from '../../engine/renderer';
import { drawSprite } from '../../engine/sprites';
import { ENEMY_STATS, SNAPPER as T } from '../../data/tuning';
import { sprite } from '../assets';
import type { Enemy, World } from '../state';
import { blockBlow, setState, toPlayer, type EnemyType, type Hit } from './common';

const stretch = (e: Enemy) => Math.hypot(e.x - e.home.x, e.y - e.home.y);
const isShut = (e: Enemy) => e.state === 'rest' && e.stun === 0 && stretch(e) < 1;

/** A bud on a long neck. It is shut tight until it bites, and worn out for a moment after. */
export const snapper: EnemyType = {
  update,
  free: true, // rooted, so nothing pushes it about
  react(w: World, e: Enemy, { weapon }: Hit) {
    if (!isShut(e) || weapon === 'flame' || weapon === 'blast' || weapon === 'maul' || weapon === 'quake') return undefined;
    blockBlow(w, e);
    return true;
  },
  touch: (e) => (e.state === 'rush' ? T.bite : e.state === 'dazed' || e.state === 'walk' ? 0 : ENEMY_STATS.snapper.touch),
  draw,
};

function update(w: World, e: Enemy): void {
  switch (e.state) {
    case 'windup':
      if (e.timer > T.aimLock) e.dir = toPlayer(w, e).dir;
      if (e.timer > 0) return;
      w.sfx('snap');
      return setState(e, 'rush', T.reach / T.lungeSpeed);
    case 'rush':
      return lunge(w, e);
    case 'dazed':
      if (e.timer <= 0) setState(e, 'walk', 0);
      return;
    case 'walk':
      return drawBack(e);
    default:
      // Knocked silly with its neck out, it has to pull itself together first.
      if (stretch(e) >= 1) return setState(e, 'walk', 0);
      if (e.timer <= 0 && toPlayer(w, e).dist < T.sight) setState(e, 'windup', T.windup);
  }
}

/** Bites the wall if there is one in the way. */
function lunge(w: World, e: Enemy): void {
  const { hitX, hitY } = moveBox(e, e.dir.x * T.lungeSpeed, e.dir.y * T.lungeSpeed, w.room.enemySolid);
  if (hitX || hitY || e.timer <= 0) setState(e, 'dazed', T.tired);
}

function drawBack(e: Enemy): void {
  if (stretch(e) <= T.backSpeed) {
    Object.assign(e, e.home);
    return setState(e, 'rest', T.rest);
  }
  const back = normalize(e.home.x - e.x, e.home.y - e.y);
  e.x += back.x * T.backSpeed;
  e.y += back.y * T.backSpeed;
}

function draw(ctx: Ctx, e: Enemy, time: number): void {
  const [cx, cy] = [centerX(e), centerY(e)];
  const [rx, ry] = [e.home.x + e.w / 2, e.home.y + e.h / 2];
  const root = sprite('snapperRoot');
  drawSprite(ctx, root, rx - root.w / 2, ry + 2);
  const joint = sprite('snapperNeck');
  const joints = Math.ceil(stretch(e) / 6);
  // The neck sags in the middle.
  for (let i = 0; i < joints; i++) {
    const t = i / joints;
    drawSprite(ctx, joint, rx + (cx - rx) * t - 3, ry + (cy - ry) * t - 1 + Math.sin(t * Math.PI) * 3);
  }
  const shiver = e.state === 'windup' ? ((time >> 1) & 1) * 2 - 1 : 0;
  const img = sprite(isShut(e) ? 'snapperShut' : e.state === 'dazed' ? 'snapperTired' : 'snapperOpen');
  drawSprite(ctx, img, cx - img.w / 2 + shiver, cy - img.h / 2 - 2, { flip: e.dir.x < 0, flash: e.flash > 0 });
}
