import { clamp, hash2 } from '../engine/math';
import { createCanvas, type Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { TERRAIN, type Terrain } from '../data/legend';
import { PALETTE as P } from '../data/palette';
import { sprite } from './assets';
import { COLS, ROOM_H, ROOM_W, ROWS, type RoomDef } from './types';
import { drawBelfry } from './vista';

type Art = Terrain['art'];
type Look = (tx: number, ty: number) => Art;

/** Pre-renders everything in a room that never moves. */
export function bakeRoom(def: RoomDef): HTMLCanvasElement {
  const { canvas, ctx } = createCanvas(ROOM_W, ROOM_H);
  // Past the edge, scenery is assumed to continue so borders don't show at the screen edge.
  const at = (tx: number, ty: number): Art => {
    const [cx, cy] = [clamp(tx, 0, COLS - 1), clamp(ty, 0, ROWS - 1)];
    // Stairs are set into walls, so the wall around them should draw as if unbroken.
    if (def.things.some((t) => t.kind === 'portal' && t.tx === cx && t.ty === cy)) return 'wall';
    return TERRAIN[def.terrain[cy][cx]].art;
  };
  const crypt = def.theme === 'crypt';

  eachTile((tx, ty) => {
    const x = tx * 16;
    const y = ty * 16;
    const art = at(tx, ty);
    if (art === 'wall') return drawWall(ctx, x, y, tx, ty, at);
    if (art === 'water') return crypt ? drawChasm(ctx, x, y, tx, ty, at) : drawWater(ctx, x, y, tx, ty, at);
    if (art === 'bridge') return drawBridge(ctx, x, y, tx, ty, at);
    if (art === 'path') drawPath(ctx, x, y, tx, ty, at);
    else if (crypt || art === 'flags') drawFlagstones(ctx, x, y, tx, ty, crypt);
    else drawGrass(ctx, x, y, tx, ty);
    if (at(tx, ty - 1) === 'wall') {
      ctx.fillStyle = crypt ? P[1] : P[7];
      ctx.fillRect(x, y, 16, 3);
    }
    if (art === 'flowers' || art === 'pillar') drawSprite(ctx, sprite(art), x, y);
  });
  stampLarge(at, 'belfry', (x, y) => drawBelfry(ctx, x, y));
  stampLarge(
    at,
    'tree',
    (x, y) => drawSprite(ctx, sprite('tree'), x, y),
    (x, y) => drawSprite(ctx, sprite('bush'), x, y),
  );
  return canvas;
}

function eachTile(visit: (tx: number, ty: number) => void): void {
  for (let ty = 0; ty < ROWS; ty++) for (let tx = 0; tx < COLS; tx++) visit(tx, ty);
}

type Stamp = (x: number, y: number) => void;

/** Draws each 2x2 group of a tile as one large picture, and leftovers as the small one. */
function stampLarge(at: Look, art: Art, large: Stamp, small?: Stamp): void {
  const used = new Set<number>();
  const free = (tx: number, ty: number) => tx < COLS && ty < ROWS && at(tx, ty) === art && !used.has(ty * COLS + tx);
  eachTile((tx, ty) => {
    if (!free(tx, ty)) return;
    if (free(tx + 1, ty) && free(tx, ty + 1) && free(tx + 1, ty + 1)) {
      for (const i of [0, 1, COLS, COLS + 1]) used.add(ty * COLS + tx + i);
      large(tx * 16, ty * 16);
    } else small?.(tx * 16, ty * 16);
  });
}

function drawGrass(ctx: Ctx, x: number, y: number, tx: number, ty: number): void {
  ctx.fillStyle = P[8];
  ctx.fillRect(x, y, 16, 16);
  for (let i = 0; i < 3; i++) {
    const h = hash2(tx * 5 + i, ty * 7 + i);
    if (h > 0.55) continue;
    const gx = x + 1 + Math.floor(hash2(tx + i, ty * 3) * 11);
    const gy = y + 2 + Math.floor(hash2(tx * 3, ty + i) * 11);
    ctx.fillStyle = h < 0.3 ? P[7] : P[9];
    ctx.fillRect(gx, gy, 1, 2);
    ctx.fillRect(gx + 1, gy + 1, 1, 2);
    ctx.fillRect(gx + 2, gy, 1, 2);
  }
}

function drawPath(ctx: Ctx, x: number, y: number, tx: number, ty: number, at: Look): void {
  ctx.fillStyle = P.i;
  ctx.fillRect(x, y, 16, 16);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i ? P.h : P.j;
    ctx.fillRect(x + Math.floor(hash2(tx + i, ty) * 13), y + Math.floor(hash2(tx, ty + i * 9) * 14), 2, 1);
  }
  const edge = (dx: number, dy: number) => !['path', 'bridge', 'flags'].includes(at(tx + dx, ty + dy));
  const [up, down, left, right] = [edge(0, -1), edge(0, 1), edge(-1, 0), edge(1, 0)];
  // A ragged grass fringe, two colours deep, wherever the path meets grass.
  for (const [colour, extra] of [[P[7], 1], [P[8], 0]] as const) {
    ctx.fillStyle = colour;
    for (let i = 0; i < 16; i++) {
      const depth = 1 + extra + Math.floor(hash2(tx * 16 + i, ty * 16) * 2.4);
      const depth2 = 1 + extra + Math.floor(hash2(tx * 16, ty * 16 + i) * 2.4);
      if (up) ctx.fillRect(x + i, y, 1, depth);
      if (down) ctx.fillRect(x + i, y + 16 - depth, 1, depth);
      if (left) ctx.fillRect(x, y + i, depth2, 1);
      if (right) ctx.fillRect(x + 16 - depth2, y + i, depth2, 1);
    }
    for (let i = 0; i < 5 + extra; i++) {
      const run = 5 + extra - i;
      if (up && left) ctx.fillRect(x, y + i, run, 1);
      if (up && right) ctx.fillRect(x + 16 - run, y + i, run, 1);
      if (down && left) ctx.fillRect(x, y + 15 - i, run, 1);
      if (down && right) ctx.fillRect(x + 16 - run, y + 15 - i, run, 1);
    }
    const c = 2 + extra;
    if (!up && !left && edge(-1, -1)) ctx.fillRect(x, y, c, c);
    if (!up && !right && edge(1, -1)) ctx.fillRect(x + 16 - c, y, c, c);
    if (!down && !left && edge(-1, 1)) ctx.fillRect(x, y + 16 - c, c, c);
    if (!down && !right && edge(1, 1)) ctx.fillRect(x + 16 - c, y + 16 - c, c, c);
  }
}

