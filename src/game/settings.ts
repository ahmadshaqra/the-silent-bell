import { attempt } from './save';
import { SLOT_KEYS, type Action } from './types';

/** Actions whose own key can be changed. The fixed keys below always work too. */
export const CUSTOM_ACTIONS = ['up', 'down', 'left', 'right', 'sword', 'item', 'swap', 'dash', 'interact', 'mute'] as const;
type CustomAction = (typeof CUSTOM_ACTIONS)[number];

export const FIXED_KEYS: Readonly<Record<string, Action>> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyZ: 'sword',
  KeyX: 'item',
  KeyC: 'swap',
  Space: 'dash',
  Enter: 'interact',
  Escape: 'pause',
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
  keys: Record<CustomAction, string>;
}

export const MAX_VOLUME = 5;
export const TEXT_SPEEDS = ['Slow', 'Normal', 'Fast'] as const;

export const defaultKeys = (): Settings['keys'] => ({
  up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD',
  sword: 'KeyJ', item: 'KeyK', swap: 'KeyQ', dash: 'KeyL', interact: 'KeyE', mute: 'KeyM',
});

const defaults = (): Settings => ({ music: 3, sound: 4, text: 1, shake: true, fill: false, keys: defaultKeys() });

/** Gives an action a new key. If another action had it, the two swap, so nothing is left without one. */
export function assignKey(keys: Settings['keys'], action: CustomAction, code: string): void {
  const other = CUSTOM_ACTIONS.find((a) => keys[a] === code);
  if (other) keys[other] = keys[action];
  keys[action] = code;
}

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
  const free = (code: string) => !Object.values(stored).includes(code);
  const codes = CUSTOM_ACTIONS.map((action) => stored[action] ?? [settings.keys[action], 'KeyF', 'KeyG'].find(free));
  const usable = codes.every((code) => typeof code === 'string' && !(code in FIXED_KEYS)) && new Set(codes).size === codes.length;
  if (usable) CUSTOM_ACTIONS.forEach((action, i) => (settings.keys[action] = codes[i] as string));
  return settings;
}

const KEY = 'the-silent-bell-settings';
export const readSettings = () => parseSettings(attempt(() => localStorage.getItem(KEY)));
export const writeSettings = (s: Settings) => attempt(() => localStorage.setItem(KEY, JSON.stringify(s)));

/** Turns a key code into something readable: "KeyJ" becomes "J". */
export const keyName = (code: string) => code.replace(/^(Key|Digit)/, '').replace(/([a-z])([A-Z])/g, '$1 $2');
