import { attempt } from './save';
import { BOUND_ACTIONS, SLOT_KEYS, type Action, type BoundAction } from './types';

/** Keys that can't be given to anything else. The arrows only steer menus, and Fenn takes no notice of them. */
export const FIXED_KEYS: Readonly<Record<string, Action>> = {
  ArrowUp: 'menu:up',
  ArrowDown: 'menu:down',
  ArrowLeft: 'menu:left',
  ArrowRight: 'menu:right',
  Escape: 'pause',
  // Browsers keep Esc for leaving fullscreen, so the pack needs another way in.
  Tab: 'pause',
  ...Object.fromEntries(SLOT_KEYS.map((slot, i) => [`Digit${(i + 1) % 10}`, slot])),
};

export interface Settings {
  /** Volumes run from 0 to MAX_VOLUME. */
  music: number;
  sound: number;
  /** Index into TEXT_SPEEDS. */
  text: number;
  shake: boolean;
  /** Stretch to fill the window instead of whole-number scaling. */
  fill: boolean;
  keys: Record<BoundAction, string>;
}

export const MAX_VOLUME = 5;
export const TEXT_SPEEDS = ['Slow', 'Normal', 'Fast'] as const;

export const defaultKeys = (): Settings['keys'] => ({
  up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD',
  sword: 'KeyJ', item: 'KeyK', swap: 'KeyQ', dash: 'KeyL', interact: 'Enter', mute: 'KeyM',
});

const defaults = (): Settings => ({ music: 3, sound: 4, text: 1, shake: true, fill: false, keys: defaultKeys() });

/** Gives an action a new key. If another action had it, the two swap, so nothing is left without one. */
export function assignKey(keys: Settings['keys'], action: BoundAction, code: string): void {
  const other = BOUND_ACTIONS.find((a) => keys[a] === code);
  if (other) keys[other] = keys[action];
  keys[action] = code;
}

const VERSION = 2;

/** Takes whatever is valid from stored settings and uses defaults for the rest. */
export function parseSettings(text: string | null): Settings {
  const settings = defaults();
  const data = attempt(() => JSON.parse(text ?? 'null'));
  if (typeof data !== 'object' || data === null) return settings;
  const inRange = (v: unknown, max: number): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= max;
  if (inRange(data.music, MAX_VOLUME)) settings.music = data.music;
  if (inRange(data.sound, MAX_VOLUME)) settings.sound = data.sound;
  if (inRange(data.text, TEXT_SPEEDS.length - 1)) settings.text = data.text;
  if (typeof data.shake === 'boolean') settings.shake = data.shake;
  if (typeof data.fill === 'boolean') settings.fill = data.fill;
  // An action added since the settings were stored gets its usual key, or the next free one.
  // The dash was a roll once, so a key chosen for that still counts.
  const { roll, ...stored }: Record<string, unknown> = data.keys ?? {};
  stored.dash ??= roll;
  // Enter used to work as well as E. Now that there is one key for talking, it goes to whoever never chose another.
  if (data.version !== VERSION && stored.interact === 'KeyE') stored.interact = 'Enter';
  // Tab could be given to anything until it opened the pack. Whatever had it goes back to its usual key.
  for (const action of BOUND_ACTIONS) if (stored[action] === 'Tab') delete stored[action];
  const free = (code: string) => !Object.values(stored).includes(code);
  const codes = BOUND_ACTIONS.map((action) => stored[action] ?? [settings.keys[action], 'KeyF', 'KeyG'].find(free));
  const usable = codes.every((code) => typeof code === 'string' && !(code in FIXED_KEYS)) && new Set(codes).size === codes.length;
  if (usable) BOUND_ACTIONS.forEach((action, i) => (settings.keys[action] = codes[i] as string));
  return settings;
}

const KEY = 'the-silent-bell-settings';
export const readSettings = () => parseSettings(attempt(() => localStorage.getItem(KEY)));
export const writeSettings = (s: Settings) => attempt(() => localStorage.setItem(KEY, JSON.stringify({ ...s, version: VERSION })));

/** Turns a key code into something readable: "KeyJ" becomes "J". */
export const keyName = (code: string) => code.replace(/^(Key|Digit)/, '').replace(/([a-z])([A-Z])/g, '$1 $2');
/** Writes the player's own keys into a text: "{dash}" becomes "L". */
export const nameKeys = (text: string, keys: Settings['keys']) => text.replace(/\{(\w+)\}/g, (_, action: BoundAction) => keyName(keys[action]));
