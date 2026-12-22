import { centerX, centerY, overlaps, touchesSolid } from '../engine/collision';
import type { Vec } from '../engine/math';
import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { sprite } from './assets';
import { affectThing } from './effects';
import { hitEnemy } from './enemies';
import { burst } from './particles';
import { hurtPlayer } from './player';
import type { Shot, ShotArt, World } from './state';

const SIZE: Record<ShotArt, number> = { shot: 6, wail: 6, flame: 10, splash: 6, shard: 5, toll: 6 };

interface ShotOptions {
  speed: number;
  damage: number;
  art: ShotArt;
  /** Frames before it fizzles out. Unlimited unless given. */
  life?: number;
  friendly?: boolean;
}

export function fireShot(w: World, x: number, y: number, dir: Vec, { speed, damage, art, life = Infinity, friendly = false }: ShotOptions): void {
  const size = SIZE[art];
  w.shots.push({ x: x - size / 2, y: y - size / 2, w: size, h: size, vx: dir.x * speed, vy: dir.y * speed, damage, art, life, friendly });
}

export function updateShots(w: World): void {
  w.shots = w.shots.filter((s) => {
    s.x += s.vx;
    s.y += s.vy;
    if (--s.life <= 0) return false;
    if (s.friendly) return burnOnward(w, s);
    if (touchesSolid(s, w.room.shotSolid)) return popShot(w, s);
    if (overlaps(s, w.player) && hurtPlayer(w, s.damage, s)) return popShot(w, s);
    return true;
  });
}

/** The player's flame is used up by the first thing it burns. */
function burnOnward(w: World, s: Shot): boolean {
  for (const e of w.enemies) {
    if (overlaps(s, e) && hitEnemy(w, e, { weapon: 'flame', damage: s.damage, from: w.player })) return false;
  }
  return !w.room.things.some((t) => overlaps(s, t) && affectThing(w, t, 'flame'));
}

/** Returns false so it can end a filter callback. */
export function popShot(w: World, s: Shot): false {
  burst(w, 'spark', centerX(s), centerY(s));
  return false;
}

export function drawShot(ctx: Ctx, s: Shot, time: number): void {
  const img = sprite(s.art + ((time >> 2) & 1));
  drawSprite(ctx, img, centerX(s) - img.w / 2, centerY(s) - img.h / 2);
}
