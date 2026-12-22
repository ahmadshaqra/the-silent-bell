import { centerX, centerY } from '../engine/collision';
import { PLAYER, SUPPLIES } from '../data/tuning';
import { throwBoomerang } from './boomerang';
import { plantCap } from './caps';
import { heal } from './combat';
import { fireHook } from './grapple';
import { breatheFlame } from './lantern';
import { burst } from './particles';
import { noteFlag } from './save';
import type { PlayerState, Progress, World } from './state';
import { BOSSES, type Loot, type Supply, type UsableItem } from './types';

const ORDER: readonly UsableItem[] = ['boomerang', 'grapple', 'lantern', 'caps', 'tonic'];

const isSupply = (item: UsableItem): item is Supply => item === 'caps' || item === 'tonic';

/** Everything that could go on the item button right now. */
export const usableItems = (p: Progress): UsableItem[] => ORDER.filter((item) => (isSupply(item) ? p[item] > 0 : p.owned.has(item)));

export const notesHeld = (p: Progress): number => BOSSES.filter((boss) => p.flags.has(noteFlag(boss))).length;

/** Puts the next item in the player's hand. */
export function cycleItem(p: Progress, step = 1): void {
  const items = usableItems(p);
  const at = p.equipped ? items.indexOf(p.equipped) : -1;
  p.equipped = items.length > 0 ? items[(at + step + items.length) % items.length] : null;
}

export function gainLoot(w: World, { item, amount }: Loot): void {
  const p = w.progress;
  if (item === 'coins') p.coins += amount;
  else if (item === 'key') p.keys[w.room.def.area] = (p.keys[w.room.def.area] ?? 0) + amount;
  else if (item === 'vessel') {
    p.maxHp = Math.min(PLAYER.maxHealth, p.maxHp + 2);
    w.player.maxHp = p.maxHp;
    heal(w.player, p.maxHp);
  } else if (item === 'caps' || item === 'tonic') {
    p[item] = Math.min(SUPPLIES[item], p[item] + amount);
    p.equipped ??= item;
  } else {
    p.owned.add(item);
    // A new tool goes straight into the player's hand, ready to try.
    if (item === 'boomerang' || item === 'grapple' || item === 'lantern') p.equipped = item;
  }
}

/** What each item does. Each returns the state the player goes into, or null if nothing happened. */
const USES: Record<UsableItem, (w: World) => PlayerState | null> = {
  boomerang: (w) => (throwBoomerang(w) ? 'throw' : null),
  grapple: (w) => (fireHook(w) ? 'hook' : null),
  lantern: (w) => (breatheFlame(w) ? 'throw' : null),
  caps: (w) => (plantCap(w) ? 'throw' : null),
  tonic: drinkTonic,
};

export function useItem(w: World): PlayerState | null {
  const { progress } = w;
  const item = progress.equipped;
  if (!item) return null;
  const state = USES[item](w);
  if (state && isSupply(item) && --progress[item] === 0) cycleItem(progress);
  return state;
}

function drinkTonic(w: World): PlayerState | null {
  const p = w.player;
  if (p.hp === p.maxHp) return null;
  heal(p, p.maxHp);
  burst(w, 'spark', centerX(p), centerY(p) - 6);
  w.sfx('tonic');
  return 'throw';
}
