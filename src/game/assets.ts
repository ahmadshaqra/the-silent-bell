import { bakeSprite, type Pixels, type Sprite } from '../engine/sprites';
import { Font } from '../engine/text';
import { FONT } from '../data/font';
import { PALETTE } from '../data/palette';
import { HERO_ART } from '../data/sprites/hero';
import { TERRAIN_ART } from '../data/sprites/terrain';

const ALL_ART: Record<string, Pixels> = { ...HERO_ART, ...TERRAIN_ART };

const baked = new Map<string, Sprite>();
for (const [name, px] of Object.entries(ALL_ART)) baked.set(name, bakeSprite(px, PALETTE, PALETTE[5]));

export function sprite(name: string): Sprite {
  const s = baked.get(name);
  if (!s) throw new Error(`No sprite called "${name}"`);
  return s;
}

export const font = new Font(FONT);
