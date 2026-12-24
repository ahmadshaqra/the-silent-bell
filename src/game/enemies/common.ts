import { centerX, centerY, moveBox, type Rect } from '../../engine/collision';
import { clamp, normalize, randomBetween, type Vec } from '../../engine/math';
import type { Ctx } from '../../engine/renderer';
import { ECHO_HEALTH, ENEMY_STATS, RANK, STUN } from '../../data/tuning';
import { burst } from '../particles';
import type { Enemy, EnemyState, World } from '../state';
import { isBoss, ROOM_H, ROOM_W, type Dir, type EnemyKind, type RoomDef, type Weapon } from '../types';

export interface Hit {
  weapon: Weapon;
  damage: number;
  /** Where the blow came from. */
  from: Rect;
}

/** Weapons that hold an enemy still rather than hurting it. */
export const stuns = (weapon: Weapon): weapon is keyof typeof STUN => weapon in STUN;

/** How one kind of enemy behaves. Everything but `update` has a sensible default in index.ts. */
export interface EnemyType {
  update(w: World, e: Enemy): void;
  /** Not held in by walls or water: skips collision and the stuck-in-a-wall safety net. */
  free?: boolean;
  /** Damage dealt by touching it right now. */
  touch?(e: Enemy): number;
  /** Its touch is fire, which some armour ignores. */
  burns?: boolean;
  /**
   * First say in any hit. True means it dealt with the blow itself, false that the blow passed
   * through, and undefined that the usual rules apply.
   */
  react?(w: World, e: Enemy, hit: Hit): boolean | undefined;
  /** What it leaves behind when it is beaten, in place of the usual. */
  drop?(w: World, e: Enemy): void;
  /** Sprite to show. `step` flips between 0 and 1. */
  art?(e: Enemy, step: number): string;
  /** Height above its shadow. */
  lift?(e: Enemy, time: number): number;
  /** Whether it casts a shadow. Everything does unless it says otherwise. */
  shadow?(e: Enemy): boolean;
  /** Takes over drawing entirely. */
  draw?(ctx: Ctx, e: Enemy, time: number, w: World): void;
}

/** Parts of a boss, which break the same way wherever they are met. */
const isPart = (kind: EnemyKind) => kind === 'fist' || kind === 'image';

/** A new enemy in the middle of a tile, as strong as anything else that lives in the same room. */
export function createEnemy(kind: EnemyKind, tx: number, ty: number, { rank, rules }: Pick<RoomDef, 'rank' | 'rules'>): Enemy {
  const { w, h, hp } = ENEMY_STATS[kind];
  return {
    kind,
    x: tx * 16 + 8 - w / 2,
    y: ty * 16 + 8 - h / 2,
    w,
    h,
    hp: isBoss(kind) || isPart(kind) ? hp : Math.ceil(hp * RANK.health[rank]),
    state: 'rest',
    timer: 20 + Math.random() * 60,
    dir: { x: 1, y: 0 },
    facing: 'down',
    flash: 0,
    stun: 0,
    home: { x: tx * 16 + 8 - w / 2, y: ty * 16 + 8 - h / 2 },
    knock: { x: 0, y: 0 },
    knockTime: 0,
    phase: 0,
    combo: 0,
    streak: 0,
    z: 0,
    shell: 0,
    angle: 0,
    rank,
    tough: rules.has('echo') ? Math.max(1, ECHO_HEALTH / hp) : 1,
  };
}

/** Switches state for a fixed time, or a random time within a range. */
export function setState(e: Enemy, state: EnemyState, frames: number | readonly [number, number]): void {
  e.state = state;
  e.timer = Math.round(typeof frames === 'number' ? frames : randomBetween(frames));
}

/** Moves with collision and turns to face the way it is heading. Returns true if blocked. */
export function moveEnemy(w: World, e: Enemy, dir: Vec, speed: number): boolean {
  if (dir.x !== 0 || dir.y !== 0) e.facing = dirOf(dir);
  const { hitX, hitY } = moveBox(e, dir.x * speed, dir.y * speed, w.room.enemySolid);
  return hitX || hitY;
}

/** Moves over walls and water, but not out of the room. Returns true if it reached the border. */
export function driftEnemy(e: Enemy, dir: Vec, speed: number): boolean {
  if (dir.x !== 0 || dir.y !== 0) e.facing = dirOf(dir);
  const [x, y] = [e.x + dir.x * speed, e.y + dir.y * speed];
  e.x = clamp(x, 16, ROOM_W - 16 - e.w);
  e.y = clamp(y, 16, ROOM_H - 16 - e.h);
  return e.x !== x || e.y !== y;
}

/** Sparks and a clang, for a blow that does nothing. */
export function blockBlow(w: World, e: Enemy): void {
  burst(w, 'spark', (centerX(e) + centerX(w.player)) / 2, (centerY(e) + centerY(w.player)) / 2);
  w.sfx('clink');
}

export function dirOf({ x, y }: Vec): Dir {
  if (Math.abs(x) > Math.abs(y)) return x < 0 ? 'left' : 'right';
  return y < 0 ? 'up' : 'down';
}

/** Unit vector and distance from an enemy to the player. */
export function toPlayer(w: World, e: Enemy): { dir: Vec; dist: number } {
  const dx = centerX(w.player) - centerX(e);
  const dy = centerY(w.player) - centerY(e);
  return { dir: normalize(dx, dy), dist: Math.hypot(dx, dy) };
}
