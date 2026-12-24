import { TERRAIN } from '../../src/data/legend';
import { BOOMERANG, GRAPPLE } from '../../src/data/tuning';
import { doorstep, findRoom, hasFooting, landing, neighbour, ROOMS, START_ROOM } from '../../src/game/maps';
import { sealNeeds } from '../../src/game/interact';
import { BODY } from '../../src/game/items';
import { RESTORED, WHOLE } from '../../src/game/save';
import { createThing, isPresent, isSolid, stopsShots } from '../../src/game/things';
import { BOSSES, COLS, DIRS, isBoss, ROWS, type Belonging, type Dir, type RoomDef, type ThingDef } from '../../src/game/types';
import { blockPuzzle } from './blocks';

/** What the player has achieved. `done` holds things taken, opened or cleared, and solved rooms. */
export interface State {
  keys: Readonly<Record<string, number>>;
  /** Tools owned and bosses beaten. */
  has: ReadonlySet<string>;
  done: ReadonlySet<string>;
}

export interface Spot {
  room: RoomDef;
  x: number;
  y: number;
}

export interface Options {
  /** Tools the player is pretending not to have found. */
  without?: string;
  /** Blastcaps are only sold and found by chance, so nothing required may depend on them. */
  caps?: boolean;
}

export const FRESH: State = { keys: {}, has: new Set(), done: new Set() };

const STEPS = Object.entries(DIRS) as [Dir, { x: number; y: number }][];
const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < COLS && y < ROWS;
export const spotKey = (room: RoomDef, x: number, y: number) => `${room.id}:${x},${y}`;
const thingKey = (room: RoomDef, t: ThingDef) => spotKey(room, t.tx, t.ty);
/** How many tiles of water or empty air a dash carries, with the cape and with the windcloak. */
const leapOf = ({ has }: State) => (has.has('windcloak') ? 3 : has.has('cape') ? 2 : 0);

/** The same questions get asked about the same things a great many times, so the answers are kept. */
function remembered<K extends object, V>(work: (key: K) => V): (key: K) => V {
  const known = new WeakMap<K, V>();
  return (key) => {
    let value = known.get(key);
    if (value === undefined) known.set(key, (value = work(key)));
    return value;
  };
}

const storySoFar = remembered(({ has }: State) => ({
  flags: new Set([...(has.has('maro') ? [RESTORED] : []), ...(BODY.every((boss) => has.has(boss)) ? [WHOLE] : [])]),
  owned: has as ReadonlySet<Belonging> as Set<Belonging>,
}));
/** Whether the story has reached the point where this thing is in the room. */
const present = (t: ThingDef, s: State) => !t.when || isPresent(t, storySoFar(s));

const STAGE = ROOMS[0];
/** How a thing stands in the way before anything has been done to it. */
const untouched = remembered((t: ThingDef) => {
  const thing = createThing(STAGE, t, new Set());
  return { solid: isSolid(thing), stops: stopsShots(thing) };
});

const solvable = remembered((room: RoomDef) => blockPuzzle(room).solvable);

const cells = remembered((room: RoomDef) => {
  const all = new Array<ThingDef | undefined>(COLS * ROWS).fill(undefined);
  for (const t of room.things) all[t.ty * COLS + t.tx] = t;
  return all;
});
export const thingAt = (room: RoomDef, x: number, y: number) => cells(room)[y * COLS + x];

export class Solver {
  readonly start: Spot;

  constructor(
    private readonly rooms: readonly RoomDef[],
    private readonly options: Options = {},
  ) {
    const room = rooms.find((r) => r.id === START_ROOM)!;
    this.start = { room, ...room.spawn! };
  }

  /** Whether an object is out of the way, given what the player has done. */
  private cleared(room: RoomDef, t: ThingDef, s: State): boolean {
    if (s.done.has(thingKey(room, t))) return true;
    if (t.kind === 'gate') return s.done.has(room.id);
    if (t.kind === 'ice' || t.kind === 'bramble' || t.kind === 'creeper') return s.has.has('lantern');
    if (t.kind === 'crack') return !!this.options.caps || s.has.has('quake');
    if (t.kind === 'boulder' || t.kind === 'peg') return s.has.has('maul');
    // Pots break, and moving blocks are covered separately by `blockPuzzle`.
    return t.kind === 'pot' || t.kind === 'block' || !untouched(t).solid;
  }

