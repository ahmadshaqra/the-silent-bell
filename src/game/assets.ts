import { bakeSprite, type Pixels, type Sprite } from '../engine/sprites';
import { Font } from '../engine/text';
import { FONT } from '../data/font';
import { PALETTE } from '../data/palette';
import { ENEMY_ART } from '../data/sprites/enemies';
import { HERO_ART } from '../data/sprites/hero';
import { ITEM_ART } from '../data/sprites/items';
import { MECHANISM_ART } from '../data/sprites/mechanisms';
import { TERRAIN_ART } from '../data/sprites/terrain';
import { THING_ART } from '../data/sprites/things';

const ALL_ART: Record<string, Pixels> = { ...HERO_ART, ...TERRAIN_ART, ...ENEMY_ART, ...ITEM_ART, ...THING_ART, ...MECHANISM_ART };

const baked = new Map<string, Sprite>();
for (const [name, px] of Object.entries(ALL_ART)) baked.set(name, bakeSprite(px, PALETTE, PALETTE[5]));

export function sprite(name: string): Sprite {
  const s = baked.get(name);
  if (!s) throw new Error(`No sprite called "${name}"`);
  return s;
}

export const font = new Font(FONT);
