import { centerX, centerY, overlaps, touchesSolid } from '../engine/collision';
import type { Vec } from '../engine/math';
import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { sprite } from './assets';
import { burst } from './particles';
import { hurtPlayer } from './player';
import type { Shot, World } from './types';

const SIZE = 6;

export function fireShot(w: World, x: number, y: number, dir: Vec, speed: number, damage: number): void {
  w.shots.push({ x: x - SIZE / 2, y: y - SIZE / 2, w: SIZE, h: SIZE, vx: dir.x * speed, vy: dir.y * speed, damage });
}

export function updateShots(w: World): void {
  w.shots = w.shots.filter((s) => {
    s.x += s.vx;
    s.y += s.vy;
    if (touchesSolid(s, w.room.shotSolid)) return popShot(w, s);
    if (overlaps(s, w.player) && hurtPlayer(w, s.damage, s)) return popShot(w, s);
    return true;
  });
}

/** Returns false so it can end a filter callback. */
export function popShot(w: World, s: Shot): false {
  burst(w, 'spark', centerX(s), centerY(s));
  return false;
}

export function drawShot(ctx: Ctx, s: Shot, time: number): void {
  drawSprite(ctx, sprite((time >> 2) & 1 ? 'shot1' : 'shot0'), s.x - 1, s.y - 1);
}
