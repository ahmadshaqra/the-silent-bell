import { describe, expect, it } from 'vitest';
import { NPC_LINES } from '../src/data/script';
import { TERRAIN } from '../src/data/legend';
import { neighbour, parseMaps, ROOMS } from '../src/game/maps';
import { RINGSTONES } from '../src/game/ringstones';
import { BOSSES, COLS, ROWS, type Dir, type RoomDef } from '../src/game/types';
import { blockPuzzle } from './support/blocks';
import { Solver, spotKey, type State } from './support/solver';

const NEEDED = ['boomerang', 'grapple', 'lantern', 'maul', 'cape'];

const walkable = (r: RoomDef, tx: number, ty: number) => TERRAIN[r.terrain[ty][tx]].walk;
const EDGES: Record<Dir, { from: (i: number) => [number, number]; to: (i: number) => [number, number]; length: number }> = {
  up: { from: (i) => [i, 0], to: (i) => [i, ROWS - 1], length: COLS },
  down: { from: (i) => [i, ROWS - 1], to: (i) => [i, 0], length: COLS },
  left: { from: (i) => [0, i], to: (i) => [COLS - 1, i], length: ROWS },
  right: { from: (i) => [COLS - 1, i], to: (i) => [0, i], length: ROWS },
};

describe('map files', () => {
  it('gives every room a unique id and position', () => {
    expect(new Set(ROOMS.map((r) => r.id)).size).toBe(ROOMS.length);
    expect(new Set(ROOMS.map((r) => `${r.area} ${r.gx},${r.gy}`)).size).toBe(ROOMS.length);
  });

  it.each(ROOMS.map((r) => [r.id, r] as const))('%s: every open edge leads into the next room', (_, room) => {
    for (const [dir, { from, to, length }] of Object.entries(EDGES) as [Dir, (typeof EDGES)[Dir]][]) {
      const next = neighbour(room, dir);
      for (let i = 0; i < length; i++) {
        const [tx, ty] = from(i);
        // Stairs may sit in the outer wall; they are checked with the other portals.
        if (!walkable(room, tx, ty) || room.things.some((t) => t.kind === 'portal' && t.tx === tx && t.ty === ty)) continue;
        expect(next, `${dir} edge at ${i} is open but there is no room there`).toBeDefined();
        expect(walkable(next!, ...to(i)), `${dir} edge at ${i} is walled off in "${next!.id}"`).toBe(true);
      }
    }
  });

  it.each(ROOMS.map((r) => [r.id, r] as const))('%s: portals lead back and NPCs have lines', (_, room) => {
    for (const t of room.things) {
      if (t.kind === 'npc') expect(NPC_LINES).toHaveProperty(t.text!);
      if (t.kind !== 'portal') continue;
      const target = ROOMS.find((r) => r.id === t.text);
      expect(target, `portal to unknown room "${t.text}"`).toBeDefined();
      expect(target!.things.some((back) => back.kind === 'portal' && back.text === room.id)).toBe(true);
    }
  });
});