function drawWater(ctx: Ctx, x: number, y: number, tx: number, ty: number, at: Look): void {
  const land = (dx: number, dy: number) => !['water', 'bridge'].includes(at(tx + dx, ty + dy));
  ctx.fillStyle = P.c;
  ctx.fillRect(x, y, 16, 16);
  // Edges run from the outside in: earth bank, dark waterline, then foam.
  const bands = [[P.g, 0, 3], [P.f, 3, 1], [P.b, 4, 2], [P.e, 6, 1]] as const;
  if (land(0, -1)) for (const [c, at0, n] of bands) fill(ctx, c, x, y + at0, 16, n);
  if (land(-1, 0)) sideLines(ctx, P.f, P.e, x, y, 'left');
  if (land(1, 0)) sideLines(ctx, P.f, P.e, x, y, 'right');
  if (land(0, 1)) {
    fill(ctx, P.f, x, y + 15, 16, 1);
    fill(ctx, P.e, x, y + 14, 16, 1);
  }
}

function drawChasm(ctx: Ctx, x: number, y: number, tx: number, ty: number, at: Look): void {
  fill(ctx, P[0], x, y, 16, 16);
  if (at(tx, ty - 1) !== 'water') {
    fill(ctx, P[3], x, y, 16, 1);
    fill(ctx, P[1], x, y + 1, 16, 9);
    for (let i = 0; i < 16; i += 4) fill(ctx, P[0], x + i + ((tx + ty) & 1) * 2, y + 4, 1, 6);
    fill(ctx, P[0], x, y + 4, 16, 1);
  }
  if (at(tx - 1, ty) !== 'water') fill(ctx, P[1], x, y, 2, 16);
  if (at(tx + 1, ty) !== 'water') fill(ctx, P[1], x + 14, y, 2, 16);
}

