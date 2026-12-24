import { beatenFlag, noteFlag, RESTORED, WHOLE } from '../game/save';
import type { Progress } from '../game/state';
import { BOSSES, type BossKind } from '../game/types';
import { FOLK_LINES, FOLK_THANKS, swap, type Talk } from './folk';
import { SWAPPING, THANKED } from './quests';
import { STORY } from './story';

const hasPiece = (p: Progress, boss: BossKind) => p.flags.has(noteFlag(boss));
/** Who has the first thing the bell is still missing, in the order the story expects. When it has everything, that leaves Maro. */
const nextPiece = (p: Progress) => BOSSES.find((boss) => !hasPiece(p, boss)) ?? 'maro';

/** What each NPC says, depending on how far along the player is. */
export const NPC_LINES: Readonly<Record<string, (p: Progress) => Talk>> = {
  ...FOLK_LINES,
  // Dungeons can be done out of order, so he talks about whichever piece is still missing.
  odda: (p) => ({ text: STORY[nextPiece(p)].odda(p) }),
  nettie: (p) => {
    if (p.flags.has(SWAPPING)) return { text: 'TWEET! See? He comes when I call now.|Mostly he comes for the bread.' };
    if (p.flags.has(THANKED)) {
      return {
        text: "He came back! And he left you this. Well, he left it on my bed, but I'm giving it to you.|Corrin ties feathers on hooks to fool the fish. I think that's mean. But he might swap you something.",
        give: { item: 'feather', amount: 1 },
        flag: SWAPPING,
        errand: true,
      };
    }
    if (!p.owned.has('whistle')) {
      return {
        text: "I dropped my whistle in the Soft Fen, and now my goose won't come home.|It's down by the water, south of the road. I'm not allowed to go that far.",
        errand: true,
      };
    }
    return {
      text: "My whistle! You found it!|TWEET! Oh, he'll be so pleased. Here. Gran says this is for somebody brave, and that's you.",
      flag: THANKED,
      give: { item: 'vessel', amount: 1 },
      take: ['whistle'],
      errand: true,
    };
  },
  corrin: (p) => {
    if (p.owned.has('feather')) {
      return swap('feather', 'herring', "Goose! Nettie's goose, unless I'm mistaken. That will tie a beauty.|Here, take a herring. Smoked it myself. Somebody who works by a fire would thank you for it.");
    }
    return {
      text: nextPiece(p) === 'maro'
        ? "Maro isn't wicked. He just couldn't bear to hear it ring for everybody else."
        : p.flags.has(WHOLE)
          ? "I'm on this pier in all weathers, and I see who comes and goes. The week after the storm, Maro went by me five times. A different road each time, and always something under his coat.|He'd come back without it, and he'd sit down there where Linn used to sit. I ought to have gone and sat with him."
          : "Linn used to skip stones off this pier. Maro would ring the noon bell, and she'd run home for soup.|The night of the big storm he fell asleep, and the bell never rang. She was out past Cairn Hill, listening for it.",
    };
  },
  pim: (p) => ({
    text: hasPiece(p, 'hush')
      ? 'I felt that hum in my teeth! Good for business, a bell.|Have a look round. Cracked walls hide things, and I happen to sell what opens them.'
      : "Welcome, welcome! Blastcaps, tonics, and one very fine vessel.|Cracked walls hide things. That's all I'm saying, and the rest is in the price.",
  }),
  hilde: (p) => {
    if (p.owned.has('sunsteel')) return { text: "I ordered that bar twenty years ago, and I never once had the nerve to go and fetch it.|Give me the blade. And don't look straight at it while I'm working.", errand: true };
    if (p.owned.has('moonsilver')) return { text: "Is that moonsilver? Breathe on it. Hear that?|I could draw that along the edge and your sword would sing. It's fiddly work, so it's not free, but I'd half do it just to listen.", errand: true };
    if (p.owned.has('iron')) return { text: 'Star iron! I watched that come down. Put it on the bench, quick, before I start crying.|Say the word and I will fold it into your blade.', errand: true };
    if (!p.owned.has('edge')) return { text: "I cast the clapper for that bell. Best thing I ever made, and I haven't heard it in weeks.|Your sword's as dull as a spoon, by the way. I can fix that." };
    if (p.cinder > 0 && !p.owned.has('clinker')) return { text: "Is that a cinder, still going? The ones out east never cool. I've always wanted to cast a suit from them.|Bring me ten, and it's yours for the cost of my time. My time isn't cheap.", errand: true };
    if (p.flags.has(WHOLE) && p.owned.has('temper') && !p.owned.has('noon')) {
      return { text: "There's one thing better than star iron, and that's sunsteel. The potters in the Scald fired me a bar of it once. Then something went wrong with their last batch, and they rolled a rock across the door.|If you're ever down that way, with a maul and a warm lantern...", errand: true };
    }
    if (p.owned.has('temper')) return { text: "Looks right in your hand. Go for the back, if they're armoured in front." };
    return { text: "Looks right in your hand. I could do better, mind, if I had star iron.|A lump of it came down on the ridge past the orchard, the night of the big storm. Big rocks all round it, they say." };
  },
  ringer: () => ({ text: '...' }),
  tansy: (p) => ({
    text: p.owned.has('boots') || p.owned.has('windboots')
      ? "Look at you go! Caps by the ten, cheaper than Pim's. Don't tell Pim."
      : "Off the boat and onto your feet! Swift boots, barely worn.|And caps by the ten, cheaper than Pim's. Don't tell Pim.",
  }),
};

