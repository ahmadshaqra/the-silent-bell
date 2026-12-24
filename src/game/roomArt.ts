import { clamp } from '../engine/math';
import { createCanvas } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { TERRAIN, type Terrain } from '../data/legend';
import { THEMES } from '../data/themes';
import { sprite, tintedSprite } from './assets';
import { drawBridge, drawGrass, drawIce, drawPath, drawWater, fill, type Tile } from './groundArt';
import { drawBoards, drawChasm, drawCliff, drawCounter, drawFlagstones, drawRug, drawWall } from './stoneArt';
import { COLS, ROOM_H, ROOM_W, ROWS, type RoomDef } from './types';
import { drawBelfry } from './vista';

type Art = Terrain['art'];
type Look = (tx: number, ty: number) => Art;

/** Terrain that fills its own tile. Anything else is drawn over the room's ordinary floor. */
const FILLED: Partial<Record<Art, (t: Tile) => void>> = {
  wall: drawWall,
  cliff: drawCliff,
  bridge: drawBridge,
  ice: drawIce,
  path: drawPath,
  water: (t) => (t.theme.chasm ? drawChasm(t) : drawWater(t)),
  flags: (t) => drawFlagstones(t, t.theme.floor === 'grass'),
};

const FLOORS = { grass: drawGrass, stone: (t: Tile) => drawFlagstones(t, false), boards: drawBoards } as const;

/** Pre-renders everything in a room that never moves. */
export function bakeRoom(def: RoomDef): HTMLCanvasElement {
  const { canvas, ctx } = createCanvas(ROOM_W, ROOM_H);
  const theme = THEMES[def.theme];
  // Past the edge, scenery is assumed to continue so borders don't show at the screen edge.
  const at: Look = (tx, ty) => {
    const [cx, cy] = [clamp(tx, 0, COLS - 1), clamp(ty, 0, ROWS - 1)];
    // Doorways are set into walls, so whatever is beside them should draw as if unbroken.
    const portal = def.things.some((t) => t.kind === 'portal' && t.tx === cx && t.ty === cy);
    const { art, brittle } = TERRAIN[def.terrain[cy][portal && cx > 0 ? cx - 1 : cx]];
    // Glass comes and goes, and light can only be seen through the lens, so only what is beneath them is painted here.
    return brittle || art === 'lightway' ? 'water' : art;
  };

  eachTile((tx, ty) => {
    const tile: Tile = { ctx, x: tx * 16, y: ty * 16, tx, ty, theme, at: (dx, dy) => at(tx + dx, ty + dy) };
    const art = at(tx, ty);
    const filled = FILLED[art];
    if (filled) filled(tile);
    else FLOORS[theme.floor](tile);
    if (art === 'wall' || art === 'cliff' || art === 'water') return;
    if (['wall', 'cliff'].includes(at(tx, ty - 1))) fill(ctx, theme.floor === 'grass' ? theme.ground[1] : theme.stone[1], tile.x, tile.y, 16, 3);
    if (art === 'rug') drawRug(tile);
    if (art === 'counter') drawCounter(tile);
    if (art === 'flowers' || art === 'pillar' || art === 'fence' || art === 'shelf' || art === 'cloth') drawSprite(ctx, tintedSprite(art, def.theme), tile.x, tile.y);
  });
  stampLarge(at, 'belfry', 2, (x, y) => drawBelfry(ctx, x, y));
  stampLarge(at, 'house', 3, (x, y) => drawSprite(ctx, tintedSprite('house', def.theme), x, y));
  for (const art of ['hollowOak', 'hull'] as const) stampLarge(at, art, 3, (x, y) => drawSprite(ctx, sprite(art), x, y));
  stampLarge(
    at,
    'tree',
    2,
    (x, y) => drawSprite(ctx, tintedSprite('tree', def.theme), x, y),
    (x, y) => drawSprite(ctx, tintedSprite('bush', def.theme), x, y),
  );
  return canvas;
}

function eachTile(visit: (tx: number, ty: number) => void): void {
  for (let ty = 0; ty < ROWS; ty++) for (let tx = 0; tx < COLS; tx++) visit(tx, ty);
}

type Stamp = (x: number, y: number) => void;

/** Draws each square group of a tile as one large picture, and leftovers as the small one. */
function stampLarge(at: Look, art: Art, size: number, large: Stamp, small?: Stamp): void {
  const used = new Set<number>();
  const free = (tx: number, ty: number) => tx < COLS && ty < ROWS && at(tx, ty) === art && !used.has(ty * COLS + tx);
  const square = Array.from({ length: size * size }, (_, i) => [i % size, Math.floor(i / size)]);
  eachTile((tx, ty) => {
    if (!free(tx, ty)) return;
    if (square.every(([dx, dy]) => free(tx + dx, ty + dy))) {
      for (const [dx, dy] of square) used.add((ty + dy) * COLS + tx + dx);
      large(tx * 16, ty * 16);
    } else small?.(tx * 16, ty * 16);
  });
}
