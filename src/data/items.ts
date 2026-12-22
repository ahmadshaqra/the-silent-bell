import type { LootKind } from '../game/types';

interface ItemInfo {
  name: string;
  /** Said when it is found or bought. */
  found: (amount: number) => string;
  /** Added to a shop's offer. */
  about?: string;
}

/** Everything that can be found in a chest, bought or given. The icon has the same name as the item. */
export const ITEMS: Readonly<Record<LootKind, ItemInfo>> = {
  key: { name: 'Small key', found: () => 'You found a small key! It will open one locked door here.' },
  coins: { name: 'Coins', found: (n) => `You found ${n} coins!` },
  vessel: {
    name: 'Heart vessel',
    found: () => 'A heart vessel! You can take one more heart of harm.',
    about: 'It will make you hardier for good.',
  },
  boomerang: {
    name: 'Boomerang',
    found: () =>
      'You found the moonwood boomerang! Press X to throw it.|It stuns enemies, fetches things out of reach and rings distant chimes.',
  },
  grapple: {
    name: 'Grapple',
    found: () => 'You found the grapple! Press X to fire it.|It bites into wooden posts and pulls you across. C changes the item in your hand.',
  },
  lantern: {
    name: 'Ember lantern',
    found: () => 'You found the ember lantern! Press X to breathe out a flame.|It lights torches, melts ice, burns brambles and singes whatever bites.',
  },
  caps: {
    name: 'Blastcaps',
    found: (n) => `You have ${n} more blastcaps! Plant one with X, then stand well back.`,
    about: 'They burst hard enough to bring down cracked walls.',
  },
  tonic: { name: 'Tonic', found: () => 'A tonic! Drink it with X to heal completely.', about: 'One sip and you are good as new.' },
  boots: { name: 'Swift boots', found: () => 'Swift boots! You will walk faster from now on.', about: 'Light as a feather, and quicker.' },
  edge: { name: 'Keen edge', found: () => 'Your sword has a keen edge now! It cuts twice as deep.', about: 'Your sword will cut twice as deep.' },
  whistle: { name: 'Tin whistle', found: () => 'You found a tin whistle. Someone small must be missing it.' },
};