describe('the quest', () => {
  const solver = new Solver(ROOMS);
  const states = solver.allStates();
  const finale = BOSSES[BOSSES.length - 1];
  const finishes = ({ has }: State) => has.has(finale);

  it('can be finished however the keys are spent', () => {
    const stuck = states.filter(({ state, dead }) => dead && !finishes(state)).map(({ state }) => [...state.done]);
    expect(stuck).toEqual([]);
  });

  it('never leaves the player somewhere they cannot leave', () => {
    for (const { state } of states) {
      expect(solver.deadEnds(state)).toEqual([]);
      expect(solver.blockedEdges(state)).toEqual([]);
    }
  });

  it('puts every room, chest and echo within reach, with blastcaps', () => {
    const { state } = new Solver(ROOMS, { caps: true }).allStates().find(({ dead }) => dead)!;
    const reached = new Set([...new Solver(ROOMS, { caps: true }).explore(state).values()].map(({ room }) => room.id));
    expect(ROOMS.map((r) => r.id).filter((id) => !reached.has(id))).toEqual([]);
    const chests = ROOMS.flatMap((r) => r.things.filter((t) => t.kind === 'chest' || t.kind === 'echo').map((t) => `${r.id}:${t.tx},${t.ty}`));
    expect(chests.filter((id) => !state.done.has(id))).toEqual([]);
  });

  it('only wakes ringstones that can be walked to and from', () => {
    const start = spotKey(solver.start.room, solver.start.x, solver.start.y);
    BOSSES.forEach((boss, i) => {
      const { room, tx, ty } = RINGSTONES[i];
      const awake = states.map(({ state }) => state).filter(({ has }) => has.has(boss));
      // Owning more never closes a way, so it is enough to look at the least the player can have by then.
      const least = awake.filter(({ has }) => !awake.some((other) => other.has.size < has.size && [...other.has].every((name) => has.has(name))));
      const barest = new Map(least.map((state) => [[...state.has].sort().join(), state]));
      expect(barest.size).toBeGreaterThan(0);
      for (const state of barest.values()) {
        expect(solver.explore(state).has(spotKey(room, tx, ty)), `to ${room.id}`).toBe(true);
        expect(solver.explore(state, { room, x: tx, y: ty }).has(start), `from ${room.id}`).toBe(true);
      }
    });
  });

  it.each(NEEDED)('cannot be finished without the %s', (tool) => {
    expect(new Solver(ROOMS, { without: tool }).allStates().some(({ state }) => finishes(state))).toBe(false);
  });

  it.each(ROOMS.filter((r) => r.things.some((t) => t.kind === 'plate')).map((r) => [r.id, r] as const))(
    '%s: every plate can be covered and no block can wall the player in',
    (_, room) => expect(blockPuzzle(room)).toEqual({ solvable: true, trapped: [] }),
  );
});

describe('parseMaps', () => {
  const room = (rows: string[], header = '') =>
    ['room test', '  area a 0 0', '  theme field', '  title Test', header, 'map', ...rows].join('\n');
  const blank = Array.from({ length: ROWS }, () => '.'.repeat(COLS));

  it('splits scenery from objects', () => {
    const rows = [...blank];
    rows[2] = '.1w@~...........';
    const [def] = parseMaps(room(rows, '  1 chest coins 5'));
    expect(def.terrain[2]).toBe('....~...........');
    expect(def.things).toEqual([{ kind: 'chest', loot: { item: 'coins', amount: 5 }, tx: 1, ty: 2 }]);
    expect(def.enemies).toEqual([{ kind: 'wanderer', tx: 2, ty: 2 }]);
    expect(def.spawn).toEqual({ x: 3, y: 2 });
  });

  it('reads what things cost', () => {
    const rows = ['.12.............', ...blank.slice(1)];
    const [def] = parseMaps(room(rows, '  1 ware caps 5 for 20\n  2 ware clinker for 120 with cinder 10'));
    expect(def.things.map(({ loot, price, cost }) => ({ loot, price, cost }))).toEqual([
      { loot: { item: 'caps', amount: 5 }, price: 20, cost: undefined },
      { loot: { item: 'clinker', amount: 1 }, price: 120, cost: { item: 'cinder', amount: 10 } },
    ]);
  });

  it('points cannons', () => {
    const [def] = parseMaps(room(['#3..............', ...blank.slice(1)], '  3 cannon right'));
    expect(def.things).toEqual([{ kind: 'cannon', text: 'right', tx: 1, ty: 0 }]);
    expect(() => parseMaps(room(['3...............', ...blank.slice(1)], '  3 cannon sideways'))).toThrow('unknown object');
  });

  it('explains mistakes', () => {
    expect(() => parseMaps(room(blank.slice(1)))).toThrow('must be 16x13');
    expect(() => parseMaps(room(['?...............', ...blank.slice(1)]))).toThrow('unknown map character "?"');
    expect(() => parseMaps(room(['3...............', ...blank.slice(1)]))).toThrow('missing "3"');
  });
});
