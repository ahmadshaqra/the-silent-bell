import type { Progress } from '../game/types';

/** What each NPC says, depending on how far along the player is. "|" starts a new page. */
export const NPC_LINES: Readonly<Record<string, (p: Progress) => string>> = {
  odda: (p) =>
    p.hasBoomerang
      ? "A moonwood boomerang! It can snatch things from far away, and leave a beast seeing stars.|The Hush is close now, Fenn. Strike when its eye is open."
      : "Fenn! Thank goodness. The bell has lost its voice.|A thing called the Hush crept out of the ruins and swallowed the sound whole. Without it, the vale won't wake.|Take the forest road east or the lake path south. Both lead to the ruins, and the stairs down to the Undercroft.",
};

export const LOOT_LINES = {
  key: 'You found a small key! It will open one locked door.',
  boomerang: 'You found the moonwood boomerang! Press K or X to throw it.|It stuns enemies, fetches things out of reach and rings distant chimes.',
  coins: (amount: number) => `You found ${amount} coins!`,
} as const;

export const VOICE_LINE = "The bell's voice! It hums in your hands, warm as morning.|Time to take it home.";

export const ENDING_LINES = ['Fenn hung the voice back in the bell.', 'It rang once, and the vale woke up.'] as const;

export const LOCKED_LINE = 'Locked tight. It needs a small key.';
