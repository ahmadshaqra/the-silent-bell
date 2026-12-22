import { centerX, centerY, overlaps, touchesSolid, type Rect } from '../engine/collision';
import { normalize } from '../engine/math';
import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { BOOMERANG as T } from '../data/tuning';
import { sprite } from './assets';
import { affectThing } from './effects';
import { hitEnemy } from './enemies';
import { burst } from './particles';
import type { Boomerang, World } from './state';
import { DIRS } from './types';

const SIZE = 10;

/** Throws in the held direction, or straight ahead. Returns false if it is already in the air. */
export function throwBoomerang(w: World): boolean {
  if (w.boomerang) return false;
  const p = w.player;
  const held = normalize(w.input.axis('left', 'right'), w.input.axis('up', 'down'));
  const dir = held.x === 0 && held.y === 0 ? DIRS[p.facing] : held;
  w.boomerang = {
    x: centerX(p) - SIZE / 2,
    y: centerY(p) - SIZE / 2,
    w: SIZE,
    h: SIZE,
    state: 'out',
    dir,
    speed: T.speed,
    travelled: 0,
    age: 0,
    carrying: [],
  };
  w.sfx('throw');
  return true;
}

export function updateBoomerang(w: World): void {
  const b = w.boomerang;
  if (!b) return;
  if (b.age++ % 8 === 0) w.sfx('whirl');

  if (b.state === 'out') flyOut(w, b);
  else if (flyBack(w, b)) return;

  for (const e of w.enemies) {
    if (e.stun > 0 || !overlaps(b, e)) continue;
    if (hitEnemy(w, e, { weapon: 'boomerang', damage: 0, from: b })) turnBack(b);
  }
  for (const t of w.room.things) {
    if (overlaps(b, t) && affectThing(w, t, 'boomerang')) turnBack(b);
  }
  for (const p of w.pickups) {
    if (b.carrying.includes(p) || !overlaps(b, p)) continue;
    b.carrying.push(p);
    turnBack(b);
  }
  carry(b, b);
}

function carry(b: Boomerang, to: Rect): void {
  for (const p of b.carrying) {
    p.x = centerX(to) - p.w / 2;
    p.y = centerY(to) - p.h / 2;
  }
}

function flyOut(w: World, b: Boomerang): void {
  // Ease off toward full stretch, so it hangs for a moment before turning.
  const speed = b.speed * Math.max(T.hang, 1 - (b.travelled / T.range) ** 3);
  b.x += b.dir.x * speed;
  b.y += b.dir.y * speed;
  b.travelled += speed;
  if (touchesSolid({ x: b.x + 3, y: b.y + 3, w: SIZE - 6, h: SIZE - 6 }, w.room.shotSolid)) {
    burst(w, 'spark', centerX(b), centerY(b));
    w.sfx('clink');
    turnBack(b);
  } else if (b.travelled >= T.range) turnBack(b);
}

/** Homes in on the player, ignoring walls so it can never be lost. Returns true once caught. */
function flyBack(w: World, b: Boomerang): boolean {
  const p = w.player;
  const dir = normalize(centerX(p) - centerX(b), centerY(p) - centerY(b));
  b.speed = Math.min(T.returnSpeed, b.speed + T.returnAccel);
  b.x += dir.x * b.speed;
  b.y += dir.y * b.speed;
  if (!overlaps(b, p)) return false;
  // Hand cargo over directly, or it would land just short of the player.
  carry(b, p);
  w.boomerang = null;
  w.sfx('catch');
  return true;
}

function turnBack(b: Boomerang): void {
  if (b.state === 'back') return;
  b.state = 'back';
  b.speed = T.returnFrom;
}

export function drawBoomerang(ctx: Ctx, b: Boomerang): void {
  const turn = (b.age >> 1) & 3;
  drawSprite(ctx, sprite(turn ? `boomerang${turn}` : 'boomerang'), b.x, b.y);
}
