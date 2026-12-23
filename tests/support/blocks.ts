import { TERRAIN } from '../../src/data/legend';
import { blockAllowed } from '../../src/game/maps';
import { createThing, isSolid } from '../../src/game/things';
import { COLS, DIRS, ROWS, type RoomDef } from '../../src/game/types';

const STEPS = Object.values(DIRS);
const index = (x: number, y: number) => y * COLS + x;

interface Verdict {
  /** Every plate can be covered. */
  solvable: boolean;
  /** Block positions that would cut the player off from the way out. */
  trapped: string[];
}

const verdicts = new Map<RoomDef, Verdict>();
/** Tries every way of shoving a room's blocks about, including slides across ice. */
export function blockPuzzle(room: RoomDef): Verdict {
  const verdict = verdicts.get(room) ?? explore(room);
  verdicts.set(room, verdict);
  return verdict;
}

function explore(room: RoomDef): Verdict {
  const start = room.things.filter((t) => t.kind === 'block').map((t) => index(t.tx, t.ty));
  const plates = room.things.filter((t) => t.kind === 'plate').map((t) => index(t.tx, t.ty));
  // Gates start shut, pots and other obstacles might not have been cleared yet.
  const fixed = new Set(
    room.things.filter((t) => t.kind !== 'block' && t.kind !== 'shutter' && isSolid(createThing(room, t, new Set()))).map((t) => index(t.tx, t.ty)),
  );
  const occupied = new Set(room.things.filter((t) => t.kind !== 'block' && t.kind !== 'plate').map((t) => index(t.tx, t.ty)));
  const open = (x: number, y: number) => x >= 0 && y >= 0 && x < COLS && y < ROWS && TERRAIN[room.terrain[y][x]].walk && !fixed.has(index(x, y));

  const flood = (blocks: number[], from: number): Set<number> => {
    const seen = new Set<number>();
    const queue = [from];
    while (queue.length > 0) {
      const at = queue.pop()!;
      const [x, y] = [at % COLS, Math.floor(at / COLS)];
      if (seen.has(at) || !open(x, y) || blocks.includes(at)) continue;
      seen.add(at);
      for (const d of STEPS) if (open(x + d.x, y + d.y)) queue.push(index(x + d.x, y + d.y));
    }
    return seen;
  };

  /** Where a block ends up when shoved, or null if it won't budge. */
  const shove = (blocks: number[], from: number, d: { x: number; y: number }): number | null => {
    let [x, y] = [from % COLS, Math.floor(from / COLS)];
    const free = (nx: number, ny: number) => {
      const i = index(nx, ny);
      return blockAllowed(nx, ny) && open(nx, ny) && !occupied.has(i) && !blocks.includes(i);
    };
    if (!free(x + d.x, y + d.y)) return null;
    do {
      x += d.x;
      y += d.y;
    } while (TERRAIN[room.terrain[y][x]].slick && free(x + d.x, y + d.y));
    return index(x, y);
  };

  const doorways: number[] = [];
  for (let i = 0; i < COLS * ROWS; i++) {
    const [x, y] = [i % COLS, Math.floor(i / COLS)];
    if ((x === 0 || y === 0 || x === COLS - 1 || y === ROWS - 1) && open(x, y)) doorways.push(i);
  }
  const result: Verdict = { solvable: false, trapped: [] };
  const visited = new Set<string>();
  const queue = doorways.slice(0, 1).map((player) => ({ blocks: start, player }));
  while (queue.length > 0) {
    const { blocks, player } = queue.pop()!;
    if (plates.every((p) => blocks.includes(p))) {
      result.solvable = true;
      continue;
    }
    const region = flood(blocks, player);
    const id = `${[...blocks].sort((a, b) => a - b)}|${Math.min(...region)}`;
    if (visited.has(id)) continue;
    visited.add(id);
    if (!doorways.some((d) => region.has(d))) result.trapped.push(id);
    blocks.forEach((from, i) => {
      for (const d of STEPS) {
        const [px, py] = [(from % COLS) - d.x, Math.floor(from / COLS) - d.y];
        if (!region.has(index(px, py))) continue;
        const to = shove(blocks, from, d);
        if (to !== null) queue.push({ blocks: blocks.map((b, j) => (j === i ? to : b)), player: from });
      }
    });
  }
  return result;
}
