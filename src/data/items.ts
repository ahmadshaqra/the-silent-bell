import type { LootKind } from '../game/types';

interface ItemInfo {
  name: string;
  /** Said when it is found or bought. */
  found: (amount: number) => string;
  /** What it does, for shops and the pack. */
  about: string;
}

/** Everything that can be found in a chest, bought or given. The icon has the same name as the item. */
export const ITEMS: Readonly<Record<LootKind, ItemInfo>> = {
  key: { name: 'Small key', found: () => 'You found a small key! It will open one locked door here.', about: 'It opens one locked door.' },
  coins: { name: 'Coins', found: (n) => `You found ${n} coins!`, about: 'Good anywhere.' },
  vessel: { name: 'Heart vessel', found: () => 'A heart vessel! You can take one more heart of harm.', about: 'It will make you hardier for good.' },

  handbell: {
    name: 'Handbell',
    found: () => "You were given Odda's handbell! Open your map, pick a ringstone that is awake, and ring for it.|It has to be done under open sky, or the stones won't hear.",
    about: 'Under open sky, ringstones hear it. Ring it from the map.',
  },
  boomerang: {
    name: 'Boomerang',
    found: () =>
      'You found the moonwood boomerang! Press X to throw it.|It stuns enemies, fetches things out of reach and rings distant chimes.',
    about: 'It stuns enemies, fetches things and rings distant chimes.',
  },
  grapple: {
    name: 'Grapple',
    found: () => 'You found the grapple! Press X to fire it.|It bites into wooden posts and pulls you across. C changes the item in your hand.',
    about: 'It bites into wooden posts and pulls you across.',
  },
  lantern: {
    name: 'Ember lantern',
    found: () => 'You found the ember lantern! Press X to breathe out a flame.|It lights torches, melts ice, burns brambles and singes whatever bites.',
    about: 'It breathes a flame that lights, melts and burns.',
  },
  maul: {
    name: 'Foundry maul',
    found: () => 'You found the foundry maul! Swing it with X.|Slow, but nothing made of stone will stand up to it.',
    about: 'Slow, but nothing made of stone will stand up to it.',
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
  tonic: { name: 'Tonic', found: () => 'A tonic! Drink it with X to heal completely.', about: 'One sip and you are good as new.' },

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
  dawn: {
    name: 'Dawn blade',
    found: () => 'The dawn blade! Light runs along the edge. Every swing throws a ring, however hurt you are.',
    about: 'Every swing throws a ring of light, however hurt you are.',
  },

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
  boots: { name: 'Swift boots', found: () => 'Swift boots! You will walk faster from now on.', about: 'Light as a feather, and quicker.' },
  windboots: {
    name: 'Windrunners',
    found: () => 'The windrunners! Your feet are hardly touching the ground. Nobody in the vale can keep up with you now.',
    about: 'Quicker than swift boots. Quicker than most things.',
  },
  cape: {
    name: 'Skimmer cape',
    found: () => 'You found the skimmer cape! Dash with Space, and it will carry you over a gap.|It holds for two paces of empty air. Not three.',
    about: 'A dash will carry you over two paces of empty air.',
  },
  buckler: {
    name: 'Buckler',
    found: () => 'A buckler! Face whatever is thrown at you, and it will bounce off.',
    about: 'Face what is thrown at you and it bounces off.',
  },
  mirror: {
    name: 'Mirror shield',
    found: () => 'The mirror shield! Face whatever is thrown at you, and it goes back twice as hard.',
    about: 'Face what is thrown at you and it goes back twice as hard.',
  },
  lodestone: { name: 'Lodestone', found: () => 'A lodestone! Coins and hearts will come to you.', about: 'Coins and hearts will come to you.' },
  satchel: {
    name: 'Big satchel',
    found: () => 'A big satchel! You can carry twice as many blastcaps, darts and tonics.',
    about: 'It holds twice as many blastcaps, darts and tonics.',
  },

  coat: {
    name: 'Padded coat',
    found: () => "Bram's padded coat! Heavy blows will hurt less while you wear it.",
    about: 'Soft where it counts. Heavy blows are blunted most of all.',
  },
  magpie: {
    name: 'Magpie finery',
    found: () => 'The magpie finery! Every coin you pick up while you wear it turns out to be two.',
    about: 'Every coin you pick up turns out to be two.',
  },
  thorns: {
    name: 'Thornmail',
    found: () => 'The thornmail! It is still growing, and whatever touches you will wish that it had not.',
    about: 'Whatever touches you is hurt for it.',
  },
  nightsilk: {
    name: 'Nightsilk',
    found: () => 'The nightsilk! It has edges, at speed. Dash through your enemies, and they will find them.',
    about: 'Dash through enemies to cut them as deep as your sword would.',
  },
  clinker: {
    name: 'Clinker plate',
    found: () => 'The clinker plate! Fire knows it, and leaves it alone. Nothing will knock you off your feet.',
    about: "Fire can't hurt you, and nothing knocks you back.",
  },
  rimeguard: {
    name: 'Rimeguard',
    found: () => 'The rimeguard! Strike it, and the cold jumps out. You will never slip on ice again.',
    about: 'A blow freezes everything near you. You never slip on ice.',
  },
  tide: {
    name: 'Tidecaller',
    found: () => 'The tidecaller! It gives back what is taken, a little at a time. A full spin will call up a wave.',
    about: 'Hearts come back on their own. A full spin throws a wave.',
  },
  warden: {
    name: "Warden's plate",
    found: () => "The warden's plate! It will not let you fall. Not the first time, anyway.",
    about: 'A blow that would kill you leaves you standing. It needs full hearts to do it again.',
  },

  silk: {
    name: 'Hanks of silk',
    found: () => 'A hank of skitter silk, light as breath and terribly strong. A weaver would know what to do with it.',
    about: 'Skitters leave it behind. A weaver would want it.',
  },
  cinder: {
    name: 'Cinders',
    found: () => 'A cinder that will not go out! Hilde would find a use for these, if you had enough.',
    about: 'Clods and cindlings leave them behind. Hilde would want them.',
  },

  whistle: { name: 'Tin whistle', found: () => 'You found a tin whistle. Someone small must be missing it.', about: 'Somebody small is missing it.' },
  feather: { name: 'Goose feather', found: () => 'A long white goose feather. It would tie a fine fishing fly.', about: 'It would tie a fine fishing fly.' },
  herring: {
    name: 'Smoked herring',
    found: () => 'A smoked herring, wrapped in paper. Somebody working hard would be glad of it.',
    about: 'Somebody working hard would be glad of it.',
  },
  coal: { name: 'Sack of coal', found: () => 'A small sack of coal. It gives a good thick smoke, says Juno.', about: 'It gives a good thick smoke.' },
  honey: { name: 'Heather honey', found: () => 'A jar of heather honey. Just the thing for a sore throat.', about: 'Just the thing for a sore throat.' },
  moonsilver: {
    name: 'Moonsilver',
    found: () => 'A bar of moonsilver! It rings when you breathe on it. A smith would know what to do.',
    about: 'It rings when you breathe on it. A smith would want it.',
  },
  iron: {
    name: 'Star iron',
    found: () => 'A lump of star iron, still warm! A good smith could fold it into a blade.',
    about: 'Still warm. A smith could fold it into a blade.',
  },
  oakcrest: { name: 'Oak crest', found: () => 'A badge with an oak leaf on it, very old. A warden must have worn this once.', about: 'A warden wore it once. It belongs with two others.' },
  starcrest: { name: 'Star crest', found: () => 'A badge with a star on it, very old. A warden must have worn this once.', about: 'A warden wore it once. It belongs with two others.' },
  tidecrest: { name: 'Tide crest', found: () => 'A badge with a wave on it, very old. A warden must have worn this once.', about: 'A warden wore it once. It belongs with two others.' },
  snowbell: { name: 'Snowbell', found: () => 'A snowbell, growing where nothing should. Somebody used to love these.', about: 'Somebody used to love these.' },
};
