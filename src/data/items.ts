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
  darts: {
    name: 'Thistle darts',
    found: (n) => `You have ${n} more thistle darts! Throw them with X. They fly far and bite hard.`,
    about: 'They fly far and bite hard.',
  },
  maul: {
    name: 'Foundry maul',
    found: () => 'You found the foundry maul! Swing it with X.|Slow, but nothing made of stone will stand up to it.',
  },
  tonic: { name: 'Tonic', found: () => 'A tonic! Drink it with X to heal completely.', about: 'One sip and you are good as new.' },
  boots: { name: 'Swift boots', found: () => 'Swift boots! You will walk faster from now on.', about: 'Light as a feather, and quicker.' },
  edge: { name: 'Keen edge', found: () => 'Your sword has a keen edge now! It cuts twice as deep.', about: 'Your sword will cut twice as deep.' },
  temper: {
    name: 'Tempered blade',
    found: () => 'Star iron, folded into the steel! Your sword bites deeper still.',
    about: 'Folded with star iron, it bites deeper still.',
  },
  song: {
    name: 'Singing blade',
    found: () => 'Your sword hums in your hand! At full health, every swing throws a ring of sound.',
    about: 'At full health, it will throw a ring of sound.',
  },
  dawn: { name: 'Dawn blade', found: () => 'The dawn blade! Light runs along the edge. Every swing throws a ring, however hurt you are.' },
  spin: {
    name: 'Spin attack',
    found: () => 'You learned the spin! Hold the sword button until the blade glints, then let go.',
    about: 'Hold your sword button, then let go, and strike all round.',
  },
  lunge: {
    name: 'Lunge',
    found: () => 'You learned the lunge! Press the sword button in the middle of a dash.',
    about: 'Strike in the middle of a dash, and go in like an arrow.',
  },
  cape: {
    name: 'Skimmer cape',
    found: () => 'You found the skimmer cape! Dash with Space, and it will carry you over a gap.|It holds for two paces of empty air. Not three.',
  },
  buckler: {
    name: 'Buckler',
    found: () => 'A buckler! Face whatever is thrown at you, and it will bounce off.',
    about: 'Face what is thrown at you and it bounces off.',
  },
  coat: { name: 'Padded coat', found: () => 'A padded coat! Heavy blows will hurt less from now on.' },
  lodestone: { name: 'Lodestone', found: () => 'A lodestone! Coins and hearts will come to you.', about: 'Coins and hearts will come to you.' },
  satchel: { name: 'Big satchel', found: () => 'A big satchel! You can carry twice as many blastcaps, darts and tonics.' },
  feather: { name: 'Goose feather', found: () => 'A long white goose feather. It would tie a fine fishing fly.' },
  herring: { name: 'Smoked herring', found: () => 'A smoked herring, wrapped in paper. Somebody working hard would be glad of it.' },
  coal: { name: 'Sack of coal', found: () => 'A small sack of coal. It gives a good thick smoke, says Juno.' },
  honey: { name: 'Heather honey', found: () => 'A jar of heather honey. Just the thing for a sore throat.' },
  moonsilver: { name: 'Moonsilver', found: () => 'A bar of moonsilver! It rings when you breathe on it. A smith would know what to do.' },
  iron: { name: 'Star iron', found: () => 'A lump of star iron, still warm! A good smith could fold it into a blade.' },
  snowbell: { name: 'Snowbell', found: () => 'A snowbell, growing where nothing should. Somebody used to love these.' },
  whistle: { name: 'Tin whistle', found: () => 'You found a tin whistle. Someone small must be missing it.' },
};
