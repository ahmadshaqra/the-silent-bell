import { drawDither, type Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { ITEMS } from '../data/items';
import { PALETTE as P } from '../data/palette';
import { objective } from '../data/script';
import { font, sprite } from './assets';
import { completion } from './completion';
import { drawPanel } from './dialogue';
import { drawTrophies } from './hud';
import { ECHOES, echoesFound } from './echoes';
import { cycleItem, isSupply, usableItems } from './items';
import { ROOMS } from './maps';
import { createMenu, drawMenu, type Menu, type MenuItem } from './menu';
import type { World } from './state';
import { BLADES } from './sword';
import type { Belonging, RoomDef } from './types';
import { seenFlag } from './world';

const KEPT: readonly Belonging[] = [
  'boots', 'cape', 'buckler', 'coat', 'lodestone', 'satchel', 'spin', 'lunge',
  'whistle', 'feather', 'herring', 'coal', 'honey', 'moonsilver', 'iron', 'snowbell',
];
const CELL_W = 15;
const CELL_H = 11;

interface PauseActions {
  resume: () => void;
  journal: () => void;
  settings: () => void;
  quit: () => void;
}

export function createPauseMenu({ progress }: World, { resume, journal, settings, quit }: PauseActions): Menu {
  const item: MenuItem = {
    label: 'Item',
    value: () => (progress.equipped ? ITEMS[progress.equipped].name : 'None'),
    adjust: (dir) => cycleItem(progress, dir),
  };
  return createMenu({ label: 'Resume', choose: resume }, item, { label: 'Journal', choose: journal }, { label: 'Settings', choose: settings }, { label: 'Save and quit', choose: quit });
}

export function drawPause(ctx: Ctx, w: World, menu: Menu): void {
  drawDither(ctx, P[0], 16);
  drawPanel(ctx, 12, 22, 232, 196);
  font.drawCentered(ctx, 'Paused', 74, 32, P.o, 2);
  drawMenu(ctx, menu, 74, 55, 46);
  drawMap(ctx, w, 180, 71);
  drawTrophies(ctx, w.progress, 148, 107);
  drawBelongings(ctx, w);
  ctx.fillStyle = P.t;
  ctx.fillRect(24, 171, 208, 1);
  font.wrap(objective(w.progress), 204).forEach((line, i) => font.draw(ctx, line, 26, 177 + i * 11, P[5]));
  const echoes = echoesFound(w.progress);
  if (echoes > 0) font.draw(ctx, `Echoes: ${echoes} of ${ECHOES}`, 26, 201, P.e);
  const done = `${completion(w.progress)}% done`;
  font.draw(ctx, done, 230 - font.width(done), 201, P.a);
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

/** Things for the item button on top, with their number keys, and everything that just works below. */
function drawBelongings(ctx: Ctx, { progress: p }: World): void {
  const box = (name: string, x: number, y: number, size: number, chosen = false) => {
    ctx.fillStyle = chosen ? P.o : P[1];
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = P[0];
    ctx.fillRect(x + 1, y + 1, size - 2, size - 2);
    const img = sprite(name);
    drawSprite(ctx, img, x + (size - img.w) / 2, y + (size - img.h) / 2);
  };
  usableItems(p).forEach((item, i) => {
    const x = 26 + i * 29;
    box(item, x, 125, 20, item === p.equipped);
    font.draw(ctx, String(i + 1), x - 6, 131, item === p.equipped ? P.o : P[3]);
    if (isSupply(item)) font.drawOutlined(ctx, String(p[item]), x + 15, 138, P[5], P[0]);
  });
  const blade = BLADES.filter((b) => p.owned.has(b)).at(-1);
  const kept = KEPT.filter((item) => p.owned.has(item));
  (blade ? [blade, ...kept] : kept).forEach((item, i) => box(item, 21 + i * 18, 149, 16));
}
