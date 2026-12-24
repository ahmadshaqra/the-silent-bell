import { describe, expect, it } from 'vitest';
import { ROOMS } from '../../src/game/maps';
import { BOSSES } from '../../src/game/types';
import { Solver } from './solver';

const gated = ROOMS.filter((room) => room.things.some((t) => t.kind === 'gate'));

/** What becomes of somebody who never finds one of the things the story depends on. Each of these plays the whole game, so they are spread over a few files that can run side by side. */
export const checkWithout = (...tools: string[]) => describe.each(tools)('without the %s', (tool) => {
  const solver = new Solver(ROOMS, { without: tool });
  const states = solver.allStates();

  it('the quest cannot be finished', () => {
    expect(states.some(({ state }) => state.has.has(BOSSES[BOSSES.length - 1]))).toBe(false);
  });

  it('nobody gets shut in by going past a gate before it is open', () => {
    const { state } = states.find(({ dead }) => dead)!;
    for (const room of gated.filter(({ id }) => state.done.has(id))) {
      const done = new Set([...state.done].filter((id) => id !== room.id));
      expect(solver.deadEnds({ ...state, done })).toEqual([]);
    }
  });
});
