import { hash2 } from '../engine/math';
import type { Ctx } from '../engine/renderer';
import type { Terrain } from '../data/legend';
import { PALETTE as P } from '../data/palette';
import type { Theme } from '../data/themes';

/** One tile being painted. `at` looks up neighbouring terrain by offset. */
export interface Tile {
  ctx: Ctx;
  x: number;
  y: number;
  tx: number;
  ty: number;
  theme: Theme;
  at: (dx: number, dy: number) => Terrain['art'];
}

export function fill(ctx: Ctx, colour: string, x: number, y: number, w: number, h: number): void {
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, w, h);
}

/** An outer and an inner line down one side of a tile. */
export function sideLines({ ctx, x, y }: Tile, outer: string, inner: string, side: 'left' | 'right'): void {
  fill(ctx, outer, side === 'left' ? x : x + 15, y, 1, 16);
  fill(ctx, inner, side === 'left' ? x + 1 : x + 14, y, 1, 16);
}

export function drawGrass({ ctx, x, y, tx, ty, theme }: Tile): void {
  const [base, dark, light] = theme.ground;
  fill(ctx, base, x, y, 16, 16);
  for (let i = 0; i < 3; i++) {
    const h = hash2(tx * 5 + i, ty * 7 + i);
    if (h > 0.55) continue;
    const gx = x + 1 + Math.floor(hash2(tx + i, ty * 3) * 11);
    const gy = y + 2 + Math.floor(hash2(tx * 3, ty + i) * 11);
    ctx.fillStyle = h < 0.3 ? dark : light;
    ctx.fillRect(gx, gy, 1, 2);
    ctx.fillRect(gx + 1, gy + 1, 1, 2);
    ctx.fillRect(gx + 2, gy, 1, 2);
  }
}

export function drawPath({ ctx, x, y, tx, ty, theme, at }: Tile): void {
  fill(ctx, P.i, x, y, 16, 16);
  for (let i = 0; i < 3; i++) {
    fill(ctx, i ? P.h : P.j, x + Math.floor(hash2(tx + i, ty) * 13), y + Math.floor(hash2(tx, ty + i * 9) * 14), 2, 1);
  }
  const edge = (dx: number, dy: number) => !['path', 'bridge', 'flags', 'house'].includes(at(dx, dy));
  const [up, down, left, right] = [edge(0, -1), edge(0, 1), edge(-1, 0), edge(1, 0)];
  // A ragged grass fringe, two colours deep, wherever the path meets grass.
  for (const [colour, extra] of [[theme.ground[1], 1], [theme.ground[0], 0]] as const) {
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

export function drawWater(t: Tile): void {
  const { ctx, x, y, theme, at } = t;
  const [deep, surface, , foam] = theme.water;
  // Earth banks outdoors, stone ones inside.
  const [bank, edge] = theme.floor === 'grass' ? [P.g, P.f] : [theme.stone[3], theme.stone[0]];
  const land = (dx: number, dy: number) => !['water', 'bridge'].includes(at(dx, dy));
  fill(ctx, surface, x, y, 16, 16);
  // Edges run from the outside in: bank, dark waterline, then foam.
  const bands = [[bank, 0, 3], [edge, 3, 1], [deep, 4, 2], [foam, 6, 1]] as const;
  if (land(0, -1)) for (const [c, from, n] of bands) fill(ctx, c, x, y + from, 16, n);
  if (land(-1, 0)) sideLines(t, edge, foam, 'left');
  if (land(1, 0)) sideLines(t, edge, foam, 'right');
  if (land(0, 1)) {
    fill(ctx, edge, x, y + 15, 16, 1);
    fill(ctx, foam, x, y + 14, 16, 1);
  }
}

export function drawBridge({ ctx, x, y, tx, ty, at }: Tile): void {
  // Planks run across the way you walk.
  const across = at(0, -1) === 'water' || at(0, 1) === 'water';
  const plank = (colour: string, along: number, side: number, thick: number, long: number) =>
    across ? fill(ctx, colour, x + along, y + side, thick, long) : fill(ctx, colour, x + side, y + along, long, thick);
  fill(ctx, P.h, x, y, 16, 16);
  for (let i = 0; i < 16; i += 4) {
    plank(P.g, i + 3, 0, 1, 16);
    plank(P.i, i, Math.floor(hash2(tx, ty * 4 + i) * 10), 1, 5);
  }
  for (const [side, rail] of [[-1, 0], [1, 13]] as const) {
    if (at(across ? 0 : side, across ? side : 0) !== 'water') continue;
    if (across) {
      fill(ctx, P[0], x, y + rail, 16, 3);
      fill(ctx, P.i, x, y + rail + 1, 16, 1);
    } else {
      fill(ctx, P[0], x + rail, y, 3, 16);
      fill(ctx, P.i, x + rail + 1, y, 1, 16);
    }
  }
}

export function drawIce(t: Tile): void {
  const { ctx, x, y, tx, ty, at } = t;
  fill(ctx, P.e, x, y, 16, 16);
  // Long glints that line up from tile to tile.
  for (let i = 0; i < 16; i++) {
    const band = (tx * 16 + i + (ty * 16 + 15 - i)) % 48;
    if (band < 3) fill(ctx, P[5], x + i, y + 15 - i, band === 1 ? 2 : 1, 1);
  }
  if (hash2(tx, ty) < 0.3) for (let i = 0; i < 5; i++) fill(ctx, P.d, x + 3 + i * 2, y + 5 + ((i * 5) % 4), 2, 1);
  if (at(0, -1) !== 'ice') fill(ctx, P.d, x, y, 16, 1);
  if (at(0, 1) !== 'ice') fill(ctx, P.d, x, y + 15, 16, 1);
  if (at(-1, 0) !== 'ice') fill(ctx, P.d, x, y, 1, 16);
  if (at(1, 0) !== 'ice') fill(ctx, P.d, x + 15, y, 1, 16);
}