function drawBridge(ctx: Ctx, x: number, y: number, tx: number, ty: number, at: Look): void {
  fill(ctx, P.h, x, y, 16, 16);
  for (let i = 0; i < 16; i += 4) {
    fill(ctx, P.g, x, y + i + 3, 16, 1);
    fill(ctx, P.i, x + Math.floor(hash2(tx, ty * 4 + i) * 10), y + i, 5, 1);
  }
  for (const [side, rail] of [[-1, x], [1, x + 13]] as const) {
    if (at(tx + side, ty) !== 'water') continue;
    fill(ctx, P[0], rail, y, 3, 16);
    fill(ctx, P.i, rail + 1, y, 1, 16);
  }
}

function drawFlagstones(ctx: Ctx, x: number, y: number, tx: number, ty: number, dark: boolean): void {
  const [base, line, light] = dark ? [P[2], P[1], P[3]] : [P[3], P[2], P[4]];
  fill(ctx, base, x, y, 16, 16);
  fill(ctx, line, x, y + 15, 16, 1);
  fill(ctx, line, x + 15, y, 1, 16);
  const h = hash2(tx, ty);
  if (h < 0.25) {
    fill(ctx, line, x, y + 7, 16, 1);
    fill(ctx, line, x + 7, y, 1, 7);
  } else if (h < 0.4) for (let i = 0; i < 5; i++) fill(ctx, line, x + 4 + i, y + 5 + ((i * 3) % 4), 1, 2);
  if (h > 0.7) fill(ctx, light, x + 1, y, 5, 1);
}

function drawWall(ctx: Ctx, x: number, y: number, tx: number, ty: number, at: Look): void {
  const open = (dx: number, dy: number) => at(tx + dx, ty + dy) !== 'wall';
  if (open(0, 1)) {
    // Seen from the front: a lit ledge over courses of brick.
    fill(ctx, P[3], x, y, 16, 16);
    fill(ctx, P[4], x, y, 16, 2);
    fill(ctx, P[0], x, y + 2, 16, 1);
    for (const [row, off] of [[7, 3], [12, 11]] as const) {
      fill(ctx, P[2], x, y + row, 16, 1);
      fill(ctx, P[2], x + off, y + row - 4, 1, 4);
      fill(ctx, P[2], x + ((off + 8) & 15), y + row - 4, 1, 4);
    }
    fill(ctx, P[1], x, y + 13, 16, 2);
    fill(ctx, P[0], x, y + 15, 16, 1);
  } else {
    fill(ctx, P[1], x, y, 16, 16);
    if (hash2(tx, ty) < 0.4) {
      fill(ctx, P[2], x + 4, y + 6, 5, 1);
      fill(ctx, P[2], x + 9, y + 10, 3, 1);
    }
    if (open(0, -1)) {
      fill(ctx, P[0], x, y, 16, 1);
      fill(ctx, P[4], x, y + 1, 16, 1);
    }
  }
  if (open(-1, 0)) sideLines(ctx, P[0], P[4], x, y, 'left');
  if (open(1, 0)) sideLines(ctx, P[0], P[4], x, y, 'right');
}

/** An outer and an inner line down one side of a tile. */
function sideLines(ctx: Ctx, outer: string, inner: string, x: number, y: number, side: 'left' | 'right'): void {
  fill(ctx, outer, side === 'left' ? x : x + 15, y, 1, 16);
  fill(ctx, inner, side === 'left' ? x + 1 : x + 14, y, 1, 16);
}

function fill(ctx: Ctx, colour: string, x: number, y: number, w: number, h: number): void {
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, w, h);
}
