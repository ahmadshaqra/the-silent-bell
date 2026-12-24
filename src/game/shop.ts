import { ITEMS } from '../data/items';
import { KEEPSAKES } from '../data/keepsakes';
import { ask, say } from './dialogue';
import { giveLoot } from './interact';
import { capacity, isSupply } from './items';
import type { World } from './state';
import type { Thing } from './things';
import type { Keepsake } from './types';

/** Offers something for sale. Supplies can be bought again and again; anything else sells once. */
export function offerWare(w: World, t: Thing): void {
  const { loot, cost, price = 0 } = t.def;
  if (!loot) return;
  const { name, about } = ITEMS[loot.item];
  const p = w.progress;
  const supply = isSupply(loot.item) ? loot.item : null;
  const label = loot.amount > 1 ? `${loot.amount} ${name.toLowerCase()}` : name;

  if (supply && p[supply] >= capacity(p, supply)) return say(w, `${name}: you can't carry any more.`);
  const makings = cost ? ` and ${cost.amount} ${ITEMS[cost.item].name.toLowerCase()}` : '';
  ask(w, `${label} for ${price} coins${makings}. ${about}`, cost ? 'Order' : 'Buy', () => {
    if (cost && p[cost.item] < cost.amount) return say(w, `It takes ${cost.amount} ${ITEMS[cost.item].name.toLowerCase()}, and you have ${p[cost.item]}.`);
    if (p.coins < price) return say(w, `That's ${price - p.coins} coins more than you have.`);
    p.coins -= price;
    if (cost) p[cost.item] -= cost.amount;
    if (!supply) {
      t.on = true;
      p.flags.add(t.id);
    }
    // Something made to order uses up what it was made from.
    if (t.def.when && t.def.when in KEEPSAKES) p.owned.delete(t.def.when as Keepsake);
    giveLoot(w, loot);
  });
}
