import type { Rect } from '../engine/collision';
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

export type Action = 'up' | 'down' | 'left' | 'right' | 'sword' | 'item' | 'interact' | 'pause' | 'mute';

export type EnemyKind = 'wanderer' | 'charger' | 'shooter' | 'boss';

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

export type PlayerState = 'walk';

export interface Player extends Rect {
  state: PlayerState;
  /** Frames spent in the current state. */
  timer: number;
  facing: Dir;
  walkFrame: number;
}
