import { overlaps } from '../engine/collision';
import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { VOICE_LINE } from '../data/script';
import { DROPS, PICKUP as T } from '../data/tuning';
import { sprite } from './assets';
import { heal } from './combat';
import { giveLoot, showOff } from './interact';
import { BOSS_FLAG } from './save';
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
  w.pickups.push({ kind, x: x - 5, y: y - 4, w: 10, h: 9, z: 4, vz: T.hop, age: 0 });
}

/** One-off pickups placed in the map that haven't been taken yet. */
export function placedPickups(def: RoomDef, flags: ReadonlySet<string>): Pickup[] {
  const keys = def.things.filter((t) => t.kind === 'key').map((t) => placed('key', `${def.id}:key:${t.tx},${t.ty}`, t.tx, t.ty));
  // If the player beat the boss but left without the voice, it is still there waiting.
  const voices = def.enemies.filter((e) => e.kind === 'boss' && flags.has(BOSS_FLAG)).map((e) => placed('voice', 'voice', e.tx, e.ty));
  return [...keys, ...voices].filter((p) => !flags.has(p.flag!));
}

const placed = (kind: Pickup['kind'], flag: string, tx: number, ty: number): Pickup => ({
  kind, flag, x: tx * 16 + 4, y: ty * 16 + 2, w: 8, h: 12, z: 0, vz: 0, age: 0,
});

/** The bell's voice floats down to the middle of the room once the boss is gone. */
export function placeVoice(w: World): void {
  const [voice] = placedPickups(w.room.def, w.progress.flags);
  if (voice) w.pickups.push({ ...voice, z: 40, vz: 0 });
}

export function updatePickups(w: World): void {
  w.pickups = w.pickups.filter((p) => {
    p.age++;
    p.z = Math.max(0, p.z + p.vz);
    p.vz = p.z > 0 ? p.vz - T.gravity : 0;
    if (p.kind === 'voice') p.vz = Math.max(p.vz, -T.voiceFall);
    if (p.age > T.settle && overlaps(p, w.player)) {
      collect(w, p);
      return false;
    }
    return !!p.flag || p.age < T.life;
  });
}

function collect(w: World, p: Pickup): void {
  if (p.kind === 'voice') return showOff(w, 'voice', VOICE_LINE, () => (w.won = true));
  if (p.flag) w.progress.flags.add(p.flag);
  if (p.kind === 'key') return giveLoot(w, { item: 'key' });
  if (p.kind === 'heart') heal(w.player, T.heartHeals);
  else w.progress.coins += T.coinValue;
  w.sfx(p.kind);
}

const PICKUP_ART: Partial<Record<Pickup['kind'], string>> = { heart: 'heart2', key: 'key', voice: 'voice' };
const COIN_SPIN = ['coin0', 'coin1', 'coin2', 'coin1'];

export function drawPickup(ctx: Ctx, p: Pickup): void {
  if (!p.flag && p.age > T.life - T.blink && (p.age >> 2) & 1) return;
  const img = sprite(PICKUP_ART[p.kind] ?? COIN_SPIN[(p.age >> 3) & 3]);
  drawSprite(ctx, img, p.x + (p.w - img.w) / 2, p.y + p.h - img.h - p.z);
}
