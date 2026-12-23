import { bakeSprite, recoloured, type Pixels, type Sprite } from '../engine/sprites';
import { Font } from '../engine/text';
import { FONT } from '../data/font';
import { PALETTE } from '../data/palette';
import { HUSH_ART } from '../data/sprites/hush';
import { ENEMY_ART } from '../data/sprites/enemies';
import { FOUNDRY_ART } from '../data/sprites/foundry';
import { GEAR_ART } from '../data/sprites/gear';
import { GULP_ART } from '../data/sprites/gulp';
import { HERO_ART } from '../data/sprites/hero';
import { ITEM_ART } from '../data/sprites/items';
import { KEEPSAKE_ART } from '../data/sprites/keepsakes';
import { MARO_ART } from '../data/sprites/maro';
import { MECHANISM_ART } from '../data/sprites/mechanisms';
import { OBSTACLE_ART } from '../data/sprites/obstacles';
import { PEOPLE_ART } from '../data/sprites/people';
import { RIME_ART } from '../data/sprites/rime';
import { TERRAIN_ART } from '../data/sprites/terrain';
import { THING_ART } from '../data/sprites/things';
import { WILD_ART } from '../data/sprites/wilds';
import { THEMES } from '../data/themes';
import type { ThemeName } from './types';

const ALL_ART: Record<string, Pixels> = {
  ...HERO_ART,
  ...TERRAIN_ART,
  ...ENEMY_ART,
  ...ITEM_ART,
  ...GEAR_ART,
  ...KEEPSAKE_ART,
  ...THING_ART,
  ...MECHANISM_ART,
  ...OBSTACLE_ART,
  ...PEOPLE_ART,
  ...FOUNDRY_ART,
  ...WILD_ART,
  ...HUSH_ART,
  ...GULP_ART,
  ...RIME_ART,
  ...MARO_ART,
};

const baked = new Map<string, Sprite>();
for (const [name, px] of Object.entries(ALL_ART)) baked.set(name, bakeSprite(px, PALETTE, PALETTE[5]));

export function sprite(name: string): Sprite {
  const s = baked.get(name);
  if (!s) throw new Error(`No sprite called "${name}"`);
  return s;
}

/** Scenery in a theme's own colours. */
export function tintedSprite(name: string, theme: ThemeName): Sprite {
  const { tint } = THEMES[theme];
  if (!tint) return sprite(name);
  const key = `${name} ${theme}`;
  let s = baked.get(key);
  if (!s) baked.set(key, (s = bakeSprite(recoloured(ALL_ART[name], tint), PALETTE, PALETTE[5])));
  return s;
}

const silhouettes = new Map<string, HTMLCanvasElement>();

/** A sprite filled with a single colour. */
export function silhouette(name: string, colour: string): HTMLCanvasElement {
  const key = name + colour;
  let img = silhouettes.get(key);
  if (!img) silhouettes.set(key, (img = bakeSprite(ALL_ART[name], PALETTE, colour).flash));
  return img;
}

export const font = new Font(FONT);
