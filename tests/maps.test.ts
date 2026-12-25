import { describe, expect, it } from 'vitest';
import { NPC_LINES } from '../src/data/script';
import { TERRAIN } from '../src/data/legend';
import { hasFooting, landing, neighbour, parseMaps, ROOMS } from '../src/game/maps';
import { COLS, isBoss, ROWS, type Dir, type RoomDef, type ThingDef } from '../src/game/types';
import { blockPuzzle } from './support/blocks';

const walkable = (r: RoomDef, tx: number, ty: number) => TERRAIN[r.terrain[ty][tx]].walk;
/** Anywhere somebody with everything could be, swimming included. */
const passable = (r: RoomDef, tx: number, ty: number) => hasFooting(r, tx, ty, new Set(['fins', 'lens']));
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
        if (!passable(room, tx, ty) || room.things.some((t) => t.kind === 'portal' && t.tx === tx && t.ty === ty)) continue;
        // The sea can go on for ever, but a road has to lead somewhere.
        if (!next && !walkable(room, tx, ty)) continue;
        expect(next, `${dir} edge at ${i} is open but there is no room there`).toBeDefined();
        expect(passable(next!, ...to(i)), `${dir} edge at ${i} is walled off in "${next!.id}"`).toBe(true);
      }
    }
  });

  it.each(ROOMS.map((r) => [r.id, r] as const))('%s: portals lead back and NPCs have lines', (_, room) => {
    for (const t of room.things) {
      if (t.kind === 'npc') expect(NPC_LINES).toHaveProperty(t.text!);
      if (t.kind === 'boat') {
        const other = ROOMS.find((r) => r.id === t.text)!;
        const back = other.things.find((thing) => thing.kind === 'boat' && thing.text === room.id)!;
        expect(walkable(other, landing(other, back).tx, landing(other, back).ty)).toBe(true);
      }
      if (t.kind !== 'portal') continue;
      const target = ROOMS.find((r) => r.id === t.text);
      expect(target, `portal to unknown room "${t.text}"`).toBeDefined();
      expect(target!.things.some((back) => back.kind === 'portal' && back.text === room.id)).toBe(true);
    }
  });

  it('has a lock for every key', () => {
    const count = (area: string, fits: (t: ThingDef) => boolean) => ROOMS.filter((r) => r.area === area).flatMap((r) => r.things.filter(fits)).length;
    for (const area of new Set(ROOMS.map((r) => r.area))) {
      const keys = count(area, (t) => t.kind === 'key' || (t.kind === 'chest' && t.loot?.item === 'key'));
      expect(keys, area).toBe(count(area, (t) => t.kind === 'lock'));
    }
  });

  it('never has a puzzle that opens nothing', () => {
    // Torches can be there just to see by, and a boss may have uses of its own for a chime.
    const puzzles = ROOMS.filter((r) => r.things.some((t) => ['plate', 'chime', 'peg'].includes(t.kind)) && !r.enemies.some((e) => isBoss(e.kind)));
    expect(puzzles.filter((r) => !r.things.some((t) => t.kind === 'gate')).map((r) => r.id)).toEqual([]);
  });
});

describe('bad weather', () => {
  const exposed = ROOMS.filter((r) => r.rules.has('heat') || r.rules.has('cold'));

  it('never has anybody waking up in it', () => expect(exposed.filter((r) => r.spawn)).toEqual([]));

  it('stays out of doors, where a handbell can always be rung to get out of it', () => {
    expect(exposed.filter((r) => r.area !== 'overworld').map((r) => r.id)).toEqual([]);
  });

  it('has something to eat for it on sale where the weather is fine', () => {
    const sold = ROOMS.filter((r) => !exposed.includes(r)).flatMap((r) => r.things.filter((t) => t.kind === 'ware').map((t) => t.loot!.item));
    expect(sold).toContain('sherbet');
    expect(sold).toContain('broth');
  });
});

describe('block puzzles', () => {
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
    expect(() => parseMaps(room(['\\...............', ...blank.slice(1)]))).toThrow('unknown map character "\\"');
    expect(() => parseMaps(room(['3...............', ...blank.slice(1)]))).toThrow('missing "3"');
  });
});
