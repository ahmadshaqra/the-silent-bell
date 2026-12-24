import { describe, expect, it } from 'vitest';
import { FOLK_LINES } from '../src/data/folk';
import { ITEMS } from '../src/data/items';
import { KEEPSAKES } from '../src/data/keepsakes';
import { completion } from '../src/game/completion';
import { ECHOES } from '../src/game/echoes';
import { ROOMS } from '../src/game/maps';
import { newProgress } from '../src/game/save';
import type { Progress } from '../src/game/state';
import { isPresent } from '../src/game/things';
import { BOSSES, GUARDIANS, type Belonging } from '../src/game/types';

const things = ROOMS.flatMap((r) => r.things.map((t) => ({ t, flag: `${r.id}:${t.kind}:${t.tx},${t.ty}` })));
const wares = things.filter(({ t }) => t.kind === 'ware');
const selling = (item: string) => wares.find(({ t }) => t.loot!.item === item)!;

/** Somebody who has done everything there is to do. */
const finished = (): Progress => ({
  ...newProgress(0, 'meadow'),
  owned: new Set(Object.keys(ITEMS).filter((item) => !(item in KEEPSAKES)) as Belonging[]),
  flags: new Set([
    ...things.map(({ flag }) => flag),
    ...[...BOSSES, ...GUARDIANS].flatMap((boss) => [`${boss}-beaten`, `${boss}-note`]),
    ...['restored', 'whole', 'nettie-thanked', 'linn-flower', `moth-${ECHOES}`],
  ]),
});

describe('finishing everything', () => {
  it('goes from nothing to all of it', () => {
    expect(completion(newProgress(0, 'meadow'))).toBe(0);
    expect(completion(finished())).toBe(100);
  });

  it('never depends on having bought something before it stopped being sold', () => {
    const fleeting = wares.filter(({ t }) => t.when?.startsWith('!'));
    expect(fleeting.map(({ t }) => t.loot!.item)).toEqual(['boots']);
    for (const { t, flag } of fleeting) {
      const p = finished();
      p.flags.delete(flag);
      p.owned.delete(t.loot!.item as Belonging);
      expect(isPresent(t, p)).toBe(false);
      expect(completion(p)).toBe(100);
    }
  });

  it('still counts anything that is on sale and has not been bought', () => {
    const p = finished();
    p.owned.delete('windboots');
    p.flags.delete(selling('boots').flag);
    expect(completion(p)).toBe(99);
  });

  it('counts the quickglass boots', () => {
    const p = finished();
    p.flags.delete(selling('glassboots').flag);
    expect(completion(p)).toBe(99);
  });
});

describe('boots', () => {
  const offered = (...owned: Belonging[]) =>
    ['boots', 'glassboots'].filter((item) => isPresent(selling(item).t, { flags: new Set(), owned: new Set(owned) }));

  it('are sold in order, and never slower than the pair already worn', () => {
    expect(offered()).toEqual(['boots']);
    expect(offered('boots')).toEqual(['boots']);
    expect(offered('windboots')).toEqual(['glassboots']);
    expect(offered('boots', 'windboots')).toEqual(['glassboots']);
    expect(offered('windboots', 'glassboots')).toEqual(['glassboots']);
  });
});

describe('Moth', () => {
  const echoes = things.filter(({ t }) => t.kind === 'echo').map(({ flag }) => flag);
  const gift = (count: number, given: number[], ...owned: Belonging[]) =>
    FOLK_LINES.moth({ ...newProgress(0, 'meadow'), owned: new Set(owned), flags: new Set([...echoes.slice(0, count), ...given.map((at) => `moth-${at}`)]) }).give;

  it('gives coins, then the satchel, then the lodestone', () => {
    expect(gift(3, [])).toBeUndefined();
    expect(gift(4, [])).toEqual({ item: 'coins', amount: 40 });
    expect(gift(7, [4])).toBeUndefined();
    expect(gift(8, [4])).toEqual({ item: 'satchel', amount: 1 });
    expect(gift(11, [4, 8])).toBeUndefined();
    expect(gift(12, [4, 8])).toEqual({ item: 'lodestone', amount: 1 });
    expect(gift(12, [4, 8, 12])).toBeUndefined();
  });

  it('does not give a second lodestone to anyone who had one from before', () => {
    expect(gift(12, [4, 8], 'lodestone')).toEqual({ item: 'coins', amount: 80 });
  });
});
