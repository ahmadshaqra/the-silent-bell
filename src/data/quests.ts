import { ECHOES, echoesFound } from '../game/echoes';
import { RESTORED, WHOLE } from '../game/save';
import type { Progress } from '../game/state';
import { CRESTS, RELISHES, type Keepsake } from '../game/types';

/** A favour for somebody, listed in the journal from when it starts. */
export interface Quest {
  title: string;
  started: (p: Progress) => boolean;
  done: (p: Progress) => boolean;
  /** What to do next. */
  hint: (p: Progress) => string;
}

/** Set as favours are done. */
export const THANKED = 'nettie-thanked';
export const SWAPPING = 'nettie-feather';
export const PLANTED = 'linn-flower';
/** Set once Moth has given what this many echoes are worth. */
export const mothFlag = (echoes: number) => `moth-${echoes}`;

const met = (name: string) => (p: Progress) => p.flags.has(`met:${name}`);

/** The Long Swap: who wants each thing, for whoever is carrying it. */
const SWAP_HINTS: Partial<Record<Keepsake, string>> = {
  feather: 'A goose feather makes a fine fishing fly. Corrin is always out on the pier at Heron Coast.',
  herring: 'A smoked herring would cheer somebody who works beside a fire all day. Try Kilngate.',
  coal: 'Coal smoke makes bees sleepy. There is a beekeeper in Goldenbough Orchard.',
  honey: 'Honey is the thing for a sore throat. Somebody in Mothwood has nearly lost their voice.',
  moonsilver: 'Moonsilver rings when you breathe on it. Hilde would know what to do with that.',
};

export const QUESTS: readonly Quest[] = [
  {
    title: "Nettie's Whistle",
    started: (p) => met('nettie')(p) || p.owned.has('whistle'),
    done: (p) => p.flags.has(THANKED),
    hint: (p) => (p.owned.has('whistle') ? 'Take the tin whistle back to Nettie in Bellwick.' : 'Nettie dropped her whistle by the water in the Soft Fen.'),
  },
  {
    title: 'The Long Swap',
    started: (p) => p.flags.has(SWAPPING),
    done: (p) => p.owned.has('song'),
    hint: (p) => Object.entries(SWAP_HINTS).find(([item]) => p.owned.has(item as Keepsake))?.[1] ?? '',
  },
  {
    title: 'The Proving Ring',
    started: met('bram'),
    done: (p) => p.owned.has('coat'),
    hint: () => 'Beat everyone in the ring behind Bram\'s Hall, in Mumblewood, without leaving.',
  },
  {
    title: 'Star Iron',
    started: (p) => p.owned.has('iron') || (met('hilde')(p) && p.owned.has('edge')),
    done: (p) => p.owned.has('temper'),
    hint: (p) => (p.owned.has('iron') ? 'Take the star iron to Hilde.' : 'Something fell on the ridge north of Goldenbough Orchard. Hilde would like a piece of it.'),
  },
  {
    title: 'Plate from the Fire',
    started: (p) => p.flags.has('found:cinder'),
    done: (p) => p.owned.has('clinker'),
    hint: (p) => `Hilde can cast armour out of live cinders. Clods and cindlings leave them behind, out past Deepwood. You have ${p.cinder}.`,
  },
  {
    title: 'Eight Hanks of Silk',
    started: (p) => met('merrin')(p) || p.flags.has('found:silk'),
    done: (p) => p.owned.has('nightsilk'),
    hint: (p) => `Skitters leave silk behind, in the woods to the south. ${met('merrin')(p) ? 'Merrin' : 'Somebody past the orchard'} could weave eight hanks into something. You have ${p.silk}.`,
  },
  {
    title: "The Warden's Watch",
    started: (p) => met('ysolde')(p) || CRESTS.some((crest) => p.owned.has(crest)),
    done: (p) => p.owned.has('warden'),
    hint: (p) => {
      const found = CRESTS.filter((crest) => p.owned.has(crest)).length;
      if (!met('ysolde')(p)) return 'These crests belonged to somebody. The oldest graves in the vale are in the barrow on Cairn Hill.';
      return found === CRESTS.length
        ? 'Take the three crests to Ysolde, in the barrow on Cairn Hill.'
        : `Three wardens never came home: from a hollow oak, a star's grave and a wreck. You have ${found} of their crests.`;
    },
  },
  {
    title: 'A Flower for Linn',
    started: (p) => met('linn')(p) || p.owned.has('snowbell'),
    done: (p) => p.flags.has(PLANTED),
    hint: (p) => (p.owned.has('snowbell') ? "Take the snowbell to Linn's Rest." : "Snowbells used to grow at Linn's Rest. One must have taken root somewhere, even in ash."),
  },
  {
    title: 'Echoes of the Bell',
    started: (p) => met('moth')(p) || echoesFound(p) > 0,
    done: (p) => p.flags.has(mothFlag(ECHOES)),
    hint: (p) =>
      echoesFound(p) === ECHOES
        ? 'You have caught every one. Moth will want to hear them, in the house in Mothwood.'
        : `${echoesFound(p)} of ${ECHOES} caught. They glimmer in quiet corners. Moth, in Mothwood, collects them.`,
  },
  {
    title: "The Cook's Three",
    started: (p) => met('hob')(p) || RELISHES.some((relish) => p.owned.has(relish)),
    done: (p) => p.owned.has('hamper'),
    hint: (p) => {
      const found = RELISHES.filter((relish) => p.owned.has(relish)).length;
      return found === RELISHES.length
        ? 'Take the salt, the saffron and the pepper to Hob, in Cocklehythe.'
        : `Hob, in Cocklehythe, wants cave salt from the strand, saffron from the moor and a fire pepper from the Scald. You have ${found} of them.`;
    },
  },
  {
    title: 'Glass from the Storm',
    started: (p) => met('corliss')(p) || p.owned.has('stormglass'),
    done: (p) => p.owned.has('gale'),
    hint: (p) => (p.owned.has('stormglass') ? 'Take the stormglass to Corliss, in Larkrise.' : 'Corliss, in Larkrise, could put a storm in your sword. It takes stormglass, from somewhere that lightning keeps coming back to. There are caves on Lantern Isle.'),
  },
  {
    title: 'Steel from the Sun',
    started: (p) => p.owned.has('sunsteel') || (met('hilde')(p) && p.owned.has('temper') && p.flags.has(WHOLE)),
    done: (p) => p.owned.has('noon'),
    hint: (p) => (p.owned.has('sunsteel') ? 'Take the sunsteel to Hilde, in Bellwick.' : 'There is a bar of sunsteel in an old kiln at the Glass Pans, in the Scald. A rock was rolled across the door, and not without reason.'),
  },
  {
    title: 'The Echoing Stair',
    started: (p) => p.flags.has(RESTORED),
    done: (p) => p.owned.has('dawn'),
    hint: () => 'A stair has opened in the belfry, at the top of the Steeple. Old enemies wait on it.',
  },
];
