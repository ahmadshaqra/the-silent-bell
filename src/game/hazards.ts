import { overlaps } from '../engine/collision';
import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { hash2 } from '../engine/math';
import { PALETTE as P } from '../data/palette';
import { HAZARD as T } from '../data/tuning';
import { sprite } from './assets';
import { burst } from './particles';
import { hurtPlayer } from './harm';
import type { Hazard, World } from './state';

const LANDS = { icicle: 'steam', stone: 'rubble', bolt: 'spark' } as const;

/** Something falls on a spot after a warning shadow has had time to grow. */
export function dropHazard(w: World, art: Hazard['art'], x: number, y: number, delay = 0): void {
  if (w.room.shotSolid(Math.floor(x / 16), Math.floor(y / 16))) return;
  w.hazards.push({ art, x, y, timer: T.warning + delay });
}

export function updateHazards(w: World): void {
  w.hazards = w.hazards.filter((h) => {
    if (--h.timer > 0) return true;
    const box = { x: h.x - T.size / 2, y: h.y - T.size / 2, w: T.size, h: T.size };
    burst(w, LANDS[h.art], h.x, h.y);
    w.shake = Math.max(w.shake, 4);
    w.sfx('crash');
    if (overlaps(box, w.player)) hurtPlayer(w, T.damage, box);
    return false;
  });
}

export function drawHazard(ctx: Ctx, h: Hazard): void {
  if (h.timer > T.warning) return;
  if (h.art === 'bolt') return drawBolt(ctx, h);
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

/** A ring that closes in on the spot, and then the whole sky at once. */
function drawBolt(ctx: Ctx, { x, y, timer }: Hazard): void {
  const r = 5 + (timer / T.warning) * 11;
  ctx.fillStyle = (timer >> 2) & 1 ? P[5] : P.o;
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2 + timer / 20;
    ctx.fillRect(Math.round(x + Math.cos(angle) * r) - 1, Math.round(y + Math.sin(angle) * r * 0.7) - 1, 2, 2);
  }
  ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2);
  if (timer > T.strike) return;
  for (const [size, colour] of [[5, P.d], [3, P.e], [1, P[5]]] as const) {
    ctx.fillStyle = colour;
    let at = 0;
    for (let up = 0; up < y; up += 2) {
      // Changes its mind every so often on the way down, but always ends where it said it would.
      if (up % 12 === 0) at = up === 0 ? 0 : (hash2(up, Math.round(x) + (timer >> 1)) - 0.5) * 18;
      ctx.fillRect(Math.round(x + at * Math.min(1, up / 24) - size / 2), Math.round(y) - up - 2, size, 2);
    }
  }
}
