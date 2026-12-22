import { drawDither, type Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { ITEMS } from '../data/items';
import { PALETTE as P } from '../data/palette';
import { objective } from '../data/script';
import { font, sprite } from './assets';
import { drawPanel } from './dialogue';
import { cycleItem, notesHeld, usableItems } from './items';
import { ROOMS } from './maps';
import { createMenu, drawMenu, type Menu, type MenuItem } from './menu';
import type { World } from './state';
import type { Belonging, RoomDef } from './types';
import { seenFlag } from './world';

const KEEPSAKES: readonly Belonging[] = ['boots', 'edge', 'whistle'];
const CELL_W = 15;
const CELL_H = 11;

interface PauseActions {
  resume: () => void;
  settings: () => void;
  quit: () => void;
}

export function createPauseMenu({ progress }: World, { resume, settings, quit }: PauseActions): Menu {
  const item: MenuItem = {
    label: 'Item',
    value: () => (progress.equipped ? ITEMS[progress.equipped].name : 'None'),
    adjust: (dir) => cycleItem(progress, dir),
  };
  return createMenu({ label: 'Resume', choose: resume }, item, { label: 'Settings', choose: settings }, { label: 'Save and quit', choose: quit });
}

export function drawPause(ctx: Ctx, w: World, menu: Menu): void {
  drawDither(ctx, P[0], 16);
  drawPanel(ctx, 12, 22, 232, 196);
  font.drawCentered(ctx, 'Paused', 74, 32, P.o, 2);
  drawMenu(ctx, menu, 74, 58, 46);
  drawMap(ctx, w, 180, 72);
  drawBelongings(ctx, w, 126);
  ctx.fillStyle = P.t;
  ctx.fillRect(24, 170, 208, 1);
  font.wrap(objective(w.progress), 204).forEach((line, i) => font.draw(ctx, line, 26, 177 + i * 11, P[5]));
}

/** Rooms visited so far in this area, with the current one lit. */
function drawMap(ctx: Ctx, w: World, cx: number, cy: number): void {
  const here = w.room.def;
  const area = ROOMS.filter((r) => r.area === here.area);
  const span = (axis: (r: RoomDef) => number) => [Math.min(...area.map(axis)), Math.max(...area.map(axis))];
  const [x0, x1] = span((r) => r.gx);
  const [y0, y1] = span((r) => r.gy);
  const left = Math.round(cx - ((x1 - x0 + 1) * CELL_W) / 2);
  const top = Math.round(cy - ((y1 - y0 + 1) * CELL_H) / 2);
  for (const room of area) {
    const seen = w.progress.flags.has(seenFlag(room.id));
    const [x, y] = [left + (room.gx - x0) * CELL_W, top + (room.gy - y0) * CELL_H];
    ctx.fillStyle = seen ? P[0] : P[1];
    ctx.fillRect(x, y, CELL_W, CELL_H);
    if (!seen) continue;
    ctx.fillStyle = room === here ? P.o : P.d;
    ctx.fillRect(x + 1, y + 1, CELL_W - 2, CELL_H - 2);
  }
  font.drawCentered(ctx, here.title, cx, 32, P.e);
}

function drawBelongings(ctx: Ctx, w: World, y: number): void {
  const { progress: p } = w;
  const icon = (name: string, x: number, chosen = false) => {
    ctx.fillStyle = chosen ? P.o : P[1];
    ctx.fillRect(x, y, 20, 20);
    ctx.fillStyle = P[0];
    ctx.fillRect(x + 1, y + 1, 18, 18);
    const img = sprite(name);
    drawSprite(ctx, img, x + 10 - img.w / 2, y + 10 - img.h / 2);
  };
  usableItems(p).forEach((item, i) => {
    icon(item, 26 + i * 23, item === p.equipped);
    if (item === 'caps' || item === 'tonic') font.drawCentered(ctx, String(p[item]), 36 + i * 23, y + 24, P[5]);
  });
  KEEPSAKES.filter((k) => p.owned.has(k)).forEach((k, i) => icon(k, 164 + i * 23));
  const notes = notesHeld(p);
  for (let i = 0; i < 3; i++) if (i < notes) drawSprite(ctx, sprite('note'), 168 + i * 18, y + 24);
}
