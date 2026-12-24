import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { PALETTE as P } from '../data/palette';
import { MEALS } from '../data/tuning';
import { font, sprite } from './assets';
import { isExposed, weatherIn } from './climate';
import { isSupply, PIECES, piecesHeld } from './items';
import type { Progress, World } from './state';
import { HUD_H, ROOM_W, type UsableItem } from './types';

const BOX_X = ROOM_W - 22;

export function drawHud(ctx: Ctx, w: World): void {
  const { progress: p, player } = w;
  ctx.fillStyle = P[0];
  ctx.fillRect(0, 0, ROOM_W, HUD_H);
  drawHearts(ctx, player.hp, player.maxHp, 4, 4);
  drawCounter(ctx, 'coin0', p.coins, 122);
  // Keys only matter in the dungeon they came from.
  const keys = p.keys[w.room.def.area];
  if (keys !== undefined) drawCounter(ctx, 'key', keys, 157);
  drawMeal(ctx, w);
  drawItemBox(ctx, w, p.equipped);
}

/** What was last eaten and how much good is left in it, or a warning that something ought to be. */
function drawMeal(ctx: Ctx, w: World): void {
  const x = 180;
  const { meal } = w.player;
  if (meal) {
    const icon = sprite(meal.food);
    drawSprite(ctx, icon, x + 6 - icon.w / 2, 6 - icon.h / 2);
    const full = MEALS[meal.food].lasts * (w.progress.owned.has('hamper') ? MEALS.hamper : 1);
    ctx.fillStyle = P[1];
    ctx.fillRect(x, 13, 12, 2);
    ctx.fillStyle = meal.left < full / 5 ? P.l : P.a;
    ctx.fillRect(x, 13, Math.ceil((meal.left / full) * 12), 2);
  } else if (isExposed(w) && (w.time >> 4) & 1) drawSprite(ctx, sprite(weatherIn(w.room.def)!), x + 1, 3);
}

/** Hearts to a row and the space each takes, on one line and squeezed onto two. */
const HEART_ROWS = { one: { fit: 11, step: 11 }, two: { fit: 13, step: 9 } };

/** A row of hearts, or two once there are too many for one. */
function drawHearts(ctx: Ctx, hp: number, maxHp: number, x: number, y: number): void {
  const two = maxHp / 2 > HEART_ROWS.one.fit;
  const { fit, step } = two ? HEART_ROWS.two : HEART_ROWS.one;
  for (let i = 0; i < maxHp / 2; i++) {
    const fill = Math.min(2, Math.max(0, hp - i * 2));
    drawSprite(ctx, sprite(`heart${fill}`), x + (i % fit) * step, y + (two ? Math.floor(i / fit) * 8 - 4 : 0));
  }
}

/** The pieces of the bell brought home so far. */
export function drawTrophies(ctx: Ctx, p: Progress, x: number, y: number): void {
  let left = x;
  for (const boss of piecesHeld(p)) {
    const img = sprite(PIECES[boss]);
    drawSprite(ctx, img, left, y + 6 - img.h / 2);
    left += img.w + 2;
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
