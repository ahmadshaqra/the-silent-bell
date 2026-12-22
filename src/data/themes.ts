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
  shadow: string;
  /** Palette swaps that dress trees and grass for the climate. */
  tint?: Readonly<Record<string, string>>;
  /** Water characters are a bottomless drop instead. */
  chasm?: boolean;
  air?: 'snow' | 'fireflies' | 'motes';
  music: SongName;
}

const GRASS = [P[8], P[7], P[9]] as const;
const GREY = [P[0], P[1], P[2], P[3], P[4]] as const;
const WATER = [P.b, P.c, P.d, P.e] as const;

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
  crypt,
  cave: { ...crypt, stone: [P[0], P.f, P.g, P.h, P.i], shadow: P.f, chasm: false },
  cistern: { ...crypt, chasm: false, stone: [P[0], P.b, P.u, P.v, P.e], shadow: P.b, music: 'mire' },
  rimehold: { ...crypt, stone: [P.b, P.u, P.v, P.d, P[5]], shadow: P.u, air: 'motes', music: 'frost' },
  steeple: { ...crypt, stone: [P[0], P[1], P.s, P.t, P.r], shadow: P[1], air: 'motes', music: 'steeple' },
  house: { ...crypt, floor: 'boards', stone: [P[0], P.f, P.g, P.i, P.j], shadow: P.g, music: 'village' },
};
