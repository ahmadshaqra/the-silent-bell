import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { PALETTE as P } from '../data/palette';
import { font, sprite } from './assets';
import { HUD_H, ROOM_W, type World } from './types';

export function drawHud(ctx: Ctx, w: World): void {
  ctx.fillStyle = P[0];
  ctx.fillRect(0, 0, ROOM_W, HUD_H);
  for (let i = 0; i < w.player.maxHp / 2; i++) {
    const fill = Math.min(2, Math.max(0, w.player.hp - i * 2));
    drawSprite(ctx, sprite(`heart${fill}`), 5 + i * 11, 4);
  }
  drawCounter(ctx, 'coin0', w.progress.coins, 112);
  drawCounter(ctx, 'key', w.progress.keys, 154);
}

function drawCounter(ctx: Ctx, icon: string, count: number, x: number): void {
  const img = sprite(icon);
  drawSprite(ctx, img, x, (HUD_H - img.h) / 2);
  font.draw(ctx, String(count), x + img.w + 3, 4, P[5]);
}
