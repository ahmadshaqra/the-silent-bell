import { centerX, centerY, overlaps, tileRect } from '../engine/collision';
import type { Vec } from '../engine/math';
import type { SoundName } from '../data/sounds';
import { BLOCK, FEEL, PLAYER } from '../data/tuning';
import { tryUnlock } from './interact';
import { blockAllowed, terrainAt } from './maps';
import { burst, type BurstName } from './particles';
import type { World } from './state';
import type { Thing } from './things';

/**
 * Called while the player walks straight into something. Doors unlock at a touch; blocks need a
 * moment's lean. Returns true while there is a block to push.
 */
export function pushThing(w: World, dir: Vec): boolean {
  const p = w.player;
  const reach = p.w / 2 + 3;
  const t = w.room.thingAt(Math.floor((centerX(p) + dir.x * reach) / 16), Math.floor((centerY(p) + dir.y * reach) / 16));
  if ((t?.kind === 'lock' || t?.kind === 'seal') && !t.on) tryUnlock(w, t);
  if (t?.kind !== 'block' || t.leaving || solved(w) || !canSlide(w, t, dir)) return false;
  if (p.pushing >= PLAYER.pushDelay) {
    w.room.startSlide(t, dir);
    w.sfx('push');
    return false;
  }
  return true;
}

function canSlide(w: World, block: Thing, dir: Vec): boolean {
  const tx = block.tx + dir.x;
  const ty = block.ty + dir.y;
  const there = w.room.thingAt(tx, ty);
  if (!blockAllowed(tx, ty) || w.room.enemySolid(tx, ty) || (there && there.kind !== 'plate')) return false;
  return ![w.player, ...w.enemies].some((e) => overlaps(e, tileRect(tx, ty)));
}

/** Rings a chime, lights a torch or drives in a peg. They stay that way while the player is in the room. */
export function activate(w: World, t: Thing, particles: BurstName, sound: SoundName): void {
  t.on = true;
  burst(w, particles, centerX(t), centerY(t));
  w.sfx(sound);
}

const solved = (w: World) => w.progress.flags.has(w.room.solvedFlag);

/**
 * Slides blocks, presses plates and opens the room's gates once every condition is met: all plates
 * held down, all chimes ringing, all torches lit, all pegs driven in and, if the room says so, every enemy beaten.
 */
export function updatePuzzles(w: World): void {
  const { things, def } = w.room;
  for (const t of things) if (t.kind === 'block' && t.leaving) slideBlock(w, t);
  if (solved(w)) return;

  let standing = false;
  let met = true;
  let conditions = 0;
  for (const t of things) {
    if (t.kind === 'plate') {
      const block = things.some((b) => b.kind === 'block' && !b.leaving && b.tx === t.tx && b.ty === t.ty);
      const stoodOn = !block && overlaps(w.player, { x: t.x + 4, y: t.y + 4, w: 8, h: 8 });
      if (t.on !== (block || stoodOn)) {
        t.on = !t.on;
        w.sfx('plate');
      }
      standing ||= stoodOn;
    } else if (t.kind !== 'chime' && t.kind !== 'torch' && t.kind !== 'peg') continue;
    conditions++;
    met &&= t.on;
  }
  if (def.rules.has('clear')) {
    conditions++;
    met &&= w.enemies.length === 0;
  }
  if (conditions === 0) return;
  setPower(w, met);
  // The player's own weight only holds a gate while they stand there. Anything else is for good.
  if (met && !standing) w.progress.flags.add(w.room.solvedFlag);
}

function slideBlock(w: World, t: Thing): void {
  const dir = { x: Math.sign(t.tx * 16 - t.x), y: Math.sign(t.ty * 16 - t.y) };
  const slick = terrainAt(w.room.def, t.tx, t.ty)?.slick;
  const speed = slick ? BLOCK.iceSpeed : BLOCK.slideSpeed;
  t.x += dir.x * speed;
  t.y += dir.y * speed;
  if (t.x !== t.tx * 16 || t.y !== t.ty * 16) return;
  w.room.endSlide(t);
  if (slick && canSlide(w, t, dir)) w.room.startSlide(t, dir);
}

function setPower(w: World, on: boolean): void {
  if (w.room.powered === on) return;
  w.room.powered = on;
  const gates = w.room.things.filter((t) => t.kind === 'gate');
  for (const t of gates) {
    t.on = on;
    burst(w, 'puff', centerX(t), centerY(t));
  }
  if (gates.length === 0) return;
  w.shake = Math.max(w.shake, FEEL.shakeLight);
  w.sfx('gate');
}
