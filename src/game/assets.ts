import { createCanvas } from '../engine/renderer';
import { bakeSprite, recoloured, type Pixels, type Sprite } from '../engine/sprites';
import { Font } from '../engine/text';
import { FONT } from '../data/font';
import { PALETTE } from '../data/palette';
import { ARMOUR_ART } from '../data/sprites/armour';
import { BRIAR_ART } from '../data/sprites/briar';
import { DELVER_ART } from '../data/sprites/delvers';
import { ENEMY_ART } from '../data/sprites/enemies';
import { FOUNDRY_ART } from '../data/sprites/foundry';
import { GEAR_ART } from '../data/sprites/gear';
import { GLIMMER_ART } from '../data/sprites/glimmer';
import { GULP_ART } from '../data/sprites/gulp';
import { HAZARD_ART } from '../data/sprites/hazards';
import { HOARD_ART } from '../data/sprites/hoard';
import { HUSH_ART } from '../data/sprites/hush';
import { ITEM_ART } from '../data/sprites/items';
import { KEEPSAKE_ART } from '../data/sprites/keepsakes';
import { LANDMARK_ART } from '../data/sprites/landmarks';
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
  ...ARMOUR_ART,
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
  ...LANDMARK_ART,
  ...HAZARD_ART,
  ...DELVER_ART,
  ...BRIAR_ART,
  ...GLIMMER_ART,
  ...HOARD_ART,
};

/** Sprites are baked the first time they are needed. */
const baked = new Map<string, Sprite>();

export function sprite(name: string): Sprite {
  let s = baked.get(name);
  if (s) return s;
  if (!(name in ALL_ART)) throw new Error(`No sprite called "${name}"`);
  baked.set(name, (s = bakeSprite(ALL_ART[name], PALETTE, PALETTE[5])));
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

const silhouettes = new Map<string, Sprite>();

/** A sprite filled with a single colour. */
export function silhouette(name: string, colour: string, flip = false): HTMLCanvasElement {
  const key = name + colour;
  let s = silhouettes.get(key);
  if (!s) silhouettes.set(key, (s = bakeSprite(ALL_ART[name], PALETTE, colour)));
  return flip ? s.flashFlipped : s.flash;
}

const ghosts = new Map<string, HTMLCanvasElement>();

/** A silhouette with holes in it, which reads as half see-through. Every other row is thinner still if it is `faint`. */
export function ghost(name: string, colour: string, flip: boolean, faint: boolean): HTMLCanvasElement {
  const key = [name, colour, flip, faint].join();
  const made = ghosts.get(key);
  if (made) return made;
  const solid = silhouette(name, colour, flip);
  const { canvas, ctx } = createCanvas(solid.width, solid.height);
  ctx.drawImage(solid, 0, 0);
  for (let y = 0; y < solid.height; y++) for (let x = 0; x < solid.width; x++) if ((x + y) & 1 || (faint && y & 1)) ctx.clearRect(x, y, 1, 1);
  ghosts.set(key, canvas);
  return canvas;
}

export const font = new Font(FONT);
