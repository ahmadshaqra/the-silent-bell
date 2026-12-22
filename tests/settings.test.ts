import { describe, expect, it } from 'vitest';
import { assignKey, defaultKeys, keyName, parseSettings } from '../src/game/settings';

describe('settings', () => {
  it('round-trips', () => {
    const settings = { ...parseSettings(null), music: 0, sound: 5, shake: false, fill: true };
    assignKey(settings.keys, 'sword', 'Space');
    expect(parseSettings(JSON.stringify(settings))).toEqual(settings);
  });

  it('keeps what is valid and uses defaults for the rest', () => {
    const settings = parseSettings(JSON.stringify({ music: 99, sound: 2, shake: 'no', keys: { up: 'KeyI' } }));
    expect(settings).toEqual({ ...parseSettings(null), sound: 2 });
    expect(parseSettings('nonsense')).toEqual(parseSettings(null));
  });

  it('swaps keys rather than leaving an action without one', () => {
    const keys = defaultKeys();
    assignKey(keys, 'sword', 'KeyK');
    expect(keys.sword).toBe('KeyK');
    expect(keys.item).toBe('KeyJ');
    expect(new Set(Object.values(keys)).size).toBe(Object.keys(keys).length);
  });

  it('refuses stored keys that clash with each other or with the fixed ones', () => {
    for (const code of ['KeyJ', 'Enter']) {
      const settings = { ...parseSettings(null), keys: { ...defaultKeys(), item: code } };
      expect(parseSettings(JSON.stringify(settings)).keys).toEqual(defaultKeys());
    }
  });

  it('names keys readably', () => {
    expect(['KeyJ', 'Digit4', 'ShiftLeft', 'Space'].map(keyName)).toEqual(['J', '4', 'Shift Left', 'Space']);
  });
});
