import { beatenFlag, noteFlag } from '../game/save';
import type { Progress } from '../game/state';
import type { BossKind, Loot } from '../game/types';

/** What an NPC says. "|" starts a new page. */
interface Talk {
  text: string;
  /** Remembered once the conversation is over. */
  flag?: string;
  /** Handed over once the conversation is over. */
  give?: Loot;
}

/** What each NPC says, depending on how far along the player is. */
export const NPC_LINES: Readonly<Record<string, (p: Progress) => Talk>> = {
  odda: (p) => ({
    text: p.owned.has('boomerang')
      ? "A moonwood boomerang! It can snatch things from far away, and leave a beast seeing stars.|The Hush is close now, Fenn. Strike when its eye is open."
      : "Fenn! Thank goodness. The bell has lost its voice.|A thing called the Hush crept out of the ruins and swallowed the sound whole. Without it, the vale won't wake.|Take the forest road east or the lake path south. Both lead to the ruins, and the stairs down to the Undercroft.",
  }),
};

/** One line on the pause screen, to remind the player what they were doing. */
export function objective({ flags }: Progress): string {
  if (flags.has(noteFlag('hush'))) return 'Take the note home to Odda.';
  if (flags.has(beatenFlag('hush'))) return 'Pick up the note the Hush left behind.';
  return 'Find the Undercroft, beneath the ruins.';
}

export const NOTE_LINES: Readonly<Record<BossKind, string>> = {
  hush: "The bell's voice! It hums in your hands, warm as morning.|Time to take it home.",
};

export const ENDING_LINES = ['Fenn hung the voice back in the bell.', 'It rang once, and the vale woke up.'] as const;

export const LOCKED_LINE = 'Locked tight. It needs a small key.';
export const SEALED_LINE = 'No lock, no handle. Three hollows are carved in the door, each the shape of a note.';
