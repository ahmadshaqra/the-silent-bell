import { describe, expect, it } from 'vitest';
import { ITEMS } from '../src/data/items';
import { assignKey, defaultKeys, FIXED_KEYS, keyName, nameKeys, parseSettings } from '../src/game/settings';
import { BOUND_ACTIONS } from '../src/game/types';

describe('settings', () => {
  it('round-trips', () => {
    const settings = { ...parseSettings(null), music: 0, sound: 5, shake: false, fill: true };
    assignKey(settings.keys, 'sword', 'KeyB');
    expect(parseSettings(JSON.stringify(settings))).toEqual(settings);
  });

  it('keeps what is valid and uses defaults for the rest', () => {
    const settings = parseSettings(JSON.stringify({ music: 99, sound: 2, shake: 'no', keys: { up: 'KeyI' } }));
    expect(settings).toEqual({ ...parseSettings(null), sound: 2, keys: { ...defaultKeys(), up: 'KeyI' } });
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
    for (const code of ['KeyJ', 'ArrowUp', 'Escape', 'Digit1']) {
      const settings = { ...parseSettings(null), keys: { ...defaultKeys(), item: code } };
      expect(parseSettings(JSON.stringify(settings)).keys).toEqual(defaultKeys());
    }
  });

  it('finds a key for an action that is newer than the stored settings', () => {
    const { dash: _, ...older } = { ...defaultKeys(), mute: 'KeyL' };
    const { keys } = parseSettings(JSON.stringify({ ...parseSettings(null), keys: older }));
    expect(keys).toEqual({ ...older, dash: 'KeyF' });
  });

  it('keeps a key that was chosen when the dash was still a roll', () => {
    const { dash: _, ...older } = defaultKeys();
    const { keys } = parseSettings(JSON.stringify({ ...parseSettings(null), keys: { ...older, roll: 'KeyR' } }));
    expect(keys).toEqual({ ...older, dash: 'KeyR' });
  });

  it('lets Tab open the pack as well as Esc, and gives back whatever had Tab before', () => {
    expect([FIXED_KEYS.Escape, FIXED_KEYS.Tab]).toEqual(['pause', 'pause']);
    const keys = { ...defaultKeys(), sword: 'KeyB', item: 'Tab' };
    expect(parseSettings(JSON.stringify({ keys, version: 2 })).keys).toEqual({ ...keys, item: 'KeyK' });
  });

  it('has one key for everything a key can be chosen for', () => {
    expect(Object.keys(defaultKeys()).sort()).toEqual([...BOUND_ACTIONS].sort());
    expect(Object.values(FIXED_KEYS).filter((action) => (BOUND_ACTIONS as readonly string[]).includes(action))).toEqual([]);
  });

  it('moves talking from E to Enter for anyone who never chose E', () => {
    const keys = { ...defaultKeys(), sword: 'KeyB', interact: 'KeyE' };
    expect(parseSettings(JSON.stringify({ keys })).keys).toEqual({ ...keys, interact: 'Enter' });
    expect(parseSettings(JSON.stringify({ keys, version: 2 })).keys).toEqual(keys);
  });

  it('names the keys the player chose, in everything said about an item', () => {
    const keys = { ...defaultKeys(), dash: 'ShiftLeft' };
    expect(nameKeys('Dash with {dash}, or press {item}.', keys)).toBe('Dash with Shift Left, or press K.');
    for (const { found } of Object.values(ITEMS)) expect(nameKeys(found(1), keys)).not.toMatch(/[{}]|undefined/);
  });

  it('names keys readably', () => {
    expect(['KeyJ', 'Digit4', 'ShiftLeft', 'Space'].map(keyName)).toEqual(['J', '4', 'Shift Left', 'Space']);
  });
});
