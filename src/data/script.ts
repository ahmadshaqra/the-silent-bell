import { beatenFlag, noteFlag, RESTORED } from '../game/save';
import type { Progress } from '../game/state';
import { BOSSES, type BossKind } from '../game/types';
import { FOLK_LINES, FOLK_THANKS, swap, type Talk } from './folk';
import { SWAPPING, THANKED } from './quests';

const hasPiece = (p: Progress, boss: BossKind) => p.flags.has(noteFlag(boss));
/** The first piece of the bell the player hasn't brought home, by who has it, in the order the story expects. */
const missingPiece = (p: Progress) => BOSSES.find((boss) => boss !== 'maro' && !hasPiece(p, boss));

/** What each NPC says, depending on how far along the player is. */
export const NPC_LINES: Readonly<Record<string, (p: Progress) => Talk>> = {
  ...FOLK_LINES,
  odda: (p) => {
    // Dungeons can be done out of order, so he talks about whichever piece is still missing.
    switch (missingPiece(p)) {
      case undefined:
        return {
          text: "Three notes, a clapper and a rope, and still it won't ring. Somebody is holding it silent.|It can only be Maro. He rang this bell before me. He climbed the Steeple the winter his Linn was lost, and he never came down.|Its door will know the pieces. North, past Cairn Hill. Be kind to him, Fenn, if he'll let you.",
        };
      case 'skein':
        return {
          text: "The clapper! Now, if I had a rope to swing it with. That's gone too. Cut clean, and the end was sticky.|The ropewalk was down in Webwood, south of the Soft Fen. Rocks came down across that road years ago.|But look what you've got over your shoulder.",
        };
      case 'slag':
        return {
          text: "All three notes, and not a sound! Let me look. ... Oh, Fenn. Somebody has had the clapper out of it.|Hilde cast that clapper at the Cinderworks, east past Deepwood. There's been smoke over there again, and nobody left to light a fire.|The way is choked with bramble. But you've a flame for that now.",
        };
      case 'rime':
        return {
          text: "Listen! You can hear the lake again.|The high note is still out there. I dreamed of it, shut up in ice. That will be Rimehold, over Whitestep Pass.|The bridge is gone, but those old mooring posts would hold a hook.",
        };
      case 'gulp':
        return {
          text: "The low note! The ground can feel it already.|But a bell has three, Fenn, and the water took another. Something down in the Drowned Cistern has been humming to itself.|Go east from the ruins, then south through the marsh. The gate answers to a chime no arm could reach. Your boomerang could.",
        };
      default:
        return {
          text: p.owned.has('boomerang')
            ? "A moonwood boomerang! It can snatch things from far away, and leave a beast seeing stars.|The Hush is close now, Fenn. Strike when its eye is open."
            : "Fenn! Thank goodness. The bell has lost its voice.|A thing called the Hush crept out of the ruins and swallowed the sound whole. Without it, the vale won't wake.|Take the forest road east or the lake path south. Both lead to the ruins, and the stairs down to the Undercroft.",
        };
    }
  },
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
      text: !missingPiece(p)
        ? "Maro isn't wicked. He just couldn't bear to hear it ring for everybody else."
        : "Linn used to skip stones off this pier. Maro would ring the noon bell, and she'd run home for soup.|The night of the big storm he fell asleep, and the bell never rang. She was out past Cairn Hill, listening for it.",
    };
  },
  pim: (p) => ({
    text: hasPiece(p, 'hush')
      ? 'I felt that hum in my teeth! Good for business, a bell.|Have a look round. Cracked walls hide things, and I happen to sell what opens them.'
      : "Welcome, welcome! Blastcaps, tonics, and one very fine vessel.|Cracked walls hide things. That's all I'm saying, and the rest is in the price.",
  }),
  hilde: (p) => {
    if (p.owned.has('moonsilver')) return { text: "Is that moonsilver? Breathe on it. Hear that?|I could draw that along the edge and your sword would sing. It's fiddly work, so it's not free, but I'd half do it just to listen.", errand: true };
    if (p.owned.has('iron')) return { text: 'Star iron! I watched that come down. Put it on the bench, quick, before I start crying.|Say the word and I will fold it into your blade.', errand: true };
    if (!p.owned.has('edge')) return { text: "I cast the clapper for that bell. Best thing I ever made, and I haven't heard it in weeks.|Your sword's as dull as a spoon, by the way. I can fix that." };
    if (p.cinder > 0 && !p.owned.has('clinker')) return { text: "Is that a cinder, still going? The ones out east never cool. I've always wanted to cast a suit from them.|Bring me ten, and it's yours for the cost of my time. My time isn't cheap.", errand: true };
    if (p.owned.has('temper')) return { text: "Looks right in your hand. Go for the back, if they're armoured in front." };
    return { text: "Looks right in your hand. I could do better, mind, if I had star iron.|A lump of it came down on the ridge past the orchard, the night of the big storm. Big rocks all round it, they say." };
  },
  ringer: () => ({ text: '...' }),
  tansy: (p) => ({
    text: p.owned.has('boots')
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
  switch (missingPiece(p)) {
    case 'hush':
      return owned.has('boomerang') ? 'Face the Hush, deep in the Undercroft.' : 'Find the Undercroft, beneath the old ruins.';
    case 'gulp':
      return owned.has('grapple') ? 'Face the Gulp at the bottom of the Drowned Cistern.' : 'Open the Drowned Cistern, south of Sighing Marsh.';
    case 'rime':
      return owned.has('lantern') ? 'Melt the heart of Rimehold.' : 'Cross Whitestep Pass, north of the meadow, and enter Rimehold.';
    case 'slag':
      return owned.has('maul') ? 'Put out the furnace at the heart of the Cinderworks.' : 'Burn a way east from Deepwood, and find the Cinderworks.';
    case 'skein':
      return owned.has('cape') ? 'Bring down Mother Skein, at the top of the Threadhouse.' : 'Break the rocks south of the Soft Fen, and find the Threadhouse in Webwood.';
    default:
      return 'Climb the Steeple, east of Cairn Hill. Its door knows all five pieces.';
  }
}

export const NOTE_LINES: Readonly<Record<BossKind, string>> = {
  hush: 'The low note! It hums in your hands, warm as earth.|You feel hardier for holding it. Time to take it home.',
  gulp: 'The middle note! It ripples between your fingers.|You feel hardier for holding it. Time to take it home.',
  rime: 'The high note! It rings clear and cold as starlight.|You feel hardier for holding it. Time to take it home.',
  slag: "The bell's clapper! There is an H stamped on the end, and it is still too hot to hold for long.|You feel hardier for carrying it. Time to take it home.",
  skein: 'The bell rope! Every strand has been washed, and mended, and wound away like something precious.|You feel hardier for holding it. Time to take it home.',
  maro: 'The silence lifts. Beneath it is an old man, tired to the bone.|"I only wanted it to stop," he says. "Would you help me with the rope?"',
};

/** Shown over the vale each time a piece of the bell comes home. */
export const HOMECOMING_LINES: Readonly<Record<Exclude<BossKind, 'maro'>, readonly string[]>> = {
  hush: ['Fenn hung the low note in the bell.', 'Deep down, the ground began to stir.'],
  gulp: ['Fenn hung the middle note in the bell.', 'The rivers remembered which way to run.'],
  rime: ['Fenn hung the high note in the bell.', 'The snow let go of the smallest branches.'],
  slag: ['Fenn hung the clapper in the bell.', 'Far off, the furnace went to sleep at last.'],
  skein: ['Fenn tied a new knot in the old rope.', 'Every web in the wood let go at once.'],
};

/** Every piece that comes home wakes the ringstone outside the place it was kept. */
export const STONE_LINE = 'Where it had been hidden, an old stone woke.';

/** Said the first time there is a ringstone awake to hear a handbell. */
export const HANDBELL_LINE =
  '"Fenn! Don\'t run off just yet," calls Odda.|"The first ringers set a ringstone wherever they worked. Ring a handbell, and any stone that\'s awake will carry you to it."|"They fell asleep with the bell. But each piece that comes home wakes one of them. Here. This was my gran\'s."';

/** The closing line, by how many pieces are home. */
export const PIECES_HOME = [
  '',
  'Two notes were still missing.',
  'One note was still missing.',
  'It should have rung. It had nothing to ring with.',
  'It wanted only a rope.',
  'It should have rung. Somebody was holding it silent.',
] as const;
/** For a piece that turns up after the bell has already been rung. */
export const WHOLE_LINE = 'It had never sounded so much like itself.';

export const ENDING_LINES = [
  'Maro and Fenn took hold of the rope together.',
  'The bell rang once for morning, once for noon,',
  'and once for coming home.',
] as const;

export const LOCKED_LINE = 'Locked tight. It needs a small key.';
export const SEALED_LINE = 'No lock and no handle. Five hollows are carved in the door: three notes, a clapper and a coil of rope.';
