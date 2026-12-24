import { TERRAIN } from '../../src/data/legend';
import { GRAPPLE } from '../../src/data/tuning';
import { doorstep, findRoom, hasFooting, landing, neighbour, ROOMS } from '../../src/game/maps';
import { BODY } from '../../src/game/items';
import { RESTORED, WHOLE } from '../../src/game/save';
import { createThing, isPresent, isSolid, stopsShots } from '../../src/game/things';
import { COLS, DIRS, ROWS, type Belonging, type Dir, type RoomDef, type ThingDef, type ThingKind } from '../../src/game/types';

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

export const STEPS = Object.entries(DIRS) as [Dir, { x: number; y: number }][];
export const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < COLS && y < ROWS;
export const spotKey = (room: RoomDef, x: number, y: number) => `${room.id}:${x},${y}`;
export const thingKey = (room: RoomDef, t: ThingDef) => spotKey(room, t.tx, t.ty);
/** How many tiles of water or empty air a dash carries, with the cape and with the windcloak. */
const leapOf = ({ has }: State) => (has.has('windcloak') ? 3 : has.has('cape') ? 2 : 0);

/** The same questions get asked about the same things a great many times, so the answers are kept. */
export function remembered<K extends object, V>(work: (key: K) => V): (key: K) => V {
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
export const present = (t: ThingDef, s: State) => !t.when || isPresent(t, storySoFar(s));

/** Things to be broken or shoved aside, which takes both feet on the ground. */
const IN_THE_WAY: readonly (ThingKind | undefined)[] = ['pot', 'block', 'ice', 'bramble', 'creeper', 'crack', 'boulder', 'peg'];

const STAGE = ROOMS[0];
/** How a thing stands in the way before anything has been done to it. */
const untouched = remembered((t: ThingDef) => {
  const thing = createThing(STAGE, t, new Set());
  return { solid: isSolid(thing), stops: stopsShots(thing) };
});

const hasPosts = remembered((room: RoomDef) => room.things.some((t) => t.kind === 'post'));

const cells = remembered((room: RoomDef) => {
  const all = new Array<ThingDef | undefined>(COLS * ROWS).fill(undefined);
  for (const t of room.things) all[t.ty * COLS + t.tx] = t;
  return all;
});
export const thingAt = (room: RoomDef, x: number, y: number) => cells(room)[y * COLS + x];

/** Where the player can put their feet, and where they can get to from there in one move. */
export class Walker {
  constructor(
    private readonly rooms: readonly RoomDef[],
    /** Blastcaps are only sold and found by chance, so nothing required may depend on them. */
    private readonly caps: boolean,
  ) {}

  /** Whether an object is out of the way, given what the player has done. */
  private cleared(room: RoomDef, t: ThingDef, s: State): boolean {
    if (s.done.has(thingKey(room, t))) return true;
    if (t.kind === 'gate') return s.done.has(room.id);
    if (t.kind === 'ice' || t.kind === 'bramble' || t.kind === 'creeper') return s.has.has('lantern');
    if (t.kind === 'crack') return !!this.caps || s.has.has('quake');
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
  *line(s: State, room: RoomDef, x: number, y: number, d: { x: number; y: number }, range: number) {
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
    const swimming = !TERRAIN[room.terrain[y][x]].walk && TERRAIN[room.terrain[y][x]].art === 'water';
    const clear = (nx: number, ny: number) => !IN_THE_WAY.includes(thingAt(room, nx, ny)?.kind);
    for (const [dir, d] of STEPS) {
      if (inside(x + d.x, y + d.y)) {
        if (!swimming || clear(x + d.x, y + d.y)) add(room, x + d.x, y + d.y);
      } else if (leaveRoom) {
        const beyond = neighbour(room, dir, this.rooms);
        if (beyond) add(beyond, (x + d.x + COLS) % COLS, (y + d.y + ROWS) % ROWS);
      }
      // Nobody leaps, or fires a hook, with both hands busy keeping them afloat.
      if (swimming) continue;
      const over = leapOf(s) > 0 && this.leap(s, room, x, y, d);
      if (over && clear(over.x, over.y)) add(room, over.x, over.y);
      const beside = inside(x + d.x, y + d.y) ? thingAt(room, x + d.x, y + d.y) : undefined;
      if (leaveRoom && beside?.kind === 'boat' && present(beside, s)) {
        const target = findRoom(beside.text!);
        const { tx, ty } = landing(target, target.things.find((t) => t.kind === 'boat' && t.text === room.id)!);
        add(target, tx, ty);
      }
      if (!s.has.has('grapple') || !hasPosts(room)) continue;
      const path = [...this.line(s, room, x, y, d, GRAPPLE.range)];
      const post = path.at(-1);
      if (path.length > 1 && post && thingAt(room, post.x, post.y)?.kind === 'post') add(room, post.x - d.x, post.y - d.y);
    }
    return result;
  }
}
