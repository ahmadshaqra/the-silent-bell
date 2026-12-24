import { describe, expect, it } from 'vitest';
import { ROOMS } from '../src/game/maps';
import { RINGSTONES } from '../src/game/ringstones';
import { BOSSES } from '../src/game/types';
import { Solver } from './support/solver';
import { spotKey, type State } from './support/walk';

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
});
