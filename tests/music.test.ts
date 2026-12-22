import { describe, expect, it } from 'vitest';
import { SONGS } from '../src/data/music';
import { parseNotes } from '../src/engine/music';

describe('parseNotes', () => {
  it('reads pitches, lengths, accidentals, rests and drums', () => {
    const [a, rest, sharp, flat, kick] = parseNotes('a4:2 -:3 f#4 gb4 k');
    expect(a).toEqual({ tone: { from: 440 }, steps: 2 });
    expect(rest).toEqual({ tone: null, steps: 3 });
    expect(sharp.tone?.from).toBeCloseTo(369.99, 1);
    expect(flat).toEqual(sharp);
    expect(kick.tone?.to).toBeLessThan(kick.tone!.from);
  });

  it('rejects typos', () => {
    expect(() => parseNotes('h4')).toThrow('Unknown note "h4"');
  });
});

describe('songs', () => {
  it.each(Object.entries(SONGS))('%s: voices stay in step when they loop', (_, song) => {
    const lengths = song.voices.map((v) => parseNotes(v.notes).reduce((sum, n) => sum + n.steps, 0));
    const longest = Math.max(...lengths);
    for (const length of lengths) expect(longest % length, `voice lengths ${lengths}`).toBe(0);
  });
});
