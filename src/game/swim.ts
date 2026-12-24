import { centerX, centerY } from '../engine/collision';
import type { Ctx } from '../engine/renderer';
import type { Sprite } from '../engine/sprites';
import { SWIM as T } from '../data/tuning';
import { silhouette } from './assets';
import { terrainAt } from './maps';
import { burst } from './particles';
import type { Player, World } from './state';

/** How much of Fenn shows above the water. */
const SHOWING = 11;

/** Works out whether the player is in the water, and makes the right noises about it. */
export function checkWater(w: World, p: Player): void {
  const under = terrainAt(w.room.def, Math.floor(centerX(p) / 16), Math.floor(centerY(p) / 16));
  // Anybody busy with something else finishes it first. Without the fins, nobody gets this far.
  const wet = under?.art === 'water' && (p.state === 'walk' || p.state === 'hurt');
  if (wet !== p.swimming) {
    burst(w, 'steam', centerX(p), centerY(p));
    w.sfx('splash');
  } else if (wet && p.walkFrame % T.stroke === T.stroke - 1) w.sfx('stroke');
  p.swimming = wet;
}

/** Head and shoulders, with the water closing round them. */
export function drawSwimmer(ctx: Ctx, p: Player, img: Sprite, ripple: string): void {
  const [x, y] = [Math.round(centerX(p) - img.w / 2), Math.round(p.y + p.h - SHOWING)];
  const bob = (p.walkFrame >> 4) & 1;
  ctx.drawImage(p.facing === 'left' ? img.flipped : img.normal, 0, img.h - 16, img.w, SHOWING - bob, x, y + bob, img.w, SHOWING - bob);
  ctx.drawImage(silhouette(p.walkFrame >> 3 & 1 ? 'ripple1' : 'ripple0', ripple), x + img.w / 2 - 6, y + SHOWING - 2);
}
