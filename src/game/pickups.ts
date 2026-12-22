import { overlaps } from '../engine/collision';
import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { DROPS, PICKUP as T } from '../data/tuning';
import { sprite } from './assets';
import { heal } from './combat';
import { giveLoot } from './interact';
import type { Pickup, RoomDef, World } from './types';

/** Rolls a drop table and pops the result out at a point. */
export function dropLoot(w: World, table: keyof typeof DROPS, x: number, y: number): void {
  const { heart, coin } = DROPS[table];
  const roll = Math.random();
  if (roll >= heart + coin) return;
  // A heart is wasted on a healthy player, so give a coin instead.
  const wantsHeart = roll < heart && w.player.hp < w.player.maxHp;
  spawnPickup(w, wantsHeart ? 'heart' : 'coin', x, y);
}

function spawnPickup(w: World, kind: Pickup['kind'], x: number, y: number): void {
  w.pickups.push({ kind, x: x - 5, y: y - 4, w: 10, h: 9, z: 4, vz: 1.8, age: 0 });
}

/** One-off pickups placed in the map that haven't been taken yet. */
export function placedPickups(def: RoomDef, flags: ReadonlySet<string>): Pickup[] {
  return def.things
    .filter((t) => t.kind === 'key')
    .map((t) => ({ kind: 'key' as const, flag: `${def.id}:key:${t.tx},${t.ty}`, x: t.tx * 16 + 4, y: t.ty * 16 + 2, w: 8, h: 12, z: 0, vz: 0, age: 0 }))
    .filter((p) => !flags.has(p.flag));
}

export function updatePickups(w: World): void {
  w.pickups = w.pickups.filter((p) => {
    p.age++;
    p.z = Math.max(0, p.z + p.vz);
    p.vz = p.z > 0 ? p.vz - 0.18 : 0;
    if (p.age > T.settle && overlaps(p, w.player)) {
      collect(w, p);
      return false;
    }
    return !!p.flag || p.age < T.life;
  });
}

function collect(w: World, p: Pickup): void {
  if (p.flag) w.progress.flags.add(p.flag);
  if (p.kind === 'key') return giveLoot(w, { item: 'key' });
  if (p.kind === 'heart') heal(w.player, T.heartHeals);
  else w.progress.coins += T.coinValue;
  w.sfx(p.kind);
}

const COIN_SPIN = ['coin0', 'coin1', 'coin2', 'coin1'];

export function drawPickup(ctx: Ctx, p: Pickup): void {
  if (!p.flag && p.age > T.life - T.blink && (p.age >> 2) & 1) return;
  const img = sprite(p.kind === 'heart' ? 'heart2' : p.kind === 'key' ? 'key' : COIN_SPIN[(p.age >> 3) & 3]);
  drawSprite(ctx, img, p.x + (p.w - img.w) / 2, p.y + p.h - img.h - p.z);
}
