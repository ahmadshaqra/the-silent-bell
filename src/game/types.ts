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
export const SLOT_KEYS = ['slot1', 'slot2', 'slot3', 'slot4', 'slot5', 'slot6', 'slot7', 'slot8', 'slot9', 'slot10'] as const;
/** Everything that has a key of the player's choosing. */
export const BOUND_ACTIONS = ['up', 'down', 'left', 'right', 'sword', 'item', 'swap', 'dash', 'interact', 'mute'] as const;
export type BoundAction = (typeof BOUND_ACTIONS)[number];
export type Action = BoundAction | `menu:${Dir}` | 'pause' | (typeof SLOT_KEYS)[number];

export type ThemeName =
  | 'field' | 'village' | 'wood' | 'marsh' | 'snow'
  | 'orchard' | 'ash' | 'dunes'
  | 'moor' | 'cliffs' | 'shore' | 'isle' | 'sunset' | 'scald' | 'waste'
  | 'oak' | 'star' | 'wreck' | 'tidal' | 'barrow' | 'kiln'
  | 'lamp' | 'dusk' | 'ember' | 'dawn' | 'winter'
  | 'crypt' | 'cave' | 'cistern' | 'rimehold' | 'foundry' | 'loom' | 'steeple' | 'stair' | 'house';

/**
 * Bosses in the order the story expects them. The first five have the body of the bell, the next five have what
 * it was for, and the last one guards the ending.
 */
export const BOSSES = ['hush', 'gulp', 'rime', 'slag', 'skein', 'squall', 'snuffer', 'glare', 'vane', 'still', 'maro'] as const;
export type BossKind = (typeof BOSSES)[number];
/** What waits at the end of the dungeons that nobody has to visit. */
export const GUARDIANS = ['briar', 'glimmer', 'hoard', 'pincer', 'king', 'clay'] as const;
export type GuardianKind = (typeof GUARDIANS)[number];
export type EnemyKind =
  | 'wanderer' | 'charger' | 'shooter' | 'lurker' | 'flitter' | 'husk'
  | 'ember' | 'clod' | 'digger' | 'skitter' | 'fist'
  | 'snapper' | 'geode' | 'filcher' | 'image'
  | 'nipper' | 'wisp' | 'scorcher' | 'gazer' | 'revenant' | 'frostling' | BossKind | GuardianKind;

export const isStoryBoss = (kind: EnemyKind): kind is BossKind => (BOSSES as readonly string[]).includes(kind);
/** Anything that shuts the doors behind the player and only has to be beaten once. */
export const isBoss = (kind: EnemyKind): kind is BossKind | GuardianKind => isStoryBoss(kind) || (GUARDIANS as readonly string[]).includes(kind);

export type Weapon = 'sword' | 'boomerang' | 'hook' | 'flame' | 'blast' | 'maul' | 'quake' | 'dart' | 'armour' | 'frost';

export type ThingKind =
  | 'sign' | 'grave' | 'npc' | 'chest' | 'portal' | 'ware' | 'cannon' | 'ringstone' | 'boat' // numbered in the map, with parameters
  | 'grass' | 'pot' | 'bramble' | 'creeper' | 'ice' | 'crack' | 'boulder' // breakable, each by its own weapons
  | 'block' | 'plate' | 'chime' | 'torch' | 'peg' | 'gate' // puzzles
  | 'vent' | 'lock' | 'seal' | 'shutter' | 'post' | 'key' | 'echo';

/** Tools are kept for good; supplies are used up. Either can go on the item button. */
export type Tool = 'boomerang' | 'grapple' | 'lantern' | 'maul';
export type Food = 'broth' | 'sherbet' | 'pie';
export type Supply = 'caps' | 'darts' | 'tonic' | Food;
export type UsableItem = Tool | Supply;
/** Each one makes the sword stronger. */
export type Blade = 'edge' | 'temper' | 'song' | 'gale' | 'noon' | 'winter' | 'dawn';
/** Things that always work once you have them. */
export type Perk = 'handbell' | 'boots' | 'windboots' | 'glassboots' | 'cape' | 'buckler' | 'mirror' | 'lodestone' | 'satchel' | 'spin' | 'lunge'
  | 'fins' | 'windcloak' | 'quake' | 'lens' | 'twinstep' | 'hamper' | 'phial';
/** Each suit covers Fenn from head to foot, and only one can be worn at a time. From lightest to heaviest. */
export const ARMOURS = ['coat', 'magpie', 'thorns', 'nightsilk', 'clinker', 'rimeguard', 'tide', 'warden'] as const;
export type Armour = (typeof ARMOURS)[number];
/** What enemies leave behind that somebody could make armour from. */
export type Material = 'silk' | 'cinder';
/** Things that matter to somebody, and get handed over. */
export type Keepsake = 'whistle' | 'feather' | 'herring' | 'coal' | 'honey' | 'moonsilver' | 'iron' | 'snowbell' | 'stormglass' | 'sunsteel' | Relish | Crest;
/** What the cook in Cocklehythe can't get hold of. */
export const RELISHES = ['salt', 'saffron', 'pepper'] as const;
export type Relish = (typeof RELISHES)[number];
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
  /** Sign text, NPC name, portal destination, the way a cannon points, the boss that keeps a ringstone asleep or where a boat goes. */
  text?: string;
  loot?: Loot;
  price?: number;
  /** Used up along with the price, for things made to order. */
  cost?: Loot & { item: Material };
  /** Only there once this is owned or has happened. "!" in front turns it round. */
  when?: string;
}

/**
 * Special conditions: a dark room, gates that open once every enemy is beaten, a memory of a boss to fight again,
 * or weather that nobody can stand for long without the right suit or a meal inside them.
 */
export const RULES = ['dark', 'clear', 'echo', 'heat', 'cold'] as const;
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
  /** How far into the story this is, from 0. Everything that lives here is tougher the higher it goes. */
  rank: number;
  terrain: readonly string[];
  things: readonly ThingDef[];
  enemies: readonly { kind: EnemyKind; tx: number; ty: number }[];
  /** Rooms with a spawn point are checkpoints. */
  spawn?: Vec;
}
