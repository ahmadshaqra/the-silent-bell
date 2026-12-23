import type { Ctx } from '../../engine/renderer';
import { PALETTE as P } from '../../data/palette';
import { objective } from '../../data/script';
import { THEMES } from '../../data/themes';
import { font, sprite } from '../assets';
import { completion } from '../completion';
import { ECHOES, echoesFound } from '../echoes';
import { drawTrophies } from '../hud';
import { ROOMS } from '../maps';
import { suitOf } from '../playerArt';
import type { World } from '../state';
import { isBoss, type RoomDef } from '../types';
import { seenFlag } from '../world';
import type { Page } from './index';

/** The most room the map can take up, and the largest a screen is drawn on it. */
const AREA = { cx: 128, cy: 104, w: 222, h: 96 };
const CELL = { w: 32, h: 20 };

/** Where everything is, and what to do about it. */
export function createMap(w: World): Page {
  let time = 0;
  return {
    title: 'Map',
    update: () => void time++,
    draw(ctx) {
      const { progress } = w;
      font.drawCentered(ctx, w.room.def.title, AREA.cx, 43, P.e);
      drawRooms(ctx, w, (time >> 4) & 1);
      ctx.fillStyle = P.t;
      ctx.fillRect(16, 161, 224, 1);
      font.wrap(objective(progress), 216).forEach((line, i) => font.draw(ctx, line, 20, 167 + i * 11, P[5]));
      drawTrophies(ctx, progress, 20, 194);
      const echoes = echoesFound(progress);
      const right = (text: string, y: number, colour: string) => font.draw(ctx, text, 236 - font.width(text), y, colour);
      if (echoes > 0) right(`Echoes: ${echoes} of ${ECHOES}`, 191, P.e);
      right(`${completion(progress)}% done`, 203, P.a);
    },
  };
}

/** Screens visited so far in this area, in the colours of the land, with the current one marked. */
function drawRooms(ctx: Ctx, w: World, blink: number): void {
  const here = w.room.def;
  const area = ROOMS.filter((r) => r.area === here.area);
  const span = (axis: (r: RoomDef) => number) => [Math.min(...area.map(axis)), Math.max(...area.map(axis))];
  const [x0, x1] = span((r) => r.gx);
  const [y0, y1] = span((r) => r.gy);
  const cellW = Math.min(CELL.w, Math.floor(AREA.w / (x1 - x0 + 1)));
  const cellH = Math.min(CELL.h, Math.floor(AREA.h / (y1 - y0 + 1)));
  const left = Math.round(AREA.cx - ((x1 - x0 + 1) * cellW) / 2);
  const top = Math.round(AREA.cy - ((y1 - y0 + 1) * cellH) / 2);
  const box = (colour: string, x: number, y: number, bw: number, bh: number) => {
    ctx.fillStyle = colour;
    ctx.fillRect(x, y, bw, bh);
  };
  for (const room of area) {
    const seen = w.progress.flags.has(seenFlag(room.id));
    const [x, y] = [left + (room.gx - x0) * cellW, top + (room.gy - y0) * cellH];
    box(seen ? P[0] : P[1], x, y, cellW, cellH);
    if (!seen) continue;
    const { floor, ground, stone } = THEMES[room.theme];
    const [base, dark, light] = floor === 'grass' ? ground : [stone[2], stone[1], stone[3]];
    box(base, x + 1, y + 1, cellW - 2, cellH - 2);
    for (const [fx, fy, colour] of [[4, 5, dark], [cellW - 9, 3, light], [cellW - 7, cellH - 6, dark], [7, cellH - 5, light]] as const) box(colour, x + fx, y + fy, 3, 1);
    if (room.things.some((t) => t.kind === 'portal' && isDungeon(t.text!) && t.text !== here.id)) drawDoor(ctx, x + 4, y + cellH / 2 - 5);
    if (room !== here) continue;
    // Fenn's head marks the screen is on.
    const img = sprite(`${suitOf(w.progress)}Down0`);
    ctx.drawImage(img.normal, 0, img.h - 16, 16, 11, x + cellW - 18, y + cellH / 2 - 6 - blink, 16, 11);
  }
}

/** Whether a way in leads to somewhere with something waiting at the end of it. */
function isDungeon(id: string): boolean {
  const { area } = ROOMS.find((r) => r.id === id)!;
  return area !== 'overworld' && ROOMS.some((r) => r.area === area && !r.rules.has('echo') && r.enemies.some((e) => isBoss(e.kind)));
}

function drawDoor(ctx: Ctx, x: number, y: number): void {
  ctx.fillStyle = P[0];
  ctx.fillRect(x, y + 1, 8, 9);
  ctx.fillRect(x + 1, y, 6, 1);
  ctx.fillStyle = P[4];
  ctx.fillRect(x + 1, y + 1, 6, 8);
  ctx.fillStyle = P[1];
  ctx.fillRect(x + 2, y + 3, 4, 6);
}
