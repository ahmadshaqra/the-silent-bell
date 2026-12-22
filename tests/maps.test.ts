import { describe, expect, it } from 'vitest';
import { NPC_LINES } from '../src/data/script';
import { TERRAIN } from '../src/data/legend';
import { neighbour, parseMaps, ROOMS } from '../src/game/maps';
import { COLS, ROWS, type Dir, type RoomDef } from '../src/game/types';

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
        if (!walkable(room, ...from(i))) continue;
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

  it('explains mistakes', () => {
    expect(() => parseMaps(room(blank.slice(1)))).toThrow('must be 16x13');
    expect(() => parseMaps(room(['?...............', ...blank.slice(1)]))).toThrow('unknown map character "?"');
    expect(() => parseMaps(room(['3...............', ...blank.slice(1)]))).toThrow('missing "3"');
  });
});