/** What everybody says first once the bell has been rung again. */
export const THANKS: Readonly<Record<string, string>> = {
  ...FOLK_THANKS,
  odda: "Listen to that, Fenn! Morning, noon and home again. I'd forgotten how it sits in the chest.|You carried that sound back in your own two hands. Thank you. The whole vale thanks you.",
  nettie: 'I heard it! I heard it right through my pillow!|Thank you, Fenn! My goose says thank you too. He bit me, but he meant it nicely.',
  corrin: 'It carried clear across the water at noon, and I put my rod down and just stood there.|Thank you, Fenn. Linn would have run all the way home.',
  pim: "There's our hero! Customers up to the rafters since the bell came back, and every one of them smiling.|Thank you, Fenn. I'd give you a discount, but I've my reputation to think of.",
  hilde: "That's my clapper you're hearing. Every stroke of it.|Thank you, Fenn. I'd have gone to my grave thinking nobody would ring it again.",
  tansy: 'I heard it from three bays out, and I knew somebody had gone and done it. Turned the boat right round.|Thank you, Fenn. I never had a harbour that rang me in before.',
  ringer: "I ring it at noon now. My hands shake, but the rope doesn't mind.|I was so sure that quiet was all I had left of her. You came all that way up to tell me otherwise.|Thank you, Fenn. For the bell, and for the rest of it.",
};

/** One line on the pause screen, to remind the player what they were doing. */
export function objective(p: Progress): string {
  const { owned, flags } = p;
  if (BOSSES.some((boss) => flags.has(beatenFlag(boss)) && !hasPiece(p, boss))) return 'Go back for what was left behind.';
  if (flags.has(RESTORED)) {
    return owned.has('dawn') ? 'The bell rings again. The vale is yours to wander.' : 'The bell rings again. Something still echoes above the belfry.';
  }
  return STORY[nextPiece(p)].objective(p);
}

export const LOCKED_LINE = 'Locked tight. It needs a small key.';
/** What a sealed door says to somebody without everything it wants. */
export const sealedLine = (wants: number): string =>
  wants === 5
    ? 'No lock and no handle. Five hollows are carved in the door: three notes, a clapper and a coil of rope.'
    : `No lock and no handle. ${wants === 9 ? 'Nine' : 'Ten'} hollows are carved in the door: three notes, a clapper, a rope, and ${wants === 9 ? 'four' : 'five'} strokes of a bell.`;
