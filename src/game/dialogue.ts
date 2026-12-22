import type { Ctx } from '../engine/renderer';
import { PALETTE as P } from '../data/palette';
import { DIALOGUE as T } from '../data/tuning';
import { font } from './assets';
import { ROOM_H, ROOM_W, type World } from './types';

export interface Dialogue {
  /** Each page is up to three lines. */
  pages: string[][];
  page: number;
  /** Letters revealed on this page. */
  shown: number;
  onClose?: () => void;
}

const LINES = 3;
const BOX_W = ROOM_W - 16;
const BOX_H = 48;

/** Opens a dialogue box. The world stands still until the player closes it. */
export function say(w: World, text: string, onClose?: () => void): void {
  const pages: string[][] = [];
  for (const part of text.split('|')) {
    const lines = font.wrap(part, BOX_W - 24);
    for (let i = 0; i < lines.length; i += LINES) pages.push(lines.slice(i, i + LINES));
  }
  w.dialogue = { pages, page: 0, shown: 0, onClose };
}

export function updateDialogue(w: World, d: Dialogue): void {
  const length = d.pages[d.page].join('').length;
  const advance = w.input.consume('interact') || w.input.consume('sword');
  if (d.shown < length) {
    d.shown = advance ? length : Math.min(length, d.shown + T.lettersPerFrame);
    if (Math.floor(d.shown) % 4 === 0) w.sfx('blip');
    return;
  }
  if (!advance) return;
  w.sfx('select');
  if (d.page < d.pages.length - 1) {
    d.page++;
    d.shown = 0;
    return;
  }
  w.dialogue = null;
  w.input.clearPresses();
  d.onClose?.();
}

export function drawDialogue(ctx: Ctx, w: World, d: Dialogue): void {
  // Keep clear of the player, who is usually looking at whoever is talking.
  const y = w.player.y > ROOM_H / 2 ? 8 : ROOM_H - BOX_H - 8;
  drawPanel(ctx, 8, y, BOX_W, BOX_H);
  let left = Math.floor(d.shown);
  d.pages[d.page].forEach((line, i) => {
    font.draw(ctx, line.slice(0, left), 20, y + 9 + i * 11, P[5]);
    left = Math.max(0, left - line.length);
  });
  const done = d.shown >= d.pages[d.page].join('').length;
  if (done && (performance.now() >> 8) & 1) {
    ctx.fillStyle = P.n;
    for (let i = 0; i < 3; i++) ctx.fillRect(BOX_W - 8 + i, y + BOX_H - 9 + i, 5 - i * 2, 1);
  }
}

/** The framed box used by dialogue and menus. */
export function drawPanel(ctx: Ctx, x: number, y: number, w: number, h: number): void {
  for (const [inset, colour] of [[0, P[0]], [1, P.i], [2, P[0]], [3, P.s]] as const) {
    ctx.fillStyle = colour;
    ctx.fillRect(x + inset, y + inset, w - inset * 2, h - inset * 2);
  }
  // Knock the corners off.
  ctx.fillStyle = P.n;
  for (const cx of [x + 1, x + w - 4]) for (const cy of [y + 1, y + h - 4]) ctx.fillRect(cx, cy, 3, 3);
}
