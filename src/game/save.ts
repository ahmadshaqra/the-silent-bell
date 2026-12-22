import { PLAYER } from '../data/tuning';
import type { Progress } from './state';
import type { Belonging, BossKind, UsableItem } from './types';

/** Set for good once a boss is beaten, and once its note has been taken. */
export const beatenFlag = (boss: BossKind) => `${boss}-beaten`;
export const noteFlag = (boss: BossKind) => `${boss}-note`;

const KEY = 'the-silent-bell';
/** Raise this when old saves would no longer make sense, for example after moving a chest. */
const VERSION = 2;

export function newProgress(checkpoint: string): Progress {
  return {
    checkpoint,
    keys: {},
    coins: 0,
    owned: new Set(),
    caps: 0,
    tonic: 0,
    equipped: null,
    maxHp: PLAYER.health,
    flags: new Set(),
    frames: 0,
  };
}

export function serialize(p: Progress): string {
  return JSON.stringify({ version: VERSION, ...p, owned: [...p.owned], flags: [...p.flags] });
}

/** Returns null for anything that isn't a complete save, so bad data means a new game. */
export function deserialize(text: string | null, isCheckpoint: (room: string) => boolean): Progress | null {
  if (!text) return null;
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof data !== 'object' || data === null) return null;
  const save = upgrade(data as Record<string, unknown>);
  const { checkpoint, keys, coins, owned, caps, tonic, equipped, maxHp, flags, frames } = save;
  const valid =
    save.version === VERSION &&
    typeof checkpoint === 'string' &&
    isCheckpoint(checkpoint) &&
    typeof keys === 'object' &&
    keys !== null &&
    [...Object.values(keys), coins, caps, tonic, maxHp, frames].every((n) => Number.isInteger(n) && (n as number) >= 0) &&
    (maxHp as number) >= PLAYER.health &&
    (equipped === null || typeof equipped === 'string') &&
    isTextList(owned) &&
    isTextList(flags);
  if (!valid) return null;
  return {
    checkpoint,
    keys: keys as Record<string, number>,
    coins: coins as number,
    owned: new Set(owned as Belonging[]),
    caps: caps as number,
    tonic: tonic as number,
    equipped: equipped as UsableItem | null,
    maxHp: maxHp as number,
    flags: new Set(flags),
    frames: frames as number,
  };
}

const isTextList = (v: unknown): v is string[] => Array.isArray(v) && v.every((item) => typeof item === 'string');

/** Version 1 had one dungeon, one item and one shared key count. */
function upgrade(save: Record<string, unknown>): Record<string, unknown> {
  if (save.version !== 1) return save;
  const { keys, hasBoomerang, ...rest } = save;
  const items = hasBoomerang ? ['boomerang'] : [];
  const base = newProgress('');
  return { ...base, ...rest, version: 2, keys: { undercroft: keys }, owned: items, equipped: items[0] ?? null };
}

/** Storage can be missing or blocked, in private windows for example. The game still plays without it. */
export function attempt<T>(use: () => T): T | null {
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
