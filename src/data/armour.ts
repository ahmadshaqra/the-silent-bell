import type { Armour } from '../game/types';
import type { PALETTE } from './palette';

interface ArmourInfo {
  /** Shown in place of a suit that hasn't been found yet. */
  hint: string;
  /** The colour it leaves in the air when it dashes. */
  streak: keyof typeof PALETTE;
}

/** Names and descriptions are with the other items, and what each suit does is in tuning.ts. */
export const ARMOUR_INFO: Readonly<Record<Armour, ArmourInfo>> = {
  coat: { hint: "Bram, in Mumblewood, hands one on to whoever clears the Proving Ring.", streak: 'i' },
  magpie: { hint: 'Somebody out past the dunes sells fine clothes to people with more money than sense.', streak: 'd' },
  thorns: { hint: 'Something is growing inside a dead oak, east of the orchard.', streak: '9' },
  nightsilk: { hint: 'Skitters leave good silk behind. A weaver past the orchard could do something with it.', streak: 'r' },
  clinker: { hint: 'Hilde could cast a suit, if she had enough cinders that were still alight.', streak: 'n' },
  rimeguard: { hint: 'Whatever fell on Starfall Ridge went on falling. It is very cold down there.', streak: 'e' },
  tide: { hint: 'The Merrow went down off the western sands, with all that was aboard.', streak: 'd' },
  warden: { hint: 'The first warden of the bell was buried in it. She may want something in return.', streak: 'o' },
};
