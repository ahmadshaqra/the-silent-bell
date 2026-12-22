import type { Rect } from '../engine/collision';
import type { Input } from '../engine/input';
import type { Vec } from '../engine/math';
import type { SoundName } from '../data/sounds';
import type { Vitals } from './combat';
import type { Dialogue } from './dialogue';
import type { Room } from './room';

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

export type Action = 'up' | 'down' | 'left' | 'right' | 'sword' | 'item' | 'interact' | 'pause' | 'mute';

export type EnemyKind = 'wanderer' | 'charger' | 'shooter';

export type ThingKind =
  | 'sign' | 'npc' | 'chest' | 'portal' // numbered in the map, with parameters
  | 'grass' | 'pot' | 'block' | 'plate' | 'chime' | 'lock' | 'gate' | 'shutter' | 'key';

export type Loot = { item: 'key' } | { item: 'boomerang' } | { item: 'coins'; amount: number };

/** An object as written in a map file. */
export interface ThingDef {
  kind: ThingKind;
  tx: number;
  ty: number;
  /** Sign text, NPC name or portal destination. */
  text?: string;
  loot?: Loot;
}

/** A room as written in a map file. Never changes at run time. */
export interface RoomDef {
  id: string;
  area: string;
  gx: number;
  gy: number;
  theme: 'field' | 'crypt';
  title: string;
  terrain: readonly string[];
  things: readonly ThingDef[];
  enemies: readonly { kind: EnemyKind; tx: number; ty: number }[];
  /** Rooms with a spawn point are checkpoints. */
  spawn?: Vec;
}

export type PlayerState = 'walk' | 'swing' | 'throw' | 'hurt' | 'hold' | 'dead';

export interface Player extends Rect, Vitals {
  state: PlayerState;
  /** Frames spent in the current state. */
  timer: number;
  facing: Dir;
  walkFrame: number;
  knock: Vec;
  /** Frames spent leaning on a block. */
  pushing: number;
  /** Whatever the current swing has already hit, so one swing hits each target once. */
  struck: Set<object>;
  /** Sprite held overhead in the 'hold' state. */
  holding: string;
}

export type EnemyState = 'rest' | 'walk' | 'windup' | 'rush' | 'dazed';

export interface Enemy extends Rect {
  kind: EnemyKind;
  hp: number;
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
}

export interface Shot extends Rect {
  vx: number;
  vy: number;
  damage: number;
}

export interface Pickup extends Rect {
  kind: 'heart' | 'coin' | 'key';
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
  keys: number;
  coins: number;
  hasBoomerang: boolean;
  /** Ids of everything permanently opened, unlocked or solved. */
  flags: Set<string>;
}

/** Everything in play. Game systems are functions that take the world and change it. */
export interface World {
  input: Input<Action>;
  sfx: (name: SoundName) => void;
  progress: Progress;
  room: Room;
  player: Player;
  enemies: Enemy[];
  shots: Shot[];
  pickups: Pickup[];
  boomerang: Boomerang | null;
  particles: Particle[];
  /** The world stands still while this is open. */
  dialogue: Dialogue | null;
  /** Frames since the player entered this room. */
  time: number;
  /** Frames of hit-pause left. */
  freeze: number;
  /** Frames of screen shake left. */
  shake: number;
}