  walkable(s: State, room: RoomDef, x: number, y: number): boolean {
    if (!inside(x, y) || !hasFooting(room, x, y, s.has)) return false;
    const t = thingAt(room, x, y);
    return !t || !present(t, s) || this.cleared(room, t, s);
  }

  /** Where a leap from here comes down, if there is a gap small enough to clear. */
  private leap(s: State, room: RoomDef, x: number, y: number, d: { x: number; y: number }): { x: number; y: number } | null {
    for (let i = 1; i <= leapOf(s) + 1; i++) {
      const [nx, ny] = [x + d.x * i, y + d.y * i];
      if (!inside(nx, ny)) return null;
      const { art } = TERRAIN[room.terrain[ny][nx]];
      if (hasFooting(room, nx, ny, s.has) || (art !== 'water' && art !== 'lightway')) return i > 1 ? { x: nx, y: ny } : null;
    }
    return null;
  }

  /** Tiles passed by something flying straight, up to and including the first thing that stops it. */
  private *line(s: State, room: RoomDef, x: number, y: number, d: { x: number; y: number }, range: number) {
    for (let i = 1; i * 16 <= range; i++) {
      const [nx, ny] = [x + d.x * i, y + d.y * i];
      if (!inside(nx, ny) || !TERRAIN[room.terrain[ny][nx]].fly) return;
      yield { x: nx, y: ny };
      const t = thingAt(room, nx, ny);
      if (t && untouched(t).stops && !this.cleared(room, t, s)) return;
    }
  }

  /** Everywhere the player can go in one move from here. */
  next(s: State, { room, x, y }: Spot, leaveRoom = true): Spot[] {
    const result: Spot[] = [];
    const add = (r: RoomDef, nx: number, ny: number) => this.walkable(s, r, nx, ny) && result.push({ room: r, x: nx, y: ny });
    const here = thingAt(room, x, y);
    if (leaveRoom && here?.kind === 'portal' && present(here, s)) {
      const target = this.rooms.find((r) => r.id === here.text)!;
      const step = doorstep(target, target.things.find((t) => t.kind === 'portal' && t.text === room.id)!);
      add(target, step.tx, step.ty);
    }
    for (const [dir, d] of STEPS) {
      if (inside(x + d.x, y + d.y)) add(room, x + d.x, y + d.y);
      else if (leaveRoom) {
        const beyond = neighbour(room, dir, this.rooms);
        if (beyond) add(beyond, (x + d.x + COLS) % COLS, (y + d.y + ROWS) % ROWS);
      }
      // Nobody leaps, or fires a hook, with both hands busy keeping them afloat.
      if (!TERRAIN[room.terrain[y][x]].walk && TERRAIN[room.terrain[y][x]].art === 'water') continue;
      const over = leapOf(s) > 0 && this.leap(s, room, x, y, d);
      if (over) add(room, over.x, over.y);
      const beside = inside(x + d.x, y + d.y) ? thingAt(room, x + d.x, y + d.y) : undefined;
      if (leaveRoom && beside?.kind === 'boat' && present(beside, s)) {
        const target = findRoom(beside.text!);
        const { tx, ty } = landing(target, target.things.find((t) => t.kind === 'boat' && t.text === room.id)!);
        add(target, tx, ty);
      }
      if (!s.has.has('grapple')) continue;
      const path = [...this.line(s, room, x, y, d, GRAPPLE.range)];
      const post = path.at(-1);
      if (path.length > 1 && post && thingAt(room, post.x, post.y)?.kind === 'post') add(room, post.x - d.x, post.y - d.y);
    }
    return result;
  }

  /** Every tile the player can get to. Can carry on from an earlier answer, looking again only at rooms where something has changed. */
  explore(s: State, from: Spot = this.start, leaveRoom = true, known?: { reach: Map<string, Spot>; changed: (room: RoomDef) => boolean }): Map<string, Spot> {
    const seen = new Map(known?.reach);
    const queue = [from];
    for (const spot of known?.reach.values() ?? []) if (known!.changed(spot.room)) queue.push(...this.next(s, spot, leaveRoom));
    while (queue.length > 0) {
      const spot = queue.pop()!;
      const key = spotKey(spot.room, spot.x, spot.y);
      if (seen.has(key)) continue;
      seen.set(key, spot);
      queue.push(...this.next(s, spot, leaveRoom));
    }
    return seen;
  }

