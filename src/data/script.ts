import { beatenFlag, noteFlag, RESTORED } from '../game/save';
import type { Progress } from '../game/state';
import type { Belonging, BossKind, Loot } from '../game/types';
import { THANKED } from './quests';

/** What an NPC says. "|" starts a new page. */
interface Talk {
  text: string;
  /** Remembered once the conversation is over. */
  flag?: string;
  /** Handed over, each way, once the conversation is over. */
  give?: Loot;
  take?: Belonging;
  /** There is still something to do for them, so this gets said even after the ending. */
  errand?: boolean;
}

const hasNote = (p: Progress, boss: BossKind) => p.flags.has(noteFlag(boss));
/** The first note the player hasn't brought home, in the order the story expects. */
const missingNote = (p: Progress) => (['hush', 'gulp', 'rime'] as const).find((boss) => !hasNote(p, boss));

/** What each NPC says, depending on how far along the player is. */
export const NPC_LINES: Readonly<Record<string, (p: Progress) => Talk>> = {
  odda: (p) => {
    // Dungeons can be done out of order, so he talks about whichever note is still missing.
    switch (missingNote(p)) {
      case undefined:
        return {
          text: "All three notes, and still it won't ring. Somebody is holding it silent.|It can only be Maro. He rang this bell before me. He climbed the Steeple the winter his Linn was lost, and he never came down.|Its door will know the notes. North, past Cairn Hill. Be kind to him, Fenn, if he'll let you.",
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
    if (p.flags.has(THANKED)) return { text: 'TWEET! See? He comes when I call now.|Mostly he comes for the bread.' };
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
      take: 'whistle',
      errand: true,
    };
  },
  corrin: (p) => ({
    text: !missingNote(p)
      ? "Maro isn't wicked. He just couldn't bear to hear it ring for everybody else."
      : "Linn used to skip stones off this pier. Maro would ring the noon bell, and she'd run home for soup.|The night of the big storm he fell asleep, and the bell never rang. She was out past Cairn Hill, listening for it.",
  }),
  pim: (p) => ({
    text: hasNote(p, 'hush')
      ? 'I felt that hum in my teeth! Good for business, a bell.|Have a look round. Cracked walls hide things, and I happen to sell what opens them.'
      : "Welcome, welcome! Blastcaps, tonics, and one very fine vessel.|Cracked walls hide things. That's all I'm saying, and the rest is in the price.",
  }),
  hilde: (p) => ({
    text: p.owned.has('edge')
      ? "Looks right in your hand. Go for the back, if they're armoured in front."
      : "I cast the clapper for that bell. Best thing I ever made, and I haven't heard it in weeks.|Your sword's as dull as a spoon, by the way. I can fix that.",
  }),
  ringer: () => ({ text: '...' }),
  tansy: (p) => ({
    text: p.owned.has('boots')
      ? "Look at you go! Caps by the ten, cheaper than Pim's. Don't tell Pim."
      : "Off the boat and onto your feet! Swift boots, barely worn.|And caps by the ten, cheaper than Pim's. Don't tell Pim.",
  }),
};

/** What everybody says first once the bell has been rung again. */
export const THANKS: Readonly<Record<string, string>> = {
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
  const waiting = (['hush', 'gulp', 'rime', 'maro'] as const).find((boss) => p.flags.has(beatenFlag(boss)) && !hasNote(p, boss));
  if (waiting) return 'Go back for the note that was left behind.';
  if (p.flags.has(RESTORED)) return 'The bell rings again. The vale is yours to wander.';
  switch (missingNote(p)) {
    case 'hush':
      return p.owned.has('boomerang') ? 'Face the Hush, deep in the Undercroft.' : 'Find the Undercroft, beneath the old ruins.';
    case 'gulp':
      return p.owned.has('grapple') ? 'Face the Gulp at the bottom of the Drowned Cistern.' : 'Open the Drowned Cistern, south of Sighing Marsh.';
    case 'rime':
      return p.owned.has('lantern') ? 'Melt the heart of Rimehold.' : 'Cross Whitestep Pass, north of the meadow, and enter Rimehold.';
    default:
      return 'Climb the Steeple, east of Cairn Hill. Its door answers to three notes.';
  }
}

export const NOTE_LINES: Readonly<Record<BossKind, string>> = {
  hush: "The low note! It hums in your hands, warm as earth.|You feel hardier for holding it. Time to take it home.",
  gulp: 'The middle note! It ripples between your fingers.|You feel hardier for holding it. Time to take it home.',
  rime: 'The high note! It rings clear and cold as starlight.|You feel hardier for holding it. Time to take it home.',
  maro: 'The silence lifts. Beneath it is an old man, tired to the bone.|"I only wanted it to stop," he says. "Would you help me with the rope?"',
};

/** Shown over the vale each time a note comes home. */
export const HOMECOMING_LINES: Readonly<Record<Exclude<BossKind, 'maro'>, readonly string[]>> = {
  hush: ['Fenn hung the low note in the bell.', 'Deep down, the ground began to stir.'],
  gulp: ['Fenn hung the middle note in the bell.', 'The rivers remembered which way to run.'],
  rime: ['Fenn hung the high note in the bell.', 'The snow let go of the smallest branches.'],
};

/** The closing line, by how many notes are home. */
export const NOTES_HOME = ['', 'Two notes were still missing.', 'One note was still missing.', 'It should have rung. Somebody was holding it silent.'] as const;

export const ENDING_LINES = [
  'Maro and Fenn took hold of the rope together.',
  'The bell rang once for morning, once for noon,',
  'and once for coming home.',
] as const;

export const LOCKED_LINE = 'Locked tight. It needs a small key.';
export const SEALED_LINE = 'No lock and no handle. Three hollows are carved in the door, each the shape of a note.';
