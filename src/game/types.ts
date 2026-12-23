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

/** The number keys pick an item straight from the row on the pause screen. */
export const SLOT_KEYS = ['slot1', 'slot2', 'slot3', 'slot4', 'slot5', 'slot6', 'slot7'] as const;
export type Action = Dir | 'sword' | 'item' | 'swap' | 'dash' | 'interact' | 'pause' | 'mute' | (typeof SLOT_KEYS)[number];

export type ThemeName =
  | 'field' | 'village' | 'wood' | 'marsh' | 'snow'
  | 'orchard' | 'ash' | 'dunes'
  | 'oak' | 'star' | 'wreck'
  | 'crypt' | 'cave' | 'cistern' | 'rimehold' | 'foundry' | 'loom' | 'steeple' | 'stair' | 'house';

/** Bosses in the order they are met. Each guards one piece of the bell; the last one guards the ending. */
export const BOSSES = ['hush', 'gulp', 'rime', 'slag', 'skein', 'maro'] as const;
export type BossKind = (typeof BOSSES)[number];
/** What waits at the end of the dungeons that nobody has to visit. */
export const GUARDIANS = ['briar', 'glimmer', 'hoard'] as const;
export type GuardianKind = (typeof GUARDIANS)[number];
export type EnemyKind =
  | 'wanderer' | 'charger' | 'shooter' | 'lurker' | 'flitter' | 'husk'
  | 'ember' | 'clod' | 'digger' | 'skitter' | 'fist'
  | 'snapper' | 'geode' | 'filcher' | 'image' | BossKind | GuardianKind;

export const isStoryBoss = (kind: EnemyKind): kind is BossKind => (BOSSES as readonly string[]).includes(kind);
/** Anything that shuts the doors behind the player and only has to be beaten once. */
export const isBoss = (kind: EnemyKind): kind is BossKind | GuardianKind => isStoryBoss(kind) || (GUARDIANS as readonly string[]).includes(kind);

export type Weapon = 'sword' | 'boomerang' | 'hook' | 'flame' | 'blast' | 'maul' | 'dart' | 'armour' | 'frost';

export type ThingKind =
  | 'sign' | 'grave' | 'npc' | 'chest' | 'portal' | 'ware' | 'cannon' | 'ringstone' // numbered in the map, with parameters
  | 'grass' | 'pot' | 'bramble' | 'creeper' | 'ice' | 'crack' | 'boulder' // breakable, each by its own weapons
  | 'block' | 'plate' | 'chime' | 'torch' | 'peg' | 'gate' // puzzles
  | 'vent' | 'lock' | 'seal' | 'shutter' | 'post' | 'key' | 'echo';

/** Tools are kept for good; supplies are used up. Either can go on the item button. */
export type Tool = 'boomerang' | 'grapple' | 'lantern' | 'maul';
export type Supply = 'caps' | 'darts' | 'tonic';
export type UsableItem = Tool | Supply;
/** Each one makes the sword stronger. */
export type Blade = 'edge' | 'temper' | 'song' | 'dawn';
/** Things that always work once you have them. */
export type Perk = 'handbell' | 'boots' | 'windboots' | 'cape' | 'buckler' | 'mirror' | 'lodestone' | 'satchel' | 'spin' | 'lunge';
/** Each suit covers Fenn from head to foot, and only one can be worn at a time. From lightest to heaviest. */
export const ARMOURS = ['coat', 'magpie', 'thorns', 'nightsilk', 'clinker', 'rimeguard', 'tide', 'warden'] as const;
export type Armour = (typeof ARMOURS)[number];
/** What enemies leave behind that somebody could make armour from. */
export type Material = 'silk' | 'cinder';
/** Things that matter to somebody, and get handed over. */
export type Keepsake = 'whistle' | 'feather' | 'herring' | 'coal' | 'honey' | 'moonsilver' | 'iron' | 'snowbell' | Crest;
/** One from each guardian. */
export const CRESTS = ['oakcrest', 'starcrest', 'tidecrest'] as const;
export type Crest = (typeof CRESTS)[number];
export type Belonging = Tool | Blade | Perk | Armour | Keepsake;

export type LootKind = 'key' | 'coins' | 'vessel' | Supply | Material | Belonging;

export interface Loot {
  item: LootKind;
  amount: number;
}

/** An object as written in a map file. */
export interface ThingDef {
  kind: ThingKind;
  tx: number;
  ty: number;
  /** Sign text, NPC name, portal destination, the way a cannon points or the boss that keeps a ringstone asleep. */
  text?: string;
  loot?: Loot;
  price?: number;
  /** Used up along with the price, for things made to order. */
  cost?: Loot & { item: Material };
  /** Only there once this is owned or has happened. "!" in front turns it round. */
  when?: string;
}

/** Special conditions: a dark room, gates that open once every enemy is beaten, or a memory of a boss to fight again. */
export const RULES = ['dark', 'clear', 'echo'] as const;
export type Rule = (typeof RULES)[number];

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
