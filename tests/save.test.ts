import { describe, expect, it } from 'vitest';
import { deserialize, newProgress, serialize } from '../src/game/save';

const known = (room: string) => room === 'meadow' || room === 'islet';

describe('saving', () => {
  it('round-trips progress', () => {
    const progress = {
      ...newProgress('islet'),
      keys: 1,
      coins: 23,
      hasBoomerang: true,
      flags: new Set(['a:chest:1,2', 'b:solved']),
      frames: 5400,
    };
    expect(deserialize(serialize(progress), known)).toEqual(progress);
  });

  it('starts fresh when there is no save', () => {
    expect(deserialize(null, known)).toBeNull();
  });

  const good = JSON.parse(serialize(newProgress('meadow')));
  it.each([
    ['broken JSON', '{"version":1,'],
    ['JSON that is not an object', 'null'],
    ['an old version', JSON.stringify({ ...good, version: 0 })],
    ['a room that no longer exists', JSON.stringify({ ...good, checkpoint: 'attic' })],
    ['a negative key count', JSON.stringify({ ...good, keys: -1 })],
    ['a missing field', JSON.stringify({ ...good, coins: undefined })],
    ['damaged flags', JSON.stringify({ ...good, flags: [1, 2] })],
  ])('rejects %s', (_, text) => {
    expect(deserialize(text, known)).toBeNull();
  });
});
