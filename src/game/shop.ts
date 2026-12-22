import { ITEMS } from '../data/items';
import { SUPPLIES } from '../data/tuning';
import { ask, say } from './dialogue';
import { giveLoot } from './interact';
import type { World } from './state';
import type { Thing } from './things';

/** Offers something for sale. Supplies can be bought again and again; anything else sells once. */
export function offerWare(w: World, t: Thing): void {
  const { loot, price = 0 } = t.def;
  if (!loot) return;
  const { name, about = '' } = ITEMS[loot.item];
  const p = w.progress;
  const supply = loot.item === 'caps' || loot.item === 'tonic' ? loot.item : null;
  const label = loot.amount > 1 ? `${loot.amount} ${name.toLowerCase()}` : name;

  if (supply && p[supply] >= SUPPLIES[supply]) return say(w, `${name}: you can't carry any more.`);
  ask(w, `${label} for ${price} coins. ${about}`, 'Buy', () => {
    if (p.coins < price) return say(w, `That's ${price - p.coins} coins more than you have.`);
    p.coins -= price;
    if (!supply) {
      t.on = true;
      p.flags.add(t.id);
    }
    giveLoot(w, loot);
  });
}
