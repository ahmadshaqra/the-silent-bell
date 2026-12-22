import { overlaps } from '../engine/collision';
import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { NOTE_LINES } from '../data/script';
import { DROPS, PICKUP as T } from '../data/tuning';
import { sprite } from './assets';
import { heal } from './combat';
import { giveLoot, showOff } from './interact';
import { gainLoot } from './items';
import { beatenFlag, noteFlag } from './save';
import type { Pickup, World } from './state';
import { isBoss, type RoomDef } from './types';

/** Rolls a drop table and pops the result out at a point. */
export function dropLoot(w: World, table: keyof typeof DROPS, x: number, y: number): void {
  const { heart, coin, silver } = DROPS[table];
  const roll = Math.random();
  if (roll >= heart + coin + silver) return;
  // A heart is wasted on a healthy player, so give a coin instead.
  const wantsHeart = roll < heart && w.player.hp < w.player.maxHp;
  spawnPickup(w, wantsHeart ? 'heart' : roll >= heart + coin ? 'silver' : 'coin', x, y);
}

function spawnPickup(w: World, kind: Pickup['kind'], x: number, y: number): void {
  w.pickups.push({ kind, x: x - 5, y: y - 4, w: 10, h: 9, z: 4, vz: T.hop, age: 0 });
}

/** One-off pickups placed in the map that haven't been taken yet. */
export function placedPickups(def: RoomDef, flags: ReadonlySet<string>): Pickup[] {
  const placed = (kind: Pickup['kind'], flag: string, tx: number, ty: number): Pickup => ({
    kind, flag, x: tx * 16 + 4, y: ty * 16 + 2, w: 8, h: 12, z: 0, vz: 0, age: 0,
  });
  const keys = def.things.filter((t) => t.kind === 'key').map((t) => placed('key', `${def.id}:key:${t.tx},${t.ty}`, t.tx, t.ty));
  // If the player beat a boss but left without its note, it is still there waiting.
  const notes = def.enemies.flatMap((e) =>
    isBoss(e.kind) && flags.has(beatenFlag(e.kind)) ? [placed('note', noteFlag(e.kind), e.tx, e.ty)] : [],
  );
  return [...keys, ...notes].filter((p) => !flags.has(p.flag!));
}

/** A beaten boss's note floats down to the middle of the room. */
export function dropNote(w: World): void {
  const note = placedPickups(w.room.def, w.progress.flags).find((p) => p.kind === 'note');
  if (note) w.pickups.push({ ...note, z: 40 });
}

export function updatePickups(w: World): void {
  w.pickups = w.pickups.filter((p) => {
    p.age++;
    p.z = Math.max(0, p.z + p.vz);
    p.vz = p.z > 0 ? p.vz - T.gravity : 0;
    if (p.kind === 'note') p.vz = Math.max(p.vz, -T.noteFall);
    if (p.age > T.settle && overlaps(p, w.player)) {
      collect(w, p);
      return false;
    }
    return !!p.flag || p.age < T.life;
  });
}

function collect(w: World, p: Pickup): void {
  if (p.flag) w.progress.flags.add(p.flag);
  if (p.kind === 'note') return takeNote(w);
  if (p.kind === 'key') return giveLoot(w, { item: 'key', amount: 1 });
  if (p.kind === 'heart') heal(w.player, T.heartHeals);
  else w.progress.coins += p.kind === 'silver' ? T.silverValue : T.coinValue;
  w.sfx(p.kind === 'heart' ? 'heart' : 'coin');
}

/** A note makes the player hardier, and is the cue to head home. */
function takeNote(w: World): void {
  const boss = w.room.def.enemies.map((e) => e.kind).find(isBoss);
  if (!boss) return;
  gainLoot(w, { item: 'vessel', amount: 1 });
  showOff(w, 'note', NOTE_LINES[boss], () => (w.homeward = boss));
}

const SPIN = [0, 1, 2, 1];

export function drawPickup(ctx: Ctx, p: Pickup): void {
  if (!p.flag && p.age > T.life - T.blink && (p.age >> 2) & 1) return;
  const spin = SPIN[(p.age >> 3) & 3];
  const img = sprite(p.kind === 'heart' ? 'heart2' : p.kind === 'coin' || p.kind === 'silver' ? p.kind + spin : p.kind);
  drawSprite(ctx, img, p.x + (p.w - img.w) / 2, p.y + p.h - img.h - p.z);
}
