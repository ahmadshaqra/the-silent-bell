import { centerX, centerY } from '../engine/collision';
import { MEALS, PLAYER, SUPPLIES } from '../data/tuning';
import { throwBoomerang } from './boomerang';
import { plantCap } from './caps';
import { heal } from './combat';
import { fireHook } from './grapple';
import { breatheFlame } from './lantern';
import { burst } from './particles';
import { noteFlag } from './save';
import type { PlayerState, Progress, World } from './state';
import { throwDart } from './shots';
import { BOSSES, type BossKind, type Food, type Loot, type LootKind, type Supply, type Tool, type UsableItem } from './types';

const ORDER: readonly UsableItem[] = ['boomerang', 'grapple', 'lantern', 'maul', 'caps', 'darts', 'tonic', 'broth', 'sherbet', 'pie'];

export const isSupply = (item: LootKind): item is Supply => item in SUPPLIES;
/** The most the player can carry. */
export const capacity = (p: Progress, item: Supply): number => SUPPLIES[item] * (p.owned.has('satchel') ? 2 : 1);

/** Everything that could go on the item button right now. */
export const usableItems = (p: Progress): UsableItem[] => ORDER.filter((item) => (isSupply(item) ? p[item] > 0 : p.owned.has(item)));

/** What each boss guards: first the bell itself, then its five callings. The last has nothing but the quiet. */
export const PIECES: Readonly<Record<BossKind, string>> = {
  hush: 'note', gulp: 'note', rime: 'note', slag: 'clapper', skein: 'rope',
  squall: 'callStorm', snuffer: 'callDusk', glare: 'callNoon', vane: 'callDawn', still: 'callFarewell',
  maro: 'note',
};
/** Everything the bell needs, and the ones among them that it is made of. */
export const PARTS: readonly BossKind[] = BOSSES.filter((boss) => boss !== 'maro');
export const BODY = PARTS.slice(0, 5);
export const piecesHeld = (p: Progress): BossKind[] => PARTS.filter((boss) => p.flags.has(noteFlag(boss)));
export const holds = (p: Progress, pieces: readonly BossKind[]): boolean => pieces.every((boss) => p.flags.has(noteFlag(boss)));

/** Puts the next item in the player's hand. */
export function cycleItem(p: Progress, step = 1): void {
  const items = usableItems(p);
  const at = p.equipped ? items.indexOf(p.equipped) : -1;
  p.equipped = items.length > 0 ? items[(at + step + items.length) % items.length] : null;
}

export function gainLoot(w: World, { item, amount }: Loot): void {
  const p = w.progress;
  if (item === 'coins' || item === 'silk' || item === 'cinder') p[item] += amount;
  else if (item === 'key') p.keys[w.room.def.area] = (p.keys[w.room.def.area] ?? 0) + amount;
  else if (item === 'vessel') {
    p.maxHp = Math.min(PLAYER.maxHealth, p.maxHp + 2);
    w.player.maxHp = p.maxHp;
    heal(w.player, p.maxHp);
  } else if (isSupply(item)) {
    p[item] = Math.min(capacity(p, item), p[item] + amount);
    p.equipped ??= item;
  } else {
    p.owned.add(item);
    // A new tool goes straight into the player's hand, ready to try.
    if (item in USES) p.equipped = item as Tool;
  }
}

/** What each item does. Each returns the state the player goes into, or null if nothing happened. */
const USES: Record<UsableItem, (w: World) => PlayerState | null> = {
  boomerang: (w) => (throwBoomerang(w) ? 'throw' : null),
  grapple: (w) => (fireHook(w) ? 'hook' : null),
  lantern: (w) => (breatheFlame(w) ? 'throw' : null),
  maul: () => 'pound',
  caps: (w) => (plantCap(w) ? 'throw' : null),
  darts: (w) => (throwDart(w) ? 'throw' : null),
  tonic: drinkTonic,
  broth: (w) => eat(w, 'broth'),
  sherbet: (w) => eat(w, 'sherbet'),
  pie: (w) => eat(w, 'pie'),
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

/** Food mends a little at once, and goes on helping for a while. */
function eat(w: World, food: Food): PlayerState {
  const { heals, lasts } = MEALS[food];
  heal(w.player, heals);
  w.player.meal = { food, left: lasts * (w.progress.owned.has('hamper') ? MEALS.hamper : 1) };
  burst(w, 'steam', centerX(w.player), centerY(w.player) - 6);
  w.sfx('eat');
  return 'throw';
}
