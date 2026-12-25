import type { Ctx } from '../../engine/renderer';
import { drawSprite } from '../../engine/sprites';
import { TERRAIN } from '../../data/legend';
import { PALETTE as P } from '../../data/palette';
import { objective } from '../../data/script';
import { THEMES } from '../../data/themes';
import { font, sprite } from '../assets';
import { completion } from '../completion';
import { ECHOES, echoesFound } from '../echoes';
import { drawTrophies } from '../hud';
import { findRoom, ROOMS, terrainAt } from '../maps';
import { nudged } from '../menu';
import { answering, stoneBeyond, type Ringstone } from '../ringstones';
import { suitOf } from '../playerArt';
import { nameKeys } from '../settings';
import type { Progress, World } from '../state';
import { isPresent } from '../things';
import { DIRS, isBoss, isStoryBoss, type Dir, type RoomDef, type ThingDef, type ThingKind } from '../types';
import { seenFlag } from '../world';
import type { Page, Turn } from './index';

/** The most room the map can take up, and the largest a screen is drawn on it. */
const AREA = { cx: 128, cy: 104, w: 222, h: 96 };
const CELL = { w: 32, h: 20 };

/** Where everything is, and what to do about it. With the handbell, it is also where to choose a ringstone to ring for. */
export function createMap(w: World, turn: Turn, close: () => void): Page {
  const { input, progress } = w;
  const stones = answering(w);
  let chosen: Ringstone | undefined = stones.at(-1);
  let time = 0;

  function choose(from: Ringstone): void {
    for (const dir of Object.keys(DIRS) as Dir[]) {
      if (!nudged(input, dir)) continue;
      const next = stoneBeyond(stones, from, dir);
      // Going off the side turns the page.
      if (!next) return DIRS[dir].x === 0 ? undefined : turn(DIRS[dir].x);
      chosen = next;
      return w.sfx('blip');
    }
    if (!input.consume('interact') && !input.consume('sword') && !input.consume('item')) return;
    w.calling = from;
    close();
  }

  return {
    title: 'Map',
    usesSideways: stones.length > 0,
    update() {
      time++;
      if (chosen) choose(chosen);
    },
    draw(ctx) {
      if (chosen) {
        font.draw(ctx, chosen.room.title, 20, 43, P.o);
        const ring = nameKeys('{interact}: ring the handbell', w.settings.keys);
        font.draw(ctx, ring, 236 - font.width(ring), 43, P.e);
      } else font.drawCentered(ctx, w.room.def.title, AREA.cx, 43, P.e);
      drawRooms(ctx, w, time, stones, chosen);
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
function drawRooms(ctx: Ctx, w: World, time: number, stones: readonly Ringstone[], chosen?: Ringstone): void {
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
    const awake = stones.some((s) => s.room === room);
    const seen = awake || w.progress.flags.has(seenFlag(room.id));
    const [x, y] = [left + (room.gx - x0) * cellW, top + (room.gy - y0) * cellH];
    box(seen ? P[0] : P[1], x, y, cellW, cellH);
    if (!seen) continue;
    const { floor, ground, stone } = THEMES[room.theme];
    const [base, dark, light] = floor === 'grass' ? ground : [stone[2], stone[1], stone[3]];
    box(base, x + 1, y + 1, cellW - 2, cellH - 2);
    for (const [fx, fy, colour] of [[4, 4, dark], [cellW - 9, 3, light], [cellW - 7, cellH - 5, dark], [7, cellH - 4, light]] as const) box(colour, x + fx, y + fy, 3, 1);
    let at = x + 2;
    for (const mark of here.area === 'overworld' ? marksOn(room, w.progress, awake) : []) {
      const img = sprite(mark);
      drawSprite(ctx, img, at, y + (cellH - img.h) / 2);
      at += img.w;
    }
    if (room === chosen?.room && (time >> 3) % 4 !== 3) frame(ctx, x, y, cellW, cellH);
    if (room !== here) continue;
    // Fenn's head marks the screen is on.
    const img = sprite(`${suitOf(w.progress)}Down0`);
    ctx.drawImage(img.normal, 2, img.h - 15, 12, 10, x + cellW - 13, y + cellH / 2 - 5 - ((time >> 4) & 1), 12, 10);
  }
}

/** Whether a way in leads to one of the dungeons that nobody has to visit. */
function hidesGuardian(portal: ThingDef): boolean {
  const { area } = findRoom(portal.text!);
  return ROOMS.some((r) => r.area === area && r.enemies.some((e) => isBoss(e.kind) && !isStoryBoss(e.kind)));
}

/** What is worth finding again on a screen. Only a story dungeon gets a door, with a light in it if its ringstone would answer. */
function marksOn(room: RoomDef, progress: Progress, awake: boolean): string[] {
  const has = (kind: ThingKind) => room.things.some((t) => t.kind === kind && isPresent(t, progress));
  const portals = room.things.filter((t) => t.kind === 'portal');
  const houses = portals.filter((t) => terrainAt(room, t.tx, t.ty - 1)?.art === 'house').length;
  const bell = [...room.terrain.join('')].some((ch) => TERRAIN[ch].art === 'belfry');
  return [
    has('ringstone') && (awake ? 'markDoorLit' : 'markDoor'),
    bell && 'markBell',
    portals.some(hidesGuardian) && 'markSkull',
    houses > 0 && (houses > 1 ? 'markVillage' : 'markHouse'),
    has('ware') && 'markStall',
    has('boat') && 'markBoat',
  ].filter((mark) => mark !== false);
}

/** Goes round the edge of the chosen screen. */
function frame(ctx: Ctx, x: number, y: number, w: number, h: number): void {
  ctx.fillStyle = P[5];
  for (const [fx, fy, fw, fh] of [[x, y, w, 2], [x, y + h - 2, w, 2], [x, y, 2, h], [x + w - 2, y, 2, h]] as const) ctx.fillRect(fx, fy, fw, fh);
}
