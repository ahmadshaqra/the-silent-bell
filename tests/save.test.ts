import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { adoptSingleSave, clearSave, deserialize, newProgress, readSave, serialize, writeSave } from '../src/game/save';
import type { Progress } from '../src/game/state';

const known = (room: string) => room === 'meadow' || room === 'islet';

describe('saving', () => {
  it('round-trips progress', () => {
    const progress: Progress = {
      slot: 1,
      checkpoint: 'islet',
      keys: { undercroft: 1, cistern: 0 },
      coins: 23,
      owned: new Set(['boomerang', 'boots', 'magpie']),
      caps: 4,
      darts: 7,
      tonic: 1,
      broth: 2,
      sherbet: 0,
      pie: 1,
      silk: 3,
      cinder: 8,
      equipped: 'caps',
      worn: 'magpie',
      maxHp: 8,
      flags: new Set(['a:chest:1,2', 'b:solved']),
      frames: 5400,
    };
    expect(deserialize(serialize(progress), 1, known)).toEqual(progress);
  });

  it('starts fresh when there is no save', () => {
    expect(deserialize(null, 0, known)).toBeNull();
  });

  it('carries over a save from the first version of the game', () => {
    const old = { version: 1, checkpoint: 'islet', keys: 1, coins: 7, hasBoomerang: true, flags: ['chasm:solved'], frames: 900 };
    expect(deserialize(JSON.stringify(old), 0, known)).toEqual({
      ...newProgress(0, 'islet'),
      keys: { undercroft: 1 },
      coins: 7,
      owned: new Set(['boomerang']),
      equipped: 'boomerang',
      flags: new Set(['chasm:solved']),
      frames: 900,
    });
    const early = deserialize(JSON.stringify({ ...old, keys: 0, hasBoomerang: false }), 0, known);
    expect(early).toMatchObject({ owned: new Set(), equipped: null });
  });

  it('dresses anyone who owned the coat before armour had to be worn', () => {
    const { silk: _, cinder: __, worn: ___, ...old } = JSON.parse(serialize(newProgress(0, 'islet')));
    const load = (owned: string[]) => deserialize(JSON.stringify({ ...old, version: 3, owned }), 0, known);
    expect(load(['boots', 'coat'])).toMatchObject({ worn: 'coat', silk: 0, cinder: 0 });
    expect(load(['boots'])).toMatchObject({ worn: null });
  });

  it('reopens a finished story, and keeps everything that was found on the way', () => {
    const { broth: _, sherbet: __, pie: ___, ...old } = JSON.parse(serialize({ ...newProgress(0, 'islet'), owned: new Set(['dawn']), coins: 300 }));
    const pieces = ['hush', 'gulp', 'rime', 'slag', 'skein'].map((boss) => `${boss}-note`);
    const load = (flags: string[]) => deserialize(JSON.stringify({ ...old, version: 4, flags }), 0, known)!;
    const done = load([...pieces, 'maro-beaten', 'maro-note', 'restored', 'steeple:seal:7,4', 'stairhush:solved', 'a:chest:1,2']);
    expect(done).toMatchObject({ checkpoint: 'meadow', coins: 300, broth: 0, owned: new Set(['dawn']) });
    expect(done.flags).toEqual(new Set([...pieces, 'a:chest:1,2', 'whole']));
    expect(load(['hush-note'])).toMatchObject({ checkpoint: 'islet', flags: new Set(['hush-note']) });
  });

  it('puts new boots on the counter where the lodestone was, and has Moth hand over the satchel for eight echoes', () => {
    const old = JSON.parse(serialize({ ...newProgress(0, 'islet'), owned: new Set(['lodestone']) }));
    const load = (owned: string[], flags: string[]) => deserialize(JSON.stringify({ ...old, version: 5, owned, flags }), 0, known)!;
    const halfway = load(['lodestone'], ['moth-4', 'moth-8', 'glassworks:ware:9,4', 'glassworks:ware:5,4']);
    expect(halfway).toMatchObject({ owned: new Set(['lodestone']), flags: new Set(['moth-4', 'glassworks:ware:5,4']) });
    const done = ['moth-4', 'moth-8', 'moth-12'];
    expect(load(['lodestone', 'satchel'], done).flags).toEqual(new Set(done));
  });

  it('never shuts the way through the Drowned Light on somebody who has already opened it', () => {
    const old = JSON.parse(serialize(newProgress(0, 'islet')));
    const load = (flags: string[]) => deserialize(JSON.stringify({ ...old, version: 6, flags }), 0, known)!.flags;
    expect(load(['lampwell:lock:7,0'])).toEqual(new Set(['lampwell:lock:7,0', 'lampwell:lock:7,2']));
    expect(load(['lampstore:chest:7,1'])).toEqual(new Set(['lampstore:chest:7,1']));
  });

  it('never puts on armour that has not been found', () => {
    const text = serialize({ ...newProgress(0, 'islet'), worn: 'warden' });
    expect(deserialize(text, 0, known)).toMatchObject({ worn: null });
  });

  const good = JSON.parse(serialize(newProgress(0, 'meadow')));
  it.each([
    ['broken JSON', '{"version":1,'],
    ['JSON that is not an object', 'null'],
    ['an unknown version', JSON.stringify({ ...good, version: 0 })],
    ['a room that no longer exists', JSON.stringify({ ...good, checkpoint: 'attic' })],
    ['a negative key count', JSON.stringify({ ...good, keys: { undercroft: -1 } })],
    ['a missing field', JSON.stringify({ ...good, coins: undefined })],
    ['damaged flags', JSON.stringify({ ...good, flags: [1, 2] })],
  ])('rejects %s', (_, text) => {
    expect(deserialize(text, 0, known)).toBeNull();
  });
});

describe('save files', () => {
  let store: Map<string, string>;
  beforeEach(() => {
    store = new Map();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, text: string) => store.set(key, text),
      removeItem: (key: string) => store.delete(key),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('keeps three files apart', () => {
    writeSave({ ...newProgress(0, 'meadow'), coins: 1 });
    writeSave({ ...newProgress(2, 'islet'), coins: 3 });
    expect([0, 1, 2].map((slot) => readSave(slot, known)?.coins)).toEqual([1, undefined, 3]);
    clearSave(0);
    expect(readSave(0, known)).toBeNull();
    expect(readSave(2, known)?.coins).toBe(3);
  });

  it('moves a save from before there were files into the first empty one', () => {
    const { slot: _, ...old } = { ...newProgress(0, 'islet'), coins: 9 };
    store.set('the-silent-bell', JSON.stringify({ ...old, version: 2, darts: undefined, owned: [], flags: [] }));
    writeSave(newProgress(0, 'meadow'));
    adoptSingleSave();
    adoptSingleSave();
    expect(readSave(1, known)?.coins).toBe(9);
    expect(readSave(2, known)).toBeNull();
    expect(store.has('the-silent-bell')).toBe(false);
  });
});
