import type { Progress } from './types';

/** Flag set for good once the Hush is beaten. */
export const BOSS_FLAG = 'hush-beaten';

const KEY = 'the-silent-bell';
/** Raise this when old saves would no longer make sense, for example after moving a chest. */
const VERSION = 1;

export function newProgress(checkpoint: string): Progress {
  return { checkpoint, keys: 0, coins: 0, hasBoomerang: false, flags: new Set(), frames: 0 };
}

export function serialize(p: Progress): string {
  return JSON.stringify({ version: VERSION, ...p, flags: [...p.flags] });
}

/** Returns null for anything that isn't a complete, current save, so bad data means a new game. */
export function deserialize(text: string | null, isCheckpoint: (room: string) => boolean): Progress | null {
  if (!text) return null;
  let data: Record<string, unknown> | null;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof data !== 'object' || data === null || data.version !== VERSION) return null;
  const { checkpoint, keys, coins, hasBoomerang, flags, frames } = data;
  const valid =
    typeof checkpoint === 'string' &&
    isCheckpoint(checkpoint) &&
    [keys, coins, frames].every((n) => Number.isInteger(n) && (n as number) >= 0) &&
    typeof hasBoomerang === 'boolean' &&
    Array.isArray(flags) &&
    flags.every((f) => typeof f === 'string');
  if (!valid) return null;
  return { checkpoint, keys: keys as number, coins: coins as number, hasBoomerang, flags: new Set(flags), frames: frames as number };
}

// Storage can be missing or blocked, in private windows for example. The game still plays without it.
function attempt<T>(use: () => T): T | null {
  try {
    return use();
  } catch {
    return null;
  }
}

export const writeSave = (p: Progress) => attempt(() => localStorage.setItem(KEY, serialize(p)));
export const clearSave = () => attempt(() => localStorage.removeItem(KEY));
export const readSave = (isCheckpoint: (room: string) => boolean) =>
  deserialize(attempt(() => localStorage.getItem(KEY)), isCheckpoint);
