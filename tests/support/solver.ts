import { TERRAIN } from '../../src/data/legend';
import { BOOMERANG } from '../../src/data/tuning';
import { blockAllowed, leadsDown, neighbour } from '../../src/game/maps';
import { COLS, DIRS, ROWS, type Dir, type RoomDef, type ThingDef } from '../../src/game/types';

/** What the player has achieved so far. `done` holds opened chests and locks, taken keys and solved rooms. */
export interface State {
  keys: number;
  boomerang: boolean;
  done: ReadonlySet<string>;
}

const STEPS = Object.entries(DIRS) as [Dir, { x: number; y: number }][];
const tileKey = (room: RoomDef, x: number, y: number) => `${room.id}:${x},${y}`;
const thingKey = (room: RoomDef, t: ThingDef) => tileKey(room, t.tx, t.ty);
const thingAt = (room: RoomDef, x: number, y: number) => room.things.find((t) => t.tx === x && t.ty === y);
const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < COLS && y < ROWS;
export const stateKey = (s: State) => `${s.keys}|${s.boomerang}|${[...s.done].sort().join(' ')}`;

function walkable(room: RoomDef, x: number, y: number, done: ReadonlySet<string>): boolean {
  if (!TERRAIN[room.terrain[y][x]].walk) return false;
  const t = thingAt(room, x, y);
  if (!t) return true;
  if (t.kind === 'lock') return done.has(thingKey(room, t));
  if (t.kind === 'gate') return done.has(room.id);
  // Pots break, and blocks are covered separately by `blockPuzzle`.
  return !['sign', 'npc', 'chest', 'chime'].includes(t.kind);
}

/** Every tile the player can walk to, across rooms and stairs. */
export function explore(rooms: readonly RoomDef[], start: RoomDef, state: State): Map<string, [RoomDef, number, number]> {
  const seen = new Map<string, [RoomDef, number, number]>();
  const queue: [RoomDef, number, number][] = [[start, start.spawn!.x, start.spawn!.y]];
  while (queue.length > 0) {
    const [room, x, y] = queue.pop()!;
    if (seen.has(tileKey(room, x, y)) || !walkable(room, x, y, state.done)) continue;
    seen.set(tileKey(room, x, y), [room, x, y]);
    const here = thingAt(room, x, y);
    if (here?.kind === 'portal') {
      const target = rooms.find((r) => r.id === here.text)!;
      const back = target.things.find((t) => t.kind === 'portal' && t.text === room.id)!;
      queue.push([target, back.tx, back.ty + (leadsDown(back) ? 1 : -1)]);
    }
    for (const [dir, d] of STEPS) {
      const [nx, ny] = [x + d.x, y + d.y];
      if (inside(nx, ny)) queue.push([room, nx, ny]);
      else {
        const next = neighbour(room, dir, rooms);
        if (next) queue.push([next, (nx + COLS) % COLS, (ny + ROWS) % ROWS]);
      }
    }
  }
  return seen;
}

/** Everything the player could do next from here, as the states that would result. */
export function choices(rooms: readonly RoomDef[], start: RoomDef, state: State): State[] {
  const reach = explore(rooms, start, state);
  const at = (room: RoomDef, x: number, y: number) => reach.has(tileKey(room, x, y));
  const beside = (room: RoomDef, t: ThingDef) => STEPS.some(([, d]) => at(room, t.tx + d.x, t.ty + d.y));
  const inThrow = (room: RoomDef, t: ThingDef) => state.boomerang && canThrowTo(room, t, (x, y) => at(room, x, y));
  const after = (id: string, change: Partial<State> = {}): State => ({ ...state, ...change, done: new Set([...state.done, id]) });

  const results: State[] = [];
  for (const room of rooms) {
    for (const t of room.things) {
      const id = thingKey(room, t);
      if (state.done.has(id)) continue;
      if (t.kind === 'chest' && beside(room, t)) {
        const { item } = t.loot!;
        results.push(after(id, { keys: state.keys + (item === 'key' ? 1 : 0), boomerang: state.boomerang || item === 'boomerang' }));
      } else if (t.kind === 'lock' && state.keys > 0 && beside(room, t)) results.push(after(id, { keys: state.keys - 1 }));
      else if (t.kind === 'key' && (at(room, t.tx, t.ty) || inThrow(room, t))) results.push(after(id, { keys: state.keys + 1 }));
      else if (state.done.has(room.id)) continue;
      else if (t.kind === 'chime' && (beside(room, t) || inThrow(room, t))) results.push(after(room.id));
      else if (t.kind === 'plate' && at(room, t.tx, t.ty) && blockPuzzle(room).solvable) results.push(after(room.id));
    }
  }
  return results;
}