  /** Screen edges the player can cross only to land inside something solid. */
  blockedEdges(s: State): string[] {
    return [...this.explore(s).values()].flatMap(({ room, x, y }) =>
      STEPS.flatMap(([dir, d]) => {
        const beyond = inside(x + d.x, y + d.y) ? undefined : neighbour(room, dir, this.rooms);
        if (!beyond) return [];
        const [nx, ny] = [(x + d.x + COLS) % COLS, (y + d.y + ROWS) % ROWS];
        return this.walkable(s, beyond, nx, ny) ? [] : [`${spotKey(room, x, y)} to ${spotKey(beyond, nx, ny)}`];
      }),
    );
  }

  /** Tiles the player can walk into but never back out of. */
  deadEnds(s: State): string[] {
    const reach = this.explore(s);
    const back = new Map<string, string[]>();
    for (const [key, spot] of reach) {
      for (const n of this.next(s, spot)) {
        const to = spotKey(n.room, n.x, n.y);
        back.set(to, [...(back.get(to) ?? []), key]);
      }
    }
    const home = new Set<string>();
    const queue = [spotKey(this.start.room, this.start.x, this.start.y)];
    while (queue.length > 0) {
      const key = queue.pop()!;
      if (home.has(key)) continue;
      home.add(key);
      queue.push(...(back.get(key) ?? []));
    }
    return [...reach.keys()].filter((key) => !home.has(key));
  }

  /** Whether some tile in `at` is beside a thing, or lined up to hit it with a tool the player has. */
  private canTouch(s: State, room: RoomDef, t: ThingDef, at: ReadonlySet<string>): boolean {
    if (STEPS.some(([, d]) => at.has(spotKey(room, t.tx + d.x, t.ty + d.y)))) return true;
    if (t.kind === 'torch' || t.kind === 'peg') return false;
    // One tile of range is kept spare, so no shot has to be perfect.
    const range = Math.max(s.has.has('boomerang') ? BOOMERANG.range - 16 : 0, s.has.has('grapple') ? GRAPPLE.range - 16 : 0);
    return STEPS.some(([, d]) => [...this.line(s, room, t.tx, t.ty, d, range)].some(({ x, y }) => at.has(spotKey(room, x, y))));
  }

  /** Whether everything that opens a room's gates can be done in one visit. */
  private canSolve(s: State, room: RoomDef, reach: ReadonlyMap<string, Spot>): boolean {
    const parts = room.things.filter((t) => ['plate', 'chime', 'torch', 'peg'].includes(t.kind));
    if (parts.length === 0 && !room.rules.has('clear')) return false;
    if (parts.some((t) => t.kind === 'torch') && !s.has.has('lantern')) return false;
    if (parts.some((t) => t.kind === 'peg') && !s.has.has('maul')) return false;
    const tried = new Set<string>();
    for (const [key, spot] of reach) {
      if (spot.room !== room || tried.has(key)) continue;
      const area = new Set(this.explore(s, spot, false).keys());
      for (const k of area) tried.add(k);
      if (parts.every((t) => (t.kind === 'plate' ? area.has(thingKey(room, t)) : this.canTouch(s, room, t, area)))) {
        return !parts.some((t) => t.kind === 'plate') || solvable(room);
      }
    }
    return false;
  }

