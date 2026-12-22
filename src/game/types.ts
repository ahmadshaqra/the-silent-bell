import type { Vec } from '../engine/math';

export const COLS = 16;
export const ROWS = 13;
export const ROOM_W = COLS * 16;
export const ROOM_H = ROWS * 16;
export const HUD_H = 16;

export type Dir = 'up' | 'down' | 'left' | 'right';
export const DIRS: Readonly<Record<Dir, Vec>> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

export type Action = Dir | 'sword' | 'item' | 'swap' | 'interact' | 'pause' | 'mute';

export type ThemeName =
  | 'field' | 'village' | 'wood' | 'marsh' | 'snow'
  | 'crypt' | 'cave' | 'cistern' | 'rimehold' | 'steeple' | 'house';

/** Bosses in the order they are met. Each guards one note; the last one guards the ending. */
export const BOSSES = ['hush', 'gulp', 'rime', 'maro'] as const;
export type BossKind = (typeof BOSSES)[number];
export type EnemyKind = 'wanderer' | 'charger' | 'shooter' | 'lurker' | 'flitter' | 'husk' | BossKind;

export const isBoss = (kind: EnemyKind): kind is BossKind => (BOSSES as readonly string[]).includes(kind);

export type Weapon = 'sword' | 'boomerang' | 'hook' | 'flame' | 'blast';

export type ThingKind =
  | 'sign' | 'grave' | 'npc' | 'chest' | 'portal' | 'ware' // numbered in the map, with parameters
  | 'grass' | 'pot' | 'bramble' | 'ice' | 'crack' // breakable, each by its own weapons
  | 'block' | 'plate' | 'chime' | 'torch' | 'gate' // puzzles
  | 'lock' | 'seal' | 'shutter' | 'post' | 'key';

/** Tools are kept for good; supplies are used up. Either can go on the item button. */
export type Tool = 'boomerang' | 'grapple' | 'lantern';
export type Supply = 'caps' | 'tonic';
export type UsableItem = Tool | Supply;
/** Everything else you can own: perks that always work, and keepsakes that matter to someone. */
export type Belonging = Tool | 'boots' | 'edge' | 'whistle';

export type LootKind = 'key' | 'coins' | 'vessel' | Supply | Belonging;

export interface Loot {
  item: LootKind;
  amount: number;
}

/** An object as written in a map file. */
export interface ThingDef {
  kind: ThingKind;
  tx: number;
  ty: number;
  /** Sign text, NPC name or portal destination. */
  text?: string;
  loot?: Loot;
  price?: number;
  /** Only there once this is owned or has happened. "!" in front turns it round. */
  when?: string;
}

/** Special conditions: a dark room, or gates that open once every enemy is beaten. */
export type Rule = 'dark' | 'clear';

/** A room as written in a map file. Never changes at run time. */
export interface RoomDef {
  id: string;
  area: string;
  gx: number;
  gy: number;
  theme: ThemeName;
  title: string;
  rules: ReadonlySet<Rule>;
  terrain: readonly string[];
  things: readonly ThingDef[];
  enemies: readonly { kind: EnemyKind; tx: number; ty: number }[];
  /** Rooms with a spawn point are checkpoints. */
  spawn?: Vec;
}