/** Whether some reachable tile has a straight, clear throw to a target. One tile of range is kept spare. */
function canThrowTo(room: RoomDef, t: ThingDef, reachable: (x: number, y: number) => boolean): boolean {
  return STEPS.some(([, d]) => {
    for (let i = 1; i < BOOMERANG.range / 16; i++) {
      const [x, y] = [t.tx + d.x * i, t.ty + d.y * i];
      if (!inside(x, y) || !TERRAIN[room.terrain[y][x]].fly) return false;
      if (reachable(x, y)) return true;
    }
    return false;
  });
}

/**
 * Tries every way of shoving a room's block about. `solvable` means it can reach the plate;
 * `trapped` lists block positions that would leave the player unable to walk to an exit.
 */
export function blockPuzzle(room: RoomDef): { solvable: boolean; trapped: string[] } {
  const block = room.things.find((t) => t.kind === 'block')!;
  const plate = room.things.find((t) => t.kind === 'plate')!;
  const edge = (x: number, y: number) => x === 0 || y === 0 || x === COLS - 1 || y === ROWS - 1;
  const open = (x: number, y: number) =>
    inside(x, y) && TERRAIN[room.terrain[y][x]].walk && !['sign', 'chest', 'chime', 'gate', 'lock', 'pot'].includes(thingAt(room, x, y)?.kind ?? '');

  const flood = (bx: number, by: number, sx: number, sy: number) => {
    const seen = new Set<string>();
    const queue = [[sx, sy]];
    while (queue.length > 0) {
      const [x, y] = queue.pop()!;
      if (seen.has(`${x},${y}`) || !open(x, y) || (x === bx && y === by)) continue;
      seen.add(`${x},${y}`);
      for (const [, d] of STEPS) queue.push([x + d.x, y + d.y]);
    }
    return seen;
  };

  const doorway = room.terrain.flatMap((row, y) => [...row].map((_, x) => [x, y])).find(([x, y]) => edge(x, y) && open(x, y))!;
  const result = { solvable: false, trapped: [] as string[] };
  const visited = new Set<string>();
  const queue = [{ bx: block.tx, by: block.ty, px: doorway[0], py: doorway[1] }];
  while (queue.length > 0) {
    const { bx, by, px, py } = queue.pop()!;
    if (bx === plate.tx && by === plate.ty) {
      result.solvable = true;
      continue;
    }
    const region = flood(bx, by, px, py);
    const id = `${bx},${by} ${[...region].sort()[0]}`;
    if (visited.has(id)) continue;
    visited.add(id);
    if (!region.has(doorway.join())) result.trapped.push(`${bx},${by}`);
    for (const [, d] of STEPS) {
      const [tx, ty] = [bx + d.x, by + d.y];
      const there = thingAt(room, tx, ty);
      const free = open(tx, ty) && blockAllowed(tx, ty) && (!there || there.kind === 'plate' || there === block);
      if (free && region.has(`${bx - d.x},${by - d.y}`)) queue.push({ bx: tx, by: ty, px: bx, py: by });
    }
  }
  return result;
}
