import type { LootKind } from '../game/types';
import { KEEPSAKES } from './keepsakes';

export interface ItemInfo {
  name: string;
  /** Said when it is found or bought. The name of an action in braces becomes the player's key for it. */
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
      'You found the moonwood boomerang! Press {item} to throw it.|It stuns enemies, fetches things out of reach and rings distant chimes.',
    about: 'It stuns enemies, fetches things and rings distant chimes.',
  },
  grapple: {
    name: 'Grapple',
    found: () => 'You found the grapple! Press {item} to fire it.|It bites into wooden posts and pulls you across. {swap} changes the item in your hand.',
    about: 'It bites into wooden posts and pulls you across.',
  },
  lantern: {
    name: 'Ember lantern',
    found: () => 'You found the ember lantern! Press {item} to breathe out a flame.|It lights torches, melts ice, burns brambles and singes whatever bites.',
    about: 'It breathes a flame that lights, melts and burns.',
  },
  maul: {
    name: 'Foundry maul',
    found: () => 'You found the foundry maul! Swing it with {item}.|Slow, but nothing made of stone will stand up to it.',
    about: 'Slow, but nothing made of stone will stand up to it.',
  },
  caps: {
    name: 'Blastcaps',
    found: (n) => `You have ${n} more blastcaps! Plant one with {item}, then stand well back.`,
    about: 'They burst hard enough to bring down cracked walls.',
  },
  darts: {
    name: 'Thistle darts',
    found: (n) => `You have ${n} more thistle darts! Throw them with {item}. They fly far and bite hard.`,
    about: 'They fly far and bite hard.',
  },
  tonic: { name: 'Tonic', found: () => 'A tonic! Drink it with {item} to heal completely.', about: 'One sip and you are good as new.' },

  broth: {
    name: 'Ember broth',
    found: () => 'A flask of ember broth! Drink it with {item}, and you will feel no cold for a good while.',
    about: 'It mends two hearts, and keeps out the cold for a while.',
  },
  sherbet: {
    name: 'Snow sherbet',
    found: () => 'A tub of snow sherbet! Eat it with {item}, and you will feel no heat for a good while.',
    about: 'It mends two hearts, and keeps off the heat for a while.',
  },
  pie: {
    name: 'Cockle pie',
    found: () => 'A cockle pie, still warm! Eat it with {item}. Nothing hurts as much on a full stomach.',
    about: 'It mends four hearts, and blows hurt less for a while.',
  },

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
  gale: {
    name: 'Gale blade',
    found: () => 'The gale blade! The storm is still going round in there. The ring it throws goes straight through whatever it hits.',
    about: 'Its ring goes through whatever it hits, and out of the other side.',
  },
  noon: {
    name: 'Noon blade',
    found: () => 'The noon blade! It throws no shadow. The ring it throws will light whatever it touches.',
    about: 'Its ring burns, and lights whatever will take a flame.',
  },
  winter: {
    name: 'Winter blade',
    found: () => 'The winter blade! It makes no sound at all. A full spin will stop your enemies where they stand.',
    about: 'A full spin stops enemies where they stand.',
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
  glassboots: {
    name: 'Quickglass boots',
    found: () => 'The quickglass boots! They were poured, and they have never quite set. Nothing on two feet will ever catch you now.',
    about: 'Quicker than the windrunners. Quicker than anything.',
  },
  cape: {
    name: 'Skimmer cape',
    found: () => 'You found the skimmer cape! Dash with {dash}, and it will carry you over a gap.|It holds for two paces of empty air. Not three.',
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
  windcloak: {
    name: 'Windcloak',
    found: () => 'You found the windcloak! A dash will carry you over three paces of empty air now.|Not four. It is a cloak, not a pair of wings.',
    about: 'A dash will carry you over three paces of empty air.',
  },
  fins: {
    name: "Keeper's fins",
    found: () => "You found the keeper's fins! Walk into deep water, and you will swim.|You need both hands for it, so keep away from anything with teeth.",
    about: 'Walk into deep water, and you will swim.',
  },
  quake: {
    name: 'Quakestone',
    found: () => 'You found the quakestone! Set in the head of your maul, it wakes the ground. Every blow runs outwards, and cracked walls will not stand it.',
    about: 'Blows from your maul run outwards, and bring down cracked walls.',
  },
  lens: {
    name: 'Dawn lens',
    found: () => 'You found the dawn lens! Look through it, and there are paths of light where there was only air. They will hold you.',
    about: 'It shows you paths of light, and they will hold you.',
  },
  twinstep: {
    name: 'Twinstep',
    found: () => 'You learned the twinstep! You can dash again the moment you land.',
    about: 'Dash again the moment you land. And again.',
  },
  hamper: { name: 'Hamper', found: () => 'A good stout hamper! Whatever you eat will last you twice as long.', about: 'Whatever you eat lasts twice as long.' },
  phial: {
    name: "King's phial",
    found: () => "The king's phial! Keep a tonic in it. If you are about to fall, it will see to it that you drink.",
    about: 'If a blow would finish you, a tonic drinks itself.',
  },
  lodestone: { name: 'Lodestone', found: () => 'A lodestone! Coins and hearts will come to you.', about: 'Coins and hearts will come to you.' },
  satchel: {
    name: 'Big satchel',
    found: () => 'A big satchel! You can carry twice as much of everything that gets used up.',
    about: 'It holds twice as much of everything that gets used up.',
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
    about: "Heat and fire can't hurt you, and nothing knocks you back.",
  },
  rimeguard: {
    name: 'Rimeguard',
    found: () => 'The rimeguard! Strike it, and the cold jumps out. You will never slip on ice again.',
    about: 'A blow freezes everything near you. The cold is no trouble, and ice holds still.',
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

  ...KEEPSAKES,
};
