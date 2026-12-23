import { centerX, centerY } from '../engine/collision';
import { ARMOUR as T } from '../data/tuning';
import { heal } from './combat';
import { burst } from './particles';
import type { Progress, World } from './state';
import { ARMOURS, type Armour, type LootKind } from './types';

export const isArmour = (item: LootKind): item is Armour => (ARMOURS as readonly string[]).includes(item);

export const wears = ({ worn }: Progress, armour: Armour): boolean => worn === armour;
export const guardOf = (armour: Armour | null): number => (armour ? T.guard[armour] : 0);

/** Puts on a suit, or goes back to the tunic. */
export function wear(w: World, armour: Armour | null): void {
  w.progress.worn = armour;
  w.player.soaked = 0;
  burst(w, 'spark', centerX(w.player), centerY(w.player) - 4);
  w.sfx('equip');
}

/** Whatever a suit does by itself, whether or not anything is going on. */
export function tendArmour(w: World): void {
  const p = w.player;
  if (p.hp === p.maxHp) p.spent = false;
  if (p.hp === p.maxHp || p.hp <= 0 || !wears(w.progress, 'tide')) p.mending = 0;
  else if (++p.mending >= T.mendEvery) {
    p.mending = 0;
    heal(p, 1);
    burst(w, 'steam', centerX(p), centerY(p));
    w.sfx('heart');
  }
}
