import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { PALETTE as P } from '../data/palette';
import { font, sprite } from './assets';
import type { World } from './state';
import { HUD_H, ROOM_W, type UsableItem } from './types';

const BOX_X = ROOM_W - 22;

export function drawHud(ctx: Ctx, w: World): void {
  const { progress: p, player } = w;
  ctx.fillStyle = P[0];
  ctx.fillRect(0, 0, ROOM_W, HUD_H);
  for (let i = 0; i < player.maxHp / 2; i++) {
    const fill = Math.min(2, Math.max(0, player.hp - i * 2));
    drawSprite(ctx, sprite(`heart${fill}`), 4 + i * 11, 4);
  }
  drawCounter(ctx, 'coin0', p.coins, 119);
  // Keys only matter in the dungeon they came from.
  const keys = p.keys[w.room.def.area];
  if (keys !== undefined) drawCounter(ctx, 'key', keys, 154);
  drawItemBox(ctx, w, p.equipped);
}

function drawItemBox(ctx: Ctx, { progress, boomerang, hook }: World, item: UsableItem | null): void {
  for (const [inset, colour] of [[0, P[3]], [1, P[1]]] as const) {
    ctx.fillStyle = colour;
    ctx.fillRect(BOX_X + inset, 1 + inset, 16 - inset * 2, 14 - inset * 2);
  }
  // The slot sits empty while the thing is in the air.
  if (!item || (item === 'boomerang' && boomerang) || (item === 'grapple' && hook)) return;
  const icon = sprite(item);
  drawSprite(ctx, icon, BOX_X + 8 - icon.w / 2, 8 - icon.h / 2);
  if (item !== 'caps' && item !== 'tonic') return;
  const count = String(progress[item]);
  font.draw(ctx, count, BOX_X - 3 - font.width(count), 4, P[5]);
}

function drawCounter(ctx: Ctx, icon: string, count: number, x: number): void {
  const img = sprite(icon);
  drawSprite(ctx, img, x, (HUD_H - img.h) / 2);
  font.draw(ctx, String(count), x + img.w + 3, 4, P[5]);
}
