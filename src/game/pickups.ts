import { centerX, centerY, overlaps, type Rect } from '../engine/collision';
import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { STORY } from '../data/story';
import { ARMOUR, DROPS, LODESTONE, PICKUP as T, SPOILS } from '../data/tuning';
import { wears } from './armour';
import { sprite } from './assets';
import { heal } from './combat';
import { say } from './dialogue';
import { giveLoot, showOff } from './interact';
import { ECHOES, echoesFound } from './echoes';
import { gainLoot, PIECES } from './items';
import { burst } from './particles';
import { beatenFlag, noteFlag } from './save';
import type { Pickup, World } from './state';
import { isStoryBoss, type BossKind, type EnemyKind, type Material, type RoomDef } from './types';

/** Rolls a drop table and pops the result out at a point. */
export function dropLoot(w: World, table: keyof typeof DROPS, x: number, y: number): void {
  const { heart, coin, silver } = DROPS[table];
  const roll = Math.random();
  if (roll >= heart + coin + silver) return;
  // A heart is wasted on a healthy player, so give a coin instead.
  const wantsHeart = roll < heart && w.player.hp < w.player.maxHp;
  // Further from home, there is more to be had.
  const rich = table === 'enemy' && w.room.def.rank > 1;
  spawnPickup(w, wantsHeart ? 'heart' : rich || roll >= heart + coin ? 'silver' : 'coin', x, y);
}

/** Some enemies leave something behind that somebody could use. Returns false if this one didn't. */
export function dropSpoils(w: World, kind: EnemyKind, x: number, y: number): boolean {
  const spoils = (SPOILS as Partial<Record<EnemyKind, { item: Material; chance: number }>>)[kind];
  if (!spoils || Math.random() >= spoils.chance) return false;
  spawnPickup(w, spoils.item, x, y);
  return true;
}

export function spawnPickup(w: World, kind: Pickup['kind'], x: number, y: number): void {
  w.pickups.push({ kind, x: x - 5, y: y - 4, w: 10, h: 9, z: 4, vz: T.hop, age: 0 });
}

/** One-off pickups placed in the map that haven't been taken yet. */
export function placedPickups(def: RoomDef, flags: ReadonlySet<string>): Pickup[] {
  const placed = (kind: Pickup['kind'], flag: string, tx: number, ty: number): Pickup => ({
    kind, flag, x: tx * 16 + 4, y: ty * 16 + 2, w: 8, h: 12, z: 0, vz: 0, age: 0,
  });
  const loose = def.things.flatMap(({ kind, tx, ty }) =>
    kind === 'key' || kind === 'echo' ? [placed(kind, `${def.id}:${kind}:${tx},${ty}`, tx, ty)] : [],
  );
  // If the player beat a boss but left without its note, it is still there waiting.
  const notes = def.enemies.flatMap((e) =>
    isStoryBoss(e.kind) && !def.rules.has('echo') && flags.has(beatenFlag(e.kind)) ? [placed('note', noteFlag(e.kind), e.tx, e.ty)] : [],
  );
  return [...loose, ...notes].filter((p) => !flags.has(p.flag!));
}

/** A beaten boss's piece of the bell floats down to the middle of the room. */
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
    if (p.age > T.settle && !p.flag && w.progress.owned.has('lodestone')) drawIn(p, w.player);
    if (p.age > T.settle && overlaps(p, w.player)) {
      collect(w, p);
      return false;
    }
    return !!p.flag || p.age < T.life;
  });
}

/** The lodestone tugs loose coins and hearts towards the player. */
function drawIn(p: Pickup, player: Rect): void {
  const [dx, dy] = [centerX(player) - centerX(p), centerY(player) - centerY(p)];
  const dist = Math.hypot(dx, dy);
  if (dist > LODESTONE.range || dist < 1) return;
  p.x += (dx / dist) * Math.min(dist, LODESTONE.speed);
  p.y += (dy / dist) * Math.min(dist, LODESTONE.speed);
}

function collect(w: World, p: Pickup): void {
  if (p.flag) w.progress.flags.add(p.flag);
  if (p.kind === 'note') return takeNote(w);
  if (p.kind === 'echo') return catchEcho(w);
  if (p.kind === 'key') return giveLoot(w, { item: 'key', amount: 1 });
  if (p.kind === 'silk' || p.kind === 'cinder') return gather(w, p.kind);
  if (p.kind === 'heart') heal(w.player, T.heartHeals);
  else w.progress.coins += (p.kind === 'silver' ? T.silverValue : T.coinValue) * (wears(w.progress, 'magpie') ? ARMOUR.magpie : 1);
  w.sfx(p.kind === 'heart' ? 'heart' : 'coin');
}

/** The first of each kind gets an introduction. After that they just add up. */
function gather(w: World, item: Material): void {
  const flag = `found:${item}`;
  if (!w.progress.flags.has(flag)) {
    w.progress.flags.add(flag);
    return giveLoot(w, { item, amount: 1 });
  }
  gainLoot(w, { item, amount: 1 });
  w.sfx('echo');
}

function catchEcho(w: World): void {
  w.sfx('echo');
  burst(w, 'spark', centerX(w.player), centerY(w.player));
  say(w, `You caught an echo of the bell! That makes ${echoesFound(w.progress)} of ${ECHOES}.`);
}

const bossOf = (def: RoomDef): BossKind | undefined => def.enemies.map((e) => e.kind).find(isStoryBoss);

/** A piece of the bell makes the player hardier, and is the cue to head home. */
function takeNote(w: World): void {
  const boss = bossOf(w.room.def);
  if (!boss) return;
  gainLoot(w, { item: 'vessel', amount: 1 });
  showOff(w, PIECES[boss], STORY[boss].note, () => (w.homeward = boss));
}

const SPIN = [0, 1, 2, 1];
/** Pickups that hang in the air, turning. */
const FLOATS: readonly Pickup['kind'][] = ['echo'];

export function drawPickup(ctx: Ctx, w: World, p: Pickup): void {
  if (!p.flag && p.age > T.life - T.blink && (p.age >> 2) & 1) return;
  const spin = SPIN[(p.age >> 3) & 3];
  const boss = p.kind === 'note' && bossOf(w.room.def);
  const img = sprite(boss ? PIECES[boss] : p.kind === 'heart' ? 'heart2' : p.kind === 'coin' || p.kind === 'silver' ? p.kind + spin : p.kind);
  const lift = FLOATS.includes(p.kind) ? 3 + Math.round(Math.sin(p.age / 14) * 2) : p.z;
  drawSprite(ctx, img, p.x + (p.w - img.w) / 2, p.y + p.h - img.h - lift);
}
