import type { Progress } from '../game/state';

/** A favour for somebody, listed in the journal from when it starts. */
export interface Quest {
  title: string;
  started: (p: Progress) => boolean;
  done: (p: Progress) => boolean;
  /** What to do next. */
  hint: (p: Progress) => string;
}

export const THANKED = 'nettie-thanked';

export const QUESTS: readonly Quest[] = [
  {
    title: "Nettie's Whistle",
    started: (p) => p.flags.has('met:nettie') || p.owned.has('whistle'),
    done: (p) => p.flags.has(THANKED),
    hint: (p) => (p.owned.has('whistle') ? 'Take the tin whistle back to Nettie in Bellwick.' : 'Nettie dropped her whistle by the water in the Soft Fen.'),
  },
];