  /** Does everything that can only help: opens chests, takes keys, solves rooms and beats bosses. */
  settle(state: State): State {
    let s = state;
    let reach = this.explore(s);
    for (;;) {
      const at = new Set(reach.keys());
      const keys: Record<string, number> = { ...s.keys };
      const has = new Set(s.has);
      const done = new Set(s.done);
      for (const room of new Set([...reach.values()].map((spot) => spot.room))) {
        for (const t of room.things) {
          const id = thingKey(room, t);
          if (done.has(id) || !present(t, s)) continue;
          const loose = t.kind === 'key' || t.kind === 'echo';
          const taken = (t.kind === 'chest' || loose) && (at.has(id) || (t.kind === 'chest' ? this.beside(room, t, at) : this.canTouch(s, room, t, at)));
          const item = loose ? t.kind : t.loot?.item;
          if (taken && item) {
            done.add(id);
            if (item === 'key') keys[room.area] = (keys[room.area] ?? 0) + 1;
            else if (item !== this.options.without) has.add(item);
          }
          if (t.kind === 'seal' && sealNeeds(room).every((boss) => has.has(boss)) && this.beside(room, t, at)) done.add(id);
        }
        if (!done.has(room.id) && this.canSolve(s, room, reach)) done.add(room.id);
        for (const e of room.enemies) if (isBoss(e.kind) && at.has(spotKey(room, e.tx, e.ty))) has.add(e.kind);
      }
      if (done.size === s.done.size && has.size === s.has.size) return s;
      // A new ability could matter anywhere. Anything else only matters in its own room, and to whoever looks in from next door.
      const touched = this.rooms.filter((room) => has.size > s.has.size || done.has(room.id) !== s.done.has(room.id) || room.things.some((t) => done.has(thingKey(room, t)) !== s.done.has(thingKey(room, t))));
      const changed = new Set(touched.flatMap((room) => [room, ...STEPS.flatMap(([dir]) => neighbour(room, dir, this.rooms) ?? [])]));
      s = { keys, has, done };
      reach = this.explore(s, this.start, true, { reach, changed: (room) => changed.has(room) });
    }
  }

  private beside(room: RoomDef, t: ThingDef, at: ReadonlySet<string>): boolean {
    return STEPS.some(([, d]) => at.has(spotKey(room, t.tx + d.x, t.ty + d.y)));
  }

  /**
   * The states that follow from spending a key. Dungeons don't share keys, so if nothing else in a
   * dungeon could ever compete for the key, opening the lock is the only thing to do with it, and
   * the order makes no difference. Every choice is followed only where there is one.
   */
  unlocks(s: State): State[] {
    const at = new Set(this.explore(s).keys());
    const open = (room: RoomDef, t: ThingDef) =>
      this.settle({ ...s, keys: { ...s.keys, [room.area]: s.keys[room.area] - 1 }, done: new Set([...s.done, thingKey(room, t)]) });
    const choices = this.locks(s).filter(({ room, t }) => s.keys[room.area] > 0 && this.beside(room, t, at));
    const forced = choices.find(({ room }) => this.rivals(s, room.area) <= s.keys[room.area]);
    return (forced ? [forced] : choices).map(({ room, t }) => open(room, t));
  }

  /** Doors that are still locked. */
  private locks(s: State): { room: RoomDef; t: ThingDef }[] {
    return this.rooms.flatMap((room) => room.things.filter((t) => t.kind === 'lock' && !s.done.has(thingKey(room, t))).map((t) => ({ room, t })));
  }

  /** How many locks in a dungeon could be reached before opening any of them, with everything else done. */
  private rivals(s: State, area: string): number {
    const mine = this.locks(s).filter(({ room }) => room.area === area);
    const done = new Set(this.rooms.flatMap((room) => [room.id, ...room.things.map((t) => thingKey(room, t))]));
    for (const { room, t } of mine) done.delete(thingKey(room, t));
    const has = new Set<string>([...BOSSES, ...this.rooms.flatMap((room) => room.things.flatMap((t) => t.loot?.item ?? []))]);
    const at = new Set(this.explore({ keys: {}, has, done }).keys());
    return mine.filter(({ room, t }) => this.beside(room, t, at)).length;
  }

  /** Every settled situation the player can reach, however they spend their keys. `dead` ones can go no further. */
  allStates(): { state: State; dead: boolean }[] {
    const found = new Map<string, { state: State; dead: boolean }>();
    const queue = [this.settle(FRESH)];
    while (queue.length > 0) {
      const state = queue.pop()!;
      const key = [...state.done].sort().join(' ');
      if (found.has(key)) continue;
      const next = this.unlocks(state);
      found.set(key, { state, dead: next.length === 0 });
      queue.push(...next);
    }
    return [...found.values()];
  }
}
