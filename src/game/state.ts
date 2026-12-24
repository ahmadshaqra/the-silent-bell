import type { Rect } from '../engine/collision';
import type { Input } from '../engine/input';
import type { Vec } from '../engine/math';
import type { Ctx } from '../engine/renderer';
import type { SongName } from '../data/music';
import type { SoundName } from '../data/sounds';
import type { Vitals } from './combat';
import type { Dialogue } from './dialogue';
import type { Ringstone } from './ringstones';
import type { Room } from './room';
import type { Settings } from './settings';
import type { Thing } from './things';
import type { Action, Armour, Belonging, BossKind, Dir, EnemyKind, Food, Material, UsableItem } from './types';

export type PlayerState = 'walk' | 'swing' | 'spin' | 'lunge' | 'dash' | 'pound' | 'throw' | 'hook' | 'hurt' | 'hold' | 'dead';

export interface Player extends Rect, Vitals {
  state: PlayerState;
  /** Frames spent in the current state. */
  timer: number;
  facing: Dir;
  walkFrame: number;
  /** Current velocity. Only ice lets it carry over from one frame to the next. */
  vel: Vec;
  knock: Vec;
  /** Frames spent leaning on a block. */
  pushing: number;
  /** Whatever the current swing has already hit, so one swing hits each target once. */
  struck: Set<object>;
  /** Sprite held overhead in the 'hold' state. */
  holding: string;
  /** Direction of a dash, frames until the next one is allowed, and frames spent over a gap. */
  heading: Vec;
  rest: number;
  aloft: number;
  /** Where a dash left firm ground, to be put back if it falls short. */
  footing: Vec;
  /** Where the last few frames of a dash passed, oldest first, for the images left behind. */
  trail: Vec[];
  /** Frames the sword button has been held, building up to a spin. */
  charge: number;
  /** What the armour is keeping track of: harm soaked up so far, frames towards mending, and whether it has saved a life. */
  soaked: number;
  mending: number;
  spent: boolean;
  /** Up to the neck in water. */
  swimming: boolean;
  /** Frames spent out in weather that does harm, since it last did any. */
  exposed: number;
  /** The last thing eaten, for as long as it goes on helping. */
  meal: { food: Food; left: number } | null;
}

export type EnemyState = 'rest' | 'walk' | 'windup' | 'rush' | 'dazed' | BossOnlyState;
type BossOnlyState = 'shriek' | 'hover' | 'gaze' | 'cast' | 'vanish' | 'dying';

export interface Enemy extends Rect {
  kind: EnemyKind;
  hp: number;
  /** Where it started. */
  home: Vec;
  state: EnemyState;
  /** Frames left in the current state. */
  timer: number;
  /** Current heading, and the direction the sprite faces. */
  dir: Vec;
  facing: Dir;
  flash: number;
  stun: number;
  knock: Vec;
  knockTime: number;
  /** Bosses only: current phase from 0, attacks left in this string, and how often one has repeated. */
  phase: number;
  combo: number;
  streak: number;
  /** Height off the ground, for the ones that jump. */
  z: number;
  /** Hits left on whatever is protecting it, or what a thief has got away with. */
  shell: number;
  /** For the ones that turn: which way they are pointing, in radians. */
  angle: number;
  /** How far into the story it belongs, which sets its strength and its colours. */
  rank: number;
  /** Bosses only: every blow counts for this much less. */
  tough: number;
}

export interface Shot extends Rect {
  vx: number;
  vy: number;
  damage: number;
  art: ShotArt;
  /** The player's own shots hurt enemies and light things. */
  friendly: boolean;
  life: number;
  /** Set on the ones that go on through whatever they hit, so that each thing is only hit once. */
  struck?: Set<object>;
}

export type ShotArt = 'shot' | 'wail' | 'flame' | 'splash' | 'shard' | 'toll' | 'dart' | 'beam' | 'fire' | 'web' | 'wave' | 'ball' | 'petal' | 'gold' | 'candle' | 'mud';

/** Something about to land on a spot, marked by a growing shadow. */
export interface Hazard {
  art: 'icicle' | 'stone' | 'bolt';
  x: number;
  y: number;
  timer: number;
}

export interface Pickup extends Rect {
  kind: 'heart' | 'coin' | 'silver' | 'key' | 'note' | 'echo' | Material;
  /** Set on one-off pickups, which never expire and are remembered once taken. */
  flag?: string;
  /** Height above the ground, for the little hop when it drops. */
  z: number;
  vz: number;
  age: number;
}

export interface Boomerang extends Rect {
  state: 'out' | 'back';
  dir: Vec;
  speed: number;
  travelled: number;
  age: number;
  carrying: Pickup[];
}

/** The grapple's hook. In 'pull' it holds a post and reels the player to `landing`. */
export interface Hook extends Rect {
  state: 'out' | 'back' | 'pull';
  dir: Vec;
  travelled: number;
  landing: Vec;
  caught: Rect[];
}

/** A planted blastcap. */
export interface Cap extends Rect {
  fuse: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  life: number;
  size: number;
  colour: string;
}

/** What gets saved. */
export interface Progress {
  /** Which save file this is. Known from where it was stored, so it isn't written down. */
  slot: number;
  /** Room to restart from. */
  checkpoint: string;
  /** Small keys by area. A key only opens doors in the dungeon it came from. */
  keys: Record<string, number>;
  coins: number;
  owned: Set<Belonging>;
  caps: number;
  darts: number;
  tonic: number;
  broth: number;
  sherbet: number;
  pie: number;
  silk: number;
  cinder: number;
  /** What the item button does. */
  equipped: UsableItem | null;
  /** The suit of armour Fenn has on, over nothing but a tunic. */
  worn: Armour | null;
  maxHp: number;
  /** Ids of everything permanently opened, unlocked, solved or seen. */
  flags: Set<string>;
  /** Time played. */
  frames: number;
}

export interface Scene {
  update(): void;
  draw(ctx: Ctx): void;
}

/** What every scene can use. */
export interface Game {
  input: Input<Action>;
  settings: Settings;
  /** Puts changed settings into effect and remembers them. */
  applySettings: () => void;
  sfx: (name: SoundName) => void;
  music: (name: SongName) => void;
  go: (next: Scene) => void;
}

/** Everything in play. Game systems are functions that take the world and change it. */
export interface World extends Pick<Game, 'input' | 'sfx' | 'settings'> {
  progress: Progress;
  room: Room;
  player: Player;
  enemies: Enemy[];
  shots: Shot[];
  pickups: Pickup[];
  boomerang: Boomerang | null;
  hook: Hook | null;
  caps: Cap[];
  hazards: Hazard[];
  particles: Particle[];
  /** The world stands still while this is open. */
  dialogue: Dialogue | null;
  /** Only what stands near a light can be seen. */
  dark: boolean;
  /** Frames since the player entered this room. */
  time: number;
  /** Frames of hit-pause left. */
  freeze: number;
  /** Frames of screen shake left. */
  shake: number;
  /** Set when the player takes a boss's note: time to carry it home. */
  homeward: BossKind | null;
  /** Set when the player rings the handbell: the ringstone that answered. */
  calling: Ringstone | null;
  /** Set when the player casts off: the boat they are in. */
  sailing: Thing | null;
}
