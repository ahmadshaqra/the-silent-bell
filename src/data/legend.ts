import type { Dir, EnemyKind, ThingKind } from '../game/types';

export interface Terrain {
  art:
    | 'ground' | 'path' | 'flags' | 'ice' | 'water' | 'bridge' | 'flowers' | 'rug' | 'belt'
    | 'glass' | 'lightway' | 'cloth' | 'hollowOak' | 'hull'
    | 'tree' | 'wall' | 'cliff' | 'pillar' | 'belfry' | 'house' | 'fence' | 'counter' | 'shelf';
  /** Can be walked on. */
  walk: boolean;
  /** Shots, the boomerang and the grapple can cross. */
  fly: boolean;
  /** Feet and blocks slide on it. */
  slick?: boolean;
  /** Gives way under anyone who stands on it for too long. */
  brittle?: boolean;
  /** Carries whoever stands on it along. */
  push?: Dir;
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
  '<': { art: 'belt', walk: true, fly: true, push: 'left' },
  '>': { art: 'belt', walk: true, fly: true, push: 'right' },
  '{': { art: 'belt', walk: true, fly: true, push: 'up' },
  '}': { art: 'belt', walk: true, fly: true, push: 'down' },
  '~': { art: 'water', walk: false, fly: true }, // a chasm or lava in some themes, and something to swim in the others
  J: { art: 'lightway', walk: false, fly: true }, // a path over nothing, for anyone with the lens
  g: { art: 'glass', walk: true, fly: true, brittle: true },
  T: { art: 'tree', walk: false, fly: false }, // 2x2 groups become one large tree
  '#': { art: 'wall', walk: false, fly: false },
  '^': { art: 'cliff', walk: false, fly: false },
  o: { art: 'pillar', walk: false, fly: false },
  F: { art: 'fence', walk: false, fly: true },
  '-': { art: 'counter', walk: false, fly: true },
  W: { art: 'shelf', walk: false, fly: false },
  A: { art: 'belfry', walk: false, fly: false }, // place as a 2x2 group
  E: { art: 'cloth', walk: false, fly: true },
  H: { art: 'house', walk: false, fly: false }, // place as a 3x3 group, with a portal at the bottom middle
  O: { art: 'hollowOak', walk: false, fly: false }, // the same
  Y: { art: 'hull', walk: false, fly: false }, // the same
};

/** Map characters that place an object on plain ground. */
export const THINGS: Readonly<Record<string, ThingKind>> = {
  '"': 'grass',
  p: 'pot',
  b: 'bramble',
  a: 'creeper',
  I: 'ice',
  X: 'crack',
  Q: 'boulder',
  B: 'block',
  s: 'plate',
  '*': 'chime',
  t: 'torch',
  V: 'peg',
  v: 'vent',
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
  h: 'ember',
  C: 'clod',
  d: 'digger',
  x: 'skitter',
  n: 'snapper',
  j: 'geode',
  q: 'filcher',
  $: 'nipper',
  '&': 'wisp',
  '!': 'scorcher',
  '+': 'gazer',
  '/': 'revenant',
  ';': 'frostling',
  Z: 'hush',
  U: 'gulp',
  R: 'rime',
  K: 'slag',
  L: 'skein',
  '(': 'squall',
  ')': 'snuffer',
  '[': 'glare',
  ']': 'vane',
  "'": 'still',
  M: 'maro',
  y: 'briar',
  z: 'glimmer',
  m: 'hoard',
  '?': 'pincer',
  '|': 'king',
  '`': 'clay',
};

/** Marks where the player appears when starting from this room. */
export const SPAWN = '@';
