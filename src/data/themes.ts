import type { ThemeName } from '../game/types';
import type { SongName } from './music';
import { PALETTE as P } from './palette';

export interface Theme {
  floor: 'grass' | 'stone' | 'boards';
  /** Outdoor ground: base, then darker and lighter flecks. */
  ground: readonly [string, string, string];
  /** Stonework from darkest to lightest: void, joints, floor, wall, highlight. */
  stone: readonly [string, string, string, string, string];
  /** Water: depths, surface, ripples, foam. */
  water: readonly [string, string, string, string];
  /** Cliffs, from darkest to lightest. Clay unless given. */
  cliff?: readonly [string, string, string, string];
  shadow: string;
  /** Palette swaps that dress trees and grass for the climate. */
  tint?: Readonly<Record<string, string>>;
  /** Water characters are a bottomless drop instead, or something hot. */
  chasm?: boolean;
  lava?: boolean;
  air?: 'snow' | 'fireflies' | 'motes' | 'embers' | 'leaves';
  /** Floorboards: the gaps, the wood and where it catches the light. The colours of a house unless given. */
  boards?: readonly [string, string, string];
  /** Brambles are spun rather than grown here. */
  webs?: boolean;
  music: SongName;
}

const GRASS = [P[8], P[7], P[9]] as const;
const GREY = [P[0], P[1], P[2], P[3], P[4]] as const;
const WATER = [P.b, P.c, P.d, P.e] as const;
const LAVA = [P.k, P.l, P.n, P.o] as const;

const field: Theme = { floor: 'grass', ground: GRASS, stone: GREY, water: WATER, shadow: P[7], music: 'vale' };
const crypt: Theme = { ...field, floor: 'stone', shadow: P[1], chasm: true, music: 'crypt' };

