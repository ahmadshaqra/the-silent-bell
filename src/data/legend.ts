import type { EnemyKind, ThingKind } from '../game/types';

export interface Terrain {
  art: 'ground' | 'path' | 'flags' | 'water' | 'bridge' | 'flowers' | 'tree' | 'wall' | 'pillar' | 'belfry';
  /** Can be walked on. */
  walk: boolean;
  /** Shots and the boomerang can cross. */
  fly: boolean;
}

/** Map characters that are part of the scenery. */
export const TERRAIN: Readonly<Record<string, Terrain>> = {
  '.': { art: 'ground', walk: true, fly: true },
  ',': { art: 'path', walk: true, fly: true },
  _: { art: 'flags', walk: true, fly: true },
  ':': { art: 'flowers', walk: true, fly: true },
  '=': { art: 'bridge', walk: true, fly: true },
  '~': { art: 'water', walk: false, fly: true }, // drawn as a chasm underground
  T: { art: 'tree', walk: false, fly: false }, // 2x2 groups become one large tree
  '#': { art: 'wall', walk: false, fly: false },
  o: { art: 'pillar', walk: false, fly: false },
  A: { art: 'belfry', walk: false, fly: false }, // place as a 2x2 group
};

/** Map characters that place an object on plain ground. */
export const THINGS: Readonly<Record<string, ThingKind>> = {
  '"': 'grass',
  p: 'pot',
  B: 'block',
  s: 'plate',
  '*': 'chime',
  D: 'lock',
  G: 'gate',
  S: 'shutter',
  k: 'key',
};

/** Map characters that place an enemy on plain ground. */
export const ENEMIES: Readonly<Record<string, EnemyKind>> = {
  w: 'wanderer',
  c: 'charger',
  r: 'shooter',
  Z: 'boss',
};

/** Marks where the player appears when starting from this room. */
export const SPAWN = '@';
