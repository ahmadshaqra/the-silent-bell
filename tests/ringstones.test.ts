import { describe, expect, it } from 'vitest';
import { findRoom, ROOMS } from '../src/game/maps';
import { answering, RINGSTONES, stoneBeyond, type Ringstone } from '../src/game/ringstones';
import { newProgress, noteFlag } from '../src/game/save';
import { BOSSES, DIRS, type Dir } from '../src/game/types';

describe('ringstones', () => {
  it.each(BOSSES.map((boss, i) => [boss, RINGSTONES[i]] as const))('%s: has one, in the middle of the screen its dungeon opens onto', (boss, stone) => {
    expect(ROOMS.flatMap((r) => r.things.filter((t) => t.kind === 'ringstone' && t.text === boss))).toHaveLength(1);
    const { area } = ROOMS.find((r) => !r.rules.has('echo') && r.enemies.some((e) => e.kind === boss))!;
    const doors = stone.room.things.filter((t) => t.kind === 'portal').map((t) => findRoom(t.text!).area);
    expect(doors).toEqual([area]);
    expect([7, 8]).toContain(stone.tx);
    expect(stone.ty).toBe(6);
  });

  it('answer a handbell once their piece is home, under open sky', () => {
    const progress = newProgress(0, 'meadow');
    const from = (id: string) => answering({ progress, room: { def: findRoom(id) } }).map(({ room }) => room.id);
    progress.flags.add(noteFlag('hush')).add(noteFlag('rime'));
    expect(from('meadow')).toEqual([]);
    progress.owned.add('handbell');
    expect(from('meadow')).toEqual(['ruins', 'frostgate']);
    expect(from('gatehall')).toEqual([]);
  });

  it('can all be picked on the map with the arrow keys, whichever are awake', () => {
    for (let mask = 1; mask < 1 << RINGSTONES.length; mask++) {
      const awake = RINGSTONES.filter((_, i) => mask & (1 << i));
      for (const first of awake) {
        const reached = new Set<Ringstone>([first]);
        for (const stone of reached) {
          for (const dir of Object.keys(DIRS) as Dir[]) {
            const next = stoneBeyond(awake, stone, dir);
            if (next) reached.add(next);
          }
        }
        expect(reached.size).toBe(awake.length);
      }
    }
  });
});
