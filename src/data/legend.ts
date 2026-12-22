import type { EnemyKind, ThingKind } from '../game/types';

export interface Terrain {
  art:
    | 'ground' | 'path' | 'flags' | 'ice' | 'water' | 'bridge' | 'flowers' | 'rug'
    | 'tree' | 'wall' | 'cliff' | 'pillar' | 'belfry' | 'house' | 'fence' | 'counter' | 'shelf';
  /** Can be walked on. */
  walk: boolean;
  /** Shots, the boomerang and the grapple can cross. */
  fly: boolean;
  /** Feet and blocks slide on it. */
  slick?: boolean;
}

/** Map characters that are part of the scenery. */
export const TERRAIN: Readonly<Record<string, Terrain>> = {
  '.': { art: 'ground', walk: true, fly: true },
  ',': { art: 'path', walk: true, fly: true },
  _: { art: 'flags', walk: true, fly: true },
  ':': { art: 'flowers', walk: true, fly: true },
  '%': { art: 'rug', walk: true, fly: true },
  '=': { art: 'bridge', walk: true, fly: true },
  i: { art: 'ice', walk: true, fly: true, slick: true },
  '~': { art: 'water', walk: false, fly: true }, // drawn as a chasm in some themes
  T: { art: 'tree', walk: false, fly: false }, // 2x2 groups become one large tree
  '#': { art: 'wall', walk: false, fly: false },
  '^': { art: 'cliff', walk: false, fly: false },
  o: { art: 'pillar', walk: false, fly: false },
  F: { art: 'fence', walk: false, fly: true },
  '-': { art: 'counter', walk: false, fly: true },
  W: { art: 'shelf', walk: false, fly: false },
  A: { art: 'belfry', walk: false, fly: false }, // place as a 2x2 group
  H: { art: 'house', walk: false, fly: false }, // place as a 3x3 group, with a portal at the bottom middle
};

/** Map characters that place an object on plain ground. */
export const THINGS: Readonly<Record<string, ThingKind>> = {
  '"': 'grass',
  p: 'pot',
  b: 'bramble',
  I: 'ice',
  X: 'crack',
  Q: 'boulder',
  B: 'block',
  s: 'plate',
  '*': 'chime',
  t: 'torch',
  G: 'gate',
  D: 'lock',
  N: 'seal',
  S: 'shutter',
  P: 'post',
  k: 'key',
  e: 'echo',
};

/** Map characters that place an enemy on plain ground. */
export const ENEMIES: Readonly<Record<string, EnemyKind>> = {
  w: 'wanderer',
  c: 'charger',
  r: 'shooter',
  l: 'lurker', // stands in water
  f: 'flitter',
  u: 'husk',
  Z: 'hush',
  U: 'gulp',
  R: 'rime',
  M: 'maro',
};

/** Marks where the player appears when starting from this room. */
export const SPAWN = '@';
