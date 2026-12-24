import { hash2 } from '../engine/math';
import { PALETTE as P } from '../data/palette';
import { fill, sideLines, type Tile } from './groundArt';

export function drawFlagstones({ ctx, x, y, tx, ty, theme }: Tile, sunlit: boolean): void {
  const [, joint, floor, wall, light] = theme.stone;
  const [base, line, shine] = sunlit ? [wall, floor, light] : [floor, joint, wall];
  fill(ctx, base, x, y, 16, 16);
  fill(ctx, line, x, y + 15, 16, 1);
  fill(ctx, line, x + 15, y, 1, 16);
  const h = hash2(tx, ty);
  if (h < 0.25) {
    fill(ctx, line, x, y + 7, 16, 1);
    fill(ctx, line, x + 7, y, 1, 7);
  } else if (h < 0.4) for (let i = 0; i < 5; i++) fill(ctx, line, x + 4 + i, y + 5 + ((i * 3) % 4), 1, 2);
  if (h > 0.7) fill(ctx, shine, x + 1, y, 5, 1);
}

export function drawBoards({ ctx, x, y, tx, ty, theme }: Tile): void {
  const [gap, wood, light] = theme.boards ?? [P.g, P.h, P.i];
  fill(ctx, wood, x, y, 16, 16);
  for (let i = 0; i < 2; i++) {
    fill(ctx, gap, x, y + i * 8 + 7, 16, 1);
    fill(ctx, gap, x + ((tx * 5 + (ty * 2 + i) * 7) % 16), y + i * 8, 1, 7);
    if (hash2(tx, ty * 2 + i) < 0.5) fill(ctx, light, x + 3, y + i * 8 + 2, 6, 1);
  }
}

export function drawWall(t: Tile): void {
  const { ctx, x, y, tx, ty, theme, at } = t;
  const [dark, joint, floor, wall, light] = theme.stone;
  const open = (dx: number, dy: number) => at(dx, dy) !== 'wall';
  if (open(0, 1)) {
    // Seen from the front: a lit ledge over courses of brick.
    fill(ctx, wall, x, y, 16, 16);
    fill(ctx, light, x, y, 16, 2);
    fill(ctx, dark, x, y + 2, 16, 1);
    for (const [row, off] of [[7, 3], [12, 11]] as const) {
      fill(ctx, floor, x, y + row, 16, 1);
      fill(ctx, floor, x + off, y + row - 4, 1, 4);
      fill(ctx, floor, x + ((off + 8) & 15), y + row - 4, 1, 4);
    }
    fill(ctx, joint, x, y + 13, 16, 2);
    fill(ctx, dark, x, y + 15, 16, 1);
  } else {
    fill(ctx, joint, x, y, 16, 16);
    if (hash2(tx, ty) < 0.4) {
      fill(ctx, floor, x + 4, y + 6, 5, 1);
      fill(ctx, floor, x + 9, y + 10, 3, 1);
    }
    if (open(0, -1)) {
      fill(ctx, dark, x, y, 16, 1);
      fill(ctx, light, x, y + 1, 16, 1);
    }
  }
  if (open(-1, 0)) sideLines(t, dark, light, 'left');
  if (open(1, 0)) sideLines(t, dark, light, 'right');
}

/** Natural rock: a craggy face where it drops away, a bare top elsewhere. */
const CLAY = [P.f, P.g, P.h, P.i] as const;

export function drawCliff(t: Tile): void {
  const { ctx, x, y, tx, ty, theme, at } = t;
  const [dark, shade, base, light] = theme.cliff ?? CLAY;
  const open = (dx: number, dy: number) => at(dx, dy) !== 'cliff';
  const face = open(0, 1);
  fill(ctx, face ? shade : base, x, y, 16, 16);
  if (face) {
    // Each vertical slab catches the light on its left.
    for (let i = 0; i < 4; i++) {
      const top = 3 + Math.floor(hash2(tx * 4 + i, ty) * 4);
      fill(ctx, base, x + i * 4, y + top, 2, 15 - top);
      fill(ctx, dark, x + i * 4 + 3, y + 3 + Math.floor(hash2(tx * 4 + i, ty + 9) * 5), 1, 12);
    }
    fill(ctx, light, x, y, 16, 2);
    fill(ctx, P[0], x, y + 2, 16, 1);
    fill(ctx, P[0], x, y + 15, 16, 1);
  } else {
    for (let i = 0; i < 3; i++) {
      const [px, py] = [x + Math.floor(hash2(tx + i, ty * 3) * 12), y + 2 + Math.floor(hash2(tx * 3, ty + i) * 11)];
      fill(ctx, shade, px, py + 1, 4, 1);
      fill(ctx, light, px, py, 3, 1);
    }
    if (open(0, -1)) {
      fill(ctx, P[0], x, y, 16, 1);
      fill(ctx, light, x, y + 1, 16, 1);
    }
  }
  if (open(-1, 0)) sideLines(t, P[0], light, 'left');
  if (open(1, 0)) sideLines(t, P[0], dark, 'right');
}

export function drawChasm({ ctx, x, y, tx, ty, theme, at }: Tile): void {
  const [, edge, , lip] = theme.stone;
  fill(ctx, P[0], x, y, 16, 16);
  if (at(0, -1) !== 'water') {
    fill(ctx, lip, x, y, 16, 1);
    fill(ctx, edge, x, y + 1, 16, 9);
    for (let i = 0; i < 16; i += 4) fill(ctx, P[0], x + i + ((tx + ty) & 1) * 2, y + 4, 1, 6);
    fill(ctx, P[0], x, y + 4, 16, 1);
  }
  if (at(-1, 0) !== 'water') fill(ctx, edge, x, y, 2, 16);
  if (at(1, 0) !== 'water') fill(ctx, edge, x + 14, y, 2, 16);
}

export function drawRug({ ctx, x, y, at }: Tile): void {
  fill(ctx, P.k, x, y, 16, 16);
  fill(ctx, P.l, x + 6, y + 6, 4, 4);
  const edge = (dx: number, dy: number, ex: number, ey: number, w: number, h: number) => {
    if (at(dx, dy) !== 'rug') fill(ctx, P.n, x + ex, y + ey, w, h);
  };
  edge(0, -1, 0, 1, 16, 1);
  edge(0, 1, 0, 14, 16, 1);
  edge(-1, 0, 1, 0, 1, 16);
  edge(1, 0, 14, 0, 1, 16);
}

export function drawCounter({ ctx, x, y, at }: Tile): void {
  const [left, right] = [at(-1, 0) === 'counter' ? 0 : 1, at(1, 0) === 'counter' ? 0 : 1];
  fill(ctx, P[0], x, y + 1, 16, 15);
  fill(ctx, P.i, x + left, y + 2, 16 - left - right, 6);
  fill(ctx, P.h, x + left, y + 8, 16 - left - right, 1);
  fill(ctx, P.g, x + left, y + 9, 16 - left - right, 6);
  fill(ctx, P.f, x + 7, y + 10, 1, 5);
}
