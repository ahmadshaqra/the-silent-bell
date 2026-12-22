import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { PALETTE as P } from '../data/palette';
import { font, sprite } from './assets';
import { isSupply } from './items';
import { noteFlag } from './save';
import type { Progress, World } from './state';
import { HUD_H, ROOM_W, type BossKind, type UsableItem } from './types';

const BOX_X = ROOM_W - 22;

export function drawHud(ctx: Ctx, w: World): void {
  const { progress: p, player } = w;
  ctx.fillStyle = P[0];
  ctx.fillRect(0, 0, ROOM_W, HUD_H);
  drawHearts(ctx, player.hp, player.maxHp, 4, 4);
  drawCounter(ctx, 'coin0', p.coins, 119);
  // Keys only matter in the dungeon they came from.
  const keys = p.keys[w.room.def.area];
  if (keys !== undefined) drawCounter(ctx, 'key', keys, 154);
  drawItemBox(ctx, w, p.equipped);
}

const HEARTS_W = 112;

/** A row of hearts, which close ranks once there are too many to spread out. */
export function drawHearts(ctx: Ctx, hp: number, maxHp: number, x: number, y: number): void {
  const step = Math.min(11, Math.floor(HEARTS_W / (maxHp / 2)));
  for (let i = 0; i < maxHp / 2; i++) {
    const fill = Math.min(2, Math.max(0, hp - i * 2));
    drawSprite(ctx, sprite(`heart${fill}`), x + i * step, y);
  }
}

/** The pieces of the bell brought home so far, by whoever was guarding them. */
const TROPHIES: Readonly<Partial<Record<BossKind, string>>> = { hush: 'note', gulp: 'note', rime: 'note' };

export function drawTrophies(ctx: Ctx, p: Progress, x: number, y: number): void {
  let left = x;
  for (const [boss, art] of Object.entries(TROPHIES) as [BossKind, string][]) {
    if (!p.flags.has(noteFlag(boss))) continue;
    const img = sprite(art);
    drawSprite(ctx, img, left, y);
    left += img.w + 3;
  }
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
  if (!isSupply(item)) return;
  const count = String(progress[item]);
  font.draw(ctx, count, BOX_X - 3 - font.width(count), 4, P[5]);
}

function drawCounter(ctx: Ctx, icon: string, count: number, x: number): void {
  const img = sprite(icon);
  drawSprite(ctx, img, x, (HUD_H - img.h) / 2);
  font.draw(ctx, String(count), x + img.w + 3, 4, P[5]);
}
