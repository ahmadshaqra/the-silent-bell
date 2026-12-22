import { centerX, centerY, overlaps, tileRect } from '../engine/collision';
import type { Vec } from '../engine/math';
import { BLOCK, FEEL, PLAYER } from '../data/tuning';
import { tryUnlock } from './interact';
import { blockAllowed } from './maps';
import { burst } from './particles';
import type { Thing } from './things';
import type { World } from './types';

/**
 * Called while the player walks straight into something. Doors unlock at a touch; blocks need a
 * moment's lean. Returns true while there is a block to push.
 */
export function pushThing(w: World, dir: Vec): boolean {
  const p = w.player;
  const reach = p.w / 2 + 3;
  const t = w.room.thingAt(Math.floor((centerX(p) + dir.x * reach) / 16), Math.floor((centerY(p) + dir.y * reach) / 16));
  if (t?.kind === 'lock' && !t.on) tryUnlock(w, t);
  if (t?.kind !== 'block' || !canPush(w, t, dir)) return false;
  if (p.pushing >= PLAYER.pushDelay) {
    w.room.startSlide(t, dir);
    w.sfx('push');
    return false;
  }
  return true;
}

function canPush(w: World, block: Thing, dir: Vec): boolean {
  const tx = block.tx + dir.x;
  const ty = block.ty + dir.y;
  const there = w.room.thingAt(tx, ty);
  // A block that has reached its plate stays put.
  if (block.leaving || w.progress.flags.has(w.room.solvedFlag)) return false;
  if (!blockAllowed(tx, ty) || w.room.solid(tx, ty) || (there && there.kind !== 'plate')) return false;
  return !w.enemies.some((e) => overlaps(e, tileRect(tx, ty)));
}

export function ringChime(w: World, t: Thing): void {
  if (t.on) return;
  t.on = true;
  burst(w, 'spark', centerX(t), centerY(t));
  w.sfx('chime');
  solve(w);
}

/** Slides blocks, checks plates and opens or shuts the room's gates to match. */
export function updatePuzzles(w: World): void {
  for (const t of w.room.things) {
    if (t.kind === 'block' && t.leaving) slideBlock(w, t);
  }
  const plate = w.room.things.find((t) => t.kind === 'plate');
  if (!plate || w.progress.flags.has(w.room.solvedFlag)) return;

  const block = w.room.things.find((t) => t.kind === 'block' && !t.leaving && t.tx === plate.tx && t.ty === plate.ty);
  const stoodOn = overlaps(w.player, { x: plate.x + 4, y: plate.y + 4, w: 8, h: 8 });
  if (plate.on !== (!!block || stoodOn)) {
    plate.on = !plate.on;
    w.sfx('plate');
    setPower(w, plate.on);
  }
  if (block) solve(w);
}

function slideBlock(w: World, t: Thing): void {
  t.x += Math.sign(t.tx * 16 - t.x) * BLOCK.slideSpeed;
  t.y += Math.sign(t.ty * 16 - t.y) * BLOCK.slideSpeed;
  if (t.x === t.tx * 16 && t.y === t.ty * 16) w.room.endSlide(t);
}

function solve(w: World): void {
  w.progress.flags.add(w.room.solvedFlag);
  setPower(w, true);
}

function setPower(w: World, on: boolean): void {
  if (w.room.powered === on) return;
  w.room.powered = on;
  for (const t of w.room.things) {
    if (t.kind !== 'gate') continue;
    t.on = on;
    burst(w, 'puff', centerX(t), centerY(t));
  }
  w.shake = Math.max(w.shake, FEEL.shakeLight);
  w.sfx('gate');
}
