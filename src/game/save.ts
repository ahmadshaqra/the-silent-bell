import { PLAYER } from '../data/tuning';
import type { Progress } from './state';
import type { Armour, Belonging, BossKind, GuardianKind, UsableItem } from './types';

/** Set for good once a boss is beaten, and once its note has been taken. */
export const beatenFlag = (boss: BossKind | GuardianKind) => `${boss}-beaten`;
export const noteFlag = (boss: BossKind) => `${boss}-note`;

/** Set once the bell has all its parts, and it turns out that there is more to a bell than that. */
export const WHOLE = 'whole';
/** Set once the bell has been rung again. The file lives on, in a vale that is awake. */
export const RESTORED = 'restored';

export const SLOTS = [0, 1, 2] as const;
const slotKey = (slot: number) => `the-silent-bell-${slot + 1}`;
/** Where the only save lived before there were three. */
const SINGLE_KEY = 'the-silent-bell';
/** Raise this when old saves would no longer make sense, for example after moving a chest. */
const VERSION = 7;

export function newProgress(slot: number, checkpoint: string): Progress {
  return {
    slot,
    checkpoint,
    keys: {},
    coins: 0,
    owned: new Set(),
    caps: 0,
    darts: 0,
    tonic: 0,
    broth: 0,
    sherbet: 0,
    pie: 0,
    silk: 0,
    cinder: 0,
    equipped: null,
    worn: null,
    maxHp: PLAYER.health,
    flags: new Set(),
    frames: 0,
  };
}

export function serialize({ slot: _, ...p }: Progress): string {
  return JSON.stringify({ version: VERSION, ...p, owned: [...p.owned], flags: [...p.flags] });
}

/** Returns null for anything that isn't a complete save, so bad data means a new game. */
export function deserialize(text: string | null, slot: number, isCheckpoint: (room: string) => boolean): Progress | null {
  if (!text) return null;
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof data !== 'object' || data === null) return null;
  const save = upgrade(data as Record<string, unknown>);
  const { checkpoint, keys, coins, owned, caps, darts, tonic, broth, sherbet, pie, silk, cinder, equipped, worn, maxHp, flags, frames } = save;
  const valid =
    save.version === VERSION &&
    typeof checkpoint === 'string' &&
    isCheckpoint(checkpoint) &&
    typeof keys === 'object' &&
    keys !== null &&
    [...Object.values(keys), coins, caps, darts, tonic, broth, sherbet, pie, silk, cinder, maxHp, frames].every((n) => Number.isInteger(n) && (n as number) >= 0) &&
    (maxHp as number) >= PLAYER.health &&
    (equipped === null || typeof equipped === 'string') &&
    isTextList(owned) &&
    isTextList(flags);
  if (!valid) return null;
  return {
    slot,
    checkpoint,
    keys: keys as Record<string, number>,
    coins: coins as number,
    owned: new Set(owned as Belonging[]),
    caps: caps as number,
    darts: darts as number,
    tonic: tonic as number,
    broth: broth as number,
    sherbet: sherbet as number,
    pie: pie as number,
    silk: silk as number,
    cinder: cinder as number,
    equipped: equipped as UsableItem | null,
    worn: owned.includes(worn as string) ? (worn as Armour) : null,
    maxHp: maxHp as number,
    flags: new Set(flags),
    frames: frames as number,
  };
}

const isTextList = (v: unknown): v is string[] => Array.isArray(v) && v.every((item) => typeof item === 'string');

/** Brings an older save up to date, one version at a time. */
function upgrade(save: Record<string, unknown>): Record<string, unknown> {
  switch (save.version) {
    case 1: {
      // One dungeon, one item and one shared key count.
      const { keys, hasBoomerang, ...rest } = save;
      const items = hasBoomerang ? ['boomerang'] : [];
      const { slot: _, ...base } = newProgress(0, '');
      return upgrade({ ...base, ...rest, version: 2, keys: { undercroft: keys }, owned: items, equipped: items[0] ?? null });
    }
    case 2:
      return upgrade({ ...save, version: 3, darts: 0 });
    case 3:
      // The coat always worked. Now it has to be worn.
      return upgrade({ ...save, version: 4, silk: 0, cinder: 0, worn: 'coat' });
    case 4: {
      const meals = { broth: 0, sherbet: 0, pie: 0 };
      return upgrade({ ...save, version: 5, ...meals, ...(isTextList(save.flags) && reopenStory(save.flags, save.checkpoint)) });
    }
    case 5:
      return upgrade({ ...save, version: 6, ...(isTextList(save.flags) && isTextList(save.owned) && { flags: restock(save.flags, save.owned) }) });
    case 6: {
      // The Drowned Light gained a second lock. Whoever got through while there was only one still can.
      const past = isTextList(save.flags) && save.flags.includes('lampwell:lock:7,0');
      return { ...save, version: 7, ...(past && { flags: [...(save.flags as string[]), 'lampwell:lock:7,2'] }) };
    }
    default:
      return save;
  }
}

/**
 * The bell turned out to need more than its five parts, so a story that was over has further to go. Maro is back in
 * the Steeple, behind a door that wants more than it did. Everything found and owned along the way is kept.
 */
function reopenStory(old: string[], checkpoint: unknown): { flags: string[]; checkpoint: unknown } {
  const undone = (flag: string) => flag === RESTORED || flag.startsWith('maro-') || flag.startsWith('steeple:seal') || /^stair\w*:solved$/.test(flag);
  const whole = (['hush', 'gulp', 'rime', 'slag', 'skein'] as const).every((boss) => old.includes(noteFlag(boss)));
  return { flags: [...old.filter((flag) => !undone(flag)), ...(whole ? [WHOLE] : [])], checkpoint: whole ? 'meadow' : checkpoint };
}

/**
 * Corliss has boots on the counter where there used to be a lodestone, so having bought that says nothing about them.
 * Moth gives the satchel for eight echoes, which used to be worth something else, so anyone still without it is owed it.
 */
const restock = (old: string[], owned: string[]): string[] =>
  old.filter((flag) => flag !== 'glassworks:ware:9,4' && (flag !== 'moth-8' || owned.includes('satchel')));

/** Storage can be missing or blocked, in private windows for example. The game still plays without it. */
export function attempt<T>(use: () => T): T | null {
  try {
    return use();
  } catch {
    return null;
  }
}

export const writeSave = (p: Progress) => attempt(() => localStorage.setItem(slotKey(p.slot), serialize(p)));
export const clearSave = (slot: number) => attempt(() => localStorage.removeItem(slotKey(slot)));
export const readSave = (slot: number, isCheckpoint: (room: string) => boolean) =>
  deserialize(attempt(() => localStorage.getItem(slotKey(slot))), slot, isCheckpoint);

/** Moves a save from before there were slots into the first empty one. */
export function adoptSingleSave(): void {
  attempt(() => {
    const old = localStorage.getItem(SINGLE_KEY);
    const free = SLOTS.find((slot) => localStorage.getItem(slotKey(slot)) === null);
    if (old === null || free === undefined) return;
    localStorage.setItem(slotKey(free), old);
    localStorage.removeItem(SINGLE_KEY);
  });
}
