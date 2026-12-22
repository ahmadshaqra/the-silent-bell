import { describe, expect, it } from 'vitest';
import { cornerNudge, eject, moveBox, overlaps, touchesSolid, type Rect } from '../src/engine/collision';

const grid = (...rows: string[]) => (tx: number, ty: number) => (rows[ty]?.[tx] ?? '#') === '#';
const box = (x: number, y: number, w = 10, h = 10): Rect => ({ x, y, w, h });

describe('overlaps', () => {
  it('does not count touching edges', () => {
    expect(overlaps(box(0, 0), box(10, 0))).toBe(false);
    expect(overlaps(box(0, 0), box(9, 9))).toBe(true);
  });
});

describe('moveBox', () => {
  const room = grid('#####', '#...#', '#...#', '#####');

  it('moves freely in open space', () => {
    const b = box(20, 20);
    expect(moveBox(b, 3.5, 2, room)).toEqual({ hitX: false, hitY: false });
    expect(b).toMatchObject({ x: 23.5, y: 22 });
  });

  it('stops flush against walls on every side', () => {
    const b = box(20, 20);
    expect(moveBox(b, 100, 0, room).hitX).toBe(true);
    expect(b.x).toBe(64 - 10);
    moveBox(b, -100, 0, room);
    expect(b.x).toBe(16);
    moveBox(b, 0, 100, room);
    expect(b.y).toBe(48 - 10);
    moveBox(b, 0, -100, room);
    expect(b.y).toBe(16);
  });

  it('still slides along the free axis when the other is blocked', () => {
    const b = box(16, 20);
    expect(moveBox(b, -2, 2, room)).toEqual({ hitX: true, hitY: false });
    expect(b).toMatchObject({ x: 16, y: 22 });
  });

  it('does not tunnel through a one-tile wall at high speed', () => {
    const b = box(17, 17);
    moveBox(b, 60, 0, grid('######', '#.#..#', '######'));
    expect(b.x).toBe(22);
  });

  it('handles boxes larger than a tile', () => {
    const b = box(16, 16, 28, 24);
    moveBox(b, 50, 50, grid('#####', '#...#', '#...#', '#####'));
    expect(b).toMatchObject({ x: 64 - 28, y: 48 - 24 });
  });
});

describe('cornerNudge', () => {
  // A one-tile gap in the wall at column 2.
  const gap = grid('##.##', '.....', '.....');

  it('points toward an opening the box only just missed', () => {
    expect(cornerNudge(box(28, 16), 'y', -1, gap, 7)).toBe(4);
    expect(cornerNudge(box(42, 16), 'y', -1, gap, 7)).toBe(-4);
  });

  it('does nothing when the way is clear, or the miss is too wide', () => {
    expect(cornerNudge(box(35, 16), 'y', -1, gap, 7)).toBe(0);
    expect(cornerNudge(box(20, 16), 'y', -1, gap, 7)).toBe(0);
  });
});

describe('eject', () => {
  it('moves a box stuck in a wall to free space, and leaves free boxes alone', () => {
    const room = grid('####', '#..#', '####');
    const stuck = box(10, 18);
    expect(eject(stuck, room)).toBe(true);
    expect(touchesSolid(stuck, room)).toBe(false);
    const free = box(20, 18);
    expect(eject(free, room)).toBe(false);
    expect(free).toMatchObject({ x: 20, y: 18 });
  });
});
