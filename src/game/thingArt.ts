import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { PALETTE as P } from '../data/palette';
import { CANNON, CREEPER } from '../data/tuning';
import { font, sprite, tintedSprite } from './assets';
import { fuse } from './machines';
import type { Thing } from './things';

function artFor(t: Thing, time: number): string {
  switch (t.kind) {
    case 'npc':
      return t.def.text + (time % 70 < 35 ? '0' : '1');
    case 'chest':
      return t.art ? (t.on ? '' : t.art) : t.on ? 'chestOpen' : 'chest';
    case 'plate':
      return t.on ? 'plateDown' : 'plate';
    case 'chime':
      return t.on ? 'chimeLit' : 'chime';
    case 'peg':
      return t.on ? 'pegDown' : 'peg';
    case 'ringstone':
      return t.on ? `ringstoneLit${(time >> 5) & 1}` : 'ringstone';
    case 'torch':
      return t.on ? `torchLit${(time >> 3) & 1}` : 'torch';
    case 'creeper':
      return !t.on ? 'creeper' : (t.timer ?? 0) < CREEPER.sprout ? 'creeperSprout' : '';
    case 'cannon': {
      const lit = fuse(t, time) < CANNON.fuse && (time >> 2) & 1 ? 'Lit' : '';
      return (t.def.text === 'down' || t.def.text === 'up' ? 'cannonDown' : 'cannonSide') + lit;
    }
    case 'sign':
      return t.art ?? 'sign';
    case 'ware':
      return 'counter';
    case 'boat':
      return t.on ? '' : 'boat'; // drawn by whoever is sailing it
    case 'portal':
      return t.art ?? '';
    case 'lock':
    case 'seal':
    case 'gate':
    case 'shutter':
    case 'ice':
    case 'crack':
    case 'boulder':
    case 'bramble':
      return t.on ? '' : (t.art ?? t.kind);
    default:
      return t.kind;
  }
}

export function drawThing(ctx: Ctx, t: Thing, time: number): void {
  const name = artFor(t, time);
  if (!name) return;
  const img = t.kind === 'grass' ? tintedSprite(name, t.theme) : sprite(name);
  drawSprite(ctx, img, t.x + (t.w - img.w) / 2, t.y + t.h - img.h, { flip: t.def.text === 'left' });
  if (t.kind === 'ware' && !t.on && t.def.loot) {
    const icon = sprite(t.def.loot.item);
    drawSprite(ctx, icon, t.x + (t.w - icon.w) / 2, t.y + 5 - icon.h / 2 - 1);
    font.drawOutlined(ctx, String(t.def.price), t.x + 8, t.y + 19, P.o, P[0]);
  }
}
