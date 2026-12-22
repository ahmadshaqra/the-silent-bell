import { overlaps } from '../engine/collision';
import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { PALETTE as P } from '../data/palette';
import { HAZARD as T } from '../data/tuning';
import { sprite } from './assets';
import { burst } from './particles';
import { hurtPlayer } from './player';
import type { Hazard, World } from './state';

/** Something falls on a spot after a warning shadow has had time to grow. */
export function dropHazard(w: World, art: Hazard['art'], x: number, y: number, delay = 0): void {
  if (w.room.shotSolid(Math.floor(x / 16), Math.floor(y / 16))) return;
  w.hazards.push({ art, x, y, timer: T.warning + delay });
}

export function updateHazards(w: World): void {
  w.hazards = w.hazards.filter((h) => {
    if (--h.timer > 0) return true;
    const box = { x: h.x - T.size / 2, y: h.y - T.size / 2, w: T.size, h: T.size };
    burst(w, h.art === 'icicle' ? 'steam' : 'rubble', h.x, h.y);
    w.shake = Math.max(w.shake, 4);
    w.sfx('crash');
    if (overlaps(box, w.player)) hurtPlayer(w, T.damage, box);
    return false;
  });
}

export function drawHazard(ctx: Ctx, h: Hazard): void {
  if (h.timer > T.warning) return;
  const grown = 1 - h.timer / T.warning;
  const half = Math.round(2 + grown * 6);
  ctx.fillStyle = P[0];
  for (let y = -3; y <= 3; y++) {
    const span = Math.round(half * Math.sqrt(1 - (y / 4) ** 2));
    ctx.fillRect(Math.round(h.x) - span, Math.round(h.y) + y, span * 2, 1);
  }
  if (h.timer > T.fall) return;
  const img = sprite(h.art);
  drawSprite(ctx, img, h.x - img.w / 2, h.y + 4 - img.h - (h.timer / T.fall) * 140);
}