export const THEMES: Readonly<Record<ThemeName, Theme>> = {
  field,
  village: { ...field, music: 'village' },
  wood: { ...field, ground: [P[7], P[6], P[8]], shadow: P[6], tint: { a: '9', '9': '8', '8': '7', '7': '6' }, air: 'fireflies' },
  marsh: {
    ...field,
    ground: [P[7], P[6], P.u],
    water: [P.b, P.u, P.v, P.v],
    shadow: P[6],
    tint: { a: '9', '9': '8', '8': '7', '7': 'u', '6': 'u' },
    air: 'fireflies',
    music: 'mire',
  },
  snow: {
    ...field,
    ground: [P[5], P[4], P.e],
    water: [P.b, P.c, P.d, P[5]],
    shadow: P[4],
    tint: { a: '5', '9': '5', '8': '4', '7': 'v', '6': 'u' },
    air: 'snow',
    music: 'frost',
  },
  orchard: {
    ...field,
    ground: [P[9], P[8], P.a],
    shadow: P[8],
    tint: { a: 'o', '9': 'n', '8': 'm', '7': 'l', '6': 'k' },
    air: 'leaves',
  },
  ash: {
    ...field,
    ground: [P[2], P[1], P[3]],
    water: LAVA,
    lava: true,
    shadow: P[1],
    tint: { a: '3', '9': '3', '8': '2', '7': '1', '6': '1' },
    air: 'embers',
    music: 'forge',
  },
  dunes: { ...field, ground: [P.j, P.i, P.o], shadow: P.i, tint: { a: 'o', '9': 'a', '8': '9', '7': '8', '6': '7' }, music: 'sands' },
  // Heather, all the way to the edge of the map.
  moor: { ...field, ground: [P[7], P[6], P.q], shadow: P[6], tint: { a: 'r', '9': 'q', '8': '7', '7': '6' }, air: 'motes', music: 'moor' },
  cliffs: { ...field, chasm: true, stone: [P[0], P.g, P.h, P.i, P.j], cliff: [P[2], P[3], P[4], P[5]], ground: [P[9], P[8], P.o], shadow: P[8], tint: { a: 'o', '9': 'a', '8': '9', '7': '8' }, music: 'moor' },
  shore: { ...field, ground: [P.j, P.i, P[5]], shadow: P.i, tint: { a: 'a', '7': '8', '6': '7' }, music: 'harbour' },
  isle: { ...field, cliff: [P[1], P[2], P[3], P[4]], ground: [P[8], P[7], P.d], water: [P.b, P.c, P.v, P.e], shadow: P[7], tint: { a: 'd', '9': 'v', '8': '8', '7': 'u' }, music: 'harbour' },
  sunset: { ...field, stone: [P[0], P.s, P.q, P.q, P.m], ground: [P.p, P.h, P.n], water: [P.s, P.q, P.r, P.m], shadow: P.h, tint: { a: 'n', '9': 'm', '8': 'r', '7': 'q', '6': 's' }, air: 'fireflies', music: 'harbour' },
  scald: { ...field, stone: [P[0], P.f, P.l, P.g, P.m], ground: [P.p, P.h, P.m], water: LAVA, lava: true, shadow: P.h, tint: { a: 'n', '9': 'h', '8': 'g', '7': 'f', '6': 'f' }, air: 'embers', music: 'sands' },
  waste: { ...field, chasm: true, stone: [P.b, P.v, P.v, P.d, P[5]], cliff: [P.b, P.u, P.v, P.e], ground: [P[4], P[3], P[5]], shadow: P[3], tint: { a: '5', '9': 'e', '8': 'd', '7': 'v', '6': 'u' }, air: 'snow', music: 'frost' },
  crypt,
  cave: { ...crypt, stone: [P[0], P.f, P.g, P.h, P.i], shadow: P.f, chasm: false },
  cistern: { ...crypt, chasm: false, stone: [P[0], P.b, P.u, P.v, P.e], shadow: P.b, music: 'mire' },
  rimehold: { ...crypt, stone: [P.b, P.u, P.v, P.d, P[5]], shadow: P.u, air: 'motes', music: 'frost' },
  foundry: { ...crypt, chasm: false, stone: [P[0], P.f, P[1], P.g, P.h], water: LAVA, lava: true, shadow: P[0], air: 'embers', music: 'forge' },
  loom: { ...crypt, stone: [P[0], P[6], P[1], P.u, P.v], shadow: P[0], webs: true, music: 'loom' },
  lamp: { ...crypt, chasm: false, stone: [P[0], P.v, P[4], P.l, P[5]], shadow: P.v, music: 'calling' },
  dusk: { ...crypt, stone: [P[0], P[1], P.q, P.k, P.m], shadow: P[1], air: 'fireflies', music: 'calling' },
  ember: { ...crypt, chasm: false, stone: [P.f, P.g, P.i, P.h, P.o], water: LAVA, lava: true, shadow: P.g, air: 'embers', music: 'calling' },
  dawn: { ...crypt, stone: [P.c, P.v, P[4], P.r, P[5]], shadow: P.v, air: 'motes', music: 'calling' },
  winter: { ...crypt, stone: [P[0], P.s, P.b, P.c, P.e], shadow: P[0], air: 'snow', music: 'calling' },
  oak: { ...crypt, chasm: false, stone: [P[0], P.f, P.g, P[7], P[9]], shadow: P.f, air: 'fireflies', music: 'delve' },
  star: { ...crypt, stone: [P[0], P.s, P[2], P.t, P.r], shadow: P.s, air: 'motes', music: 'delve' },
  wreck: { ...crypt, floor: 'boards', boards: [P.f, P.g, P.h], chasm: false, stone: [P[0], P.f, P.f, P.g, P.h], shadow: P.f, music: 'delve' },
  tidal: { ...crypt, chasm: false, stone: [P[0], P[6], P.u, P.b, P.v], water: [P.b, P.c, P.v, P.e], shadow: P[6], air: 'motes', music: 'delve' },
  barrow: { ...crypt, stone: [P[0], P.f, P[2], P[6], P[8]], shadow: P[1], air: 'motes', music: 'delve' },
  kiln: { ...crypt, chasm: false, stone: [P[0], P[0], P.f, P.g, P.i], water: LAVA, lava: true, shadow: P[0], music: 'delve' },
  stair: { ...crypt, stone: [P.q, P.i, P.j, P.m, P.o], shadow: P.i, air: 'motes', music: 'steeple' },
  steeple: { ...crypt, stone: [P[0], P[1], P.s, P.t, P.r], shadow: P[1], air: 'motes', music: 'steeple' },
  house: { ...crypt, floor: 'boards', stone: [P[0], P.f, P.g, P.i, P.j], shadow: P.g, music: 'village' },
};
