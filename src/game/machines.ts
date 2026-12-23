import { centerX, centerY, moveBox, overlaps, type Rect } from '../engine/collision';
import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { TERRAIN } from '../data/legend';
import { BELT, CANNON, FEEL, VENT } from '../data/tuning';
import { sprite } from './assets';
import { isWalking } from './enemies';
import { terrainAt } from './maps';
import { burst } from './particles';
import { hurtPlayer } from './harm';
import { fireShot } from './shots';
import type { World } from './state';
import type { Thing } from './things';
import { DIRS, type Dir } from './types';

/** Floors that do something by themselves: belts that carry you off and vents that burn. */
export function updateMachines(w: World): void {
  const { player: p, room } = w;
  // Nobody is carried along while they are off the ground.
  if (p.state !== 'dash' && p.state !== 'hook') ride(w, p, room.solid);
  for (const e of w.enemies) if (isWalking(e)) ride(w, e, room.enemySolid);
  for (const t of room.things) {
    if (t.kind === 'creeper' && t.on) regrow(w, t);
    if (t.kind === 'cannon' && w.time > FEEL.roomGrace && fuse(t, w.time) === 0) fire(w, t);
    if (t.kind === 'vent' && stage(t, w.time) === 'blowing' && overlaps(p, { x: t.x + 3, y: t.y + 3, w: 10, h: 10 })) hurtPlayer(w, VENT.damage, t, true);
  }
}

/** A burnt creeper comes back, unless somebody is standing in the way. */
function regrow(w: World, t: Thing): void {
  if (t.timer && --t.timer > 0) return;
  if (![w.player, ...w.enemies].some((r) => overlaps(r, t))) t.on = false;
}

/** Frames until a cannon fires. Neighbours take turns. */
export const fuse = (t: Thing, time: number): number => CANNON.every - 1 - ((time + ((t.tx + t.ty) & 1) * (CANNON.every / 2)) % CANNON.every);

function fire(w: World, t: Thing): void {
  const dir = DIRS[t.def.text as Dir];
  const [x, y] = [centerX(t) + dir.x * 14, centerY(t) + dir.y * 14];
  fireShot(w, x, y, dir, { speed: CANNON.speed, damage: CANNON.damage, art: 'ball' });
  burst(w, 'dust', x, y);
  w.sfx('bonk');
}

function ride(w: World, r: Rect, solid: World['room']['solid']): void {
  const push = terrainAt(w.room.def, Math.floor((r.x + r.w / 2) / 16), Math.floor((r.y + r.h / 2) / 16))?.push;
  if (push) moveBox(r, DIRS[push].x * BELT.speed, DIRS[push].y * BELT.speed, solid);
}

/** Neighbouring vents take turns, so there is always a way past. */
function stage(t: Thing, time: number): 'quiet' | 'hissing' | 'blowing' {
  const at = (time + ((t.tx + t.ty) & 1) * (VENT.every / 2)) % VENT.every;
  return at >= VENT.every - VENT.blow ? 'blowing' : at >= VENT.every - VENT.blow - VENT.hiss ? 'hissing' : 'quiet';
}

const BELT_ART: Record<Dir, string> = { left: 'beltAcross', right: 'beltAcross', up: 'beltUp', down: 'beltDown' };

export function drawBelts(ctx: Ctx, { room, time }: World): void {
  const frame = Math.floor((time * BELT.speed) / 2) & 3;
  room.def.terrain.forEach((row, ty) => {
    for (let tx = 0; tx < row.length; tx++) {
      const { push } = TERRAIN[row[tx]];
      if (push) drawSprite(ctx, sprite(BELT_ART[push] + frame), tx * 16, ty * 16, { flip: push === 'left' });
    }
  });
}

/** Whatever is coming out of a vent, standing up so that it can hide someone behind it. */
export function jets({ room, time }: World): { y: number; draw: (ctx: Ctx) => void }[] {
  return room.things.flatMap((t) => {
    const now = t.kind === 'vent' ? stage(t, time) : 'quiet';
    if (now === 'quiet') return [];
    const img = sprite((now === 'blowing' ? 'jet' : 'hiss') + ((time >> 2) & 1));
    return [{ y: t.y + 12, draw: (ctx: Ctx) => drawSprite(ctx, img, t.x + 8 - img.w / 2, t.y + 13 - img.h) }];
  });
}
