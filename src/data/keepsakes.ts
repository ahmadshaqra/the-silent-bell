import type { Keepsake } from '../game/types';
import type { ItemInfo } from './items';

/** Things that are no use to Fenn, and just what somebody else has been looking for. */
export const KEEPSAKES: Readonly<Record<Keepsake, ItemInfo>> = {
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
  stormglass: {
    name: 'Stormglass',
    found: () => 'A lump of stormglass! Lightning made it, and it has not finished. A glass-smith would give a great deal to see this.',
    about: 'Lightning made it. A glass-smith would want it.',
  },
  sunsteel: {
    name: 'Sunsteel',
    found: () => 'A bar of sunsteel! It is noon inside it. Hilde has talked about this for as long as you have known her.',
    about: 'It is always noon inside it. Hilde would want this.',
  },
  salt: { name: 'Cave salt', found: () => 'A crust of cave salt, pink as a shell. A cook would be glad of it.', about: 'Pink as a shell. A cook would be glad of it.' },
  saffron: { name: 'Moor saffron', found: () => 'A twist of moor saffron. It took somebody a whole autumn to pick this much.', about: 'A whole autumn of picking. A cook would be glad of it.' },
  pepper: { name: 'Fire pepper', found: () => 'A fire pepper! You can feel it through the bag. A cook would be glad of it.', about: 'You can feel it through the bag. A cook would be glad of it.' },
  oakcrest: { name: 'Oak crest', found: () => 'A badge with an oak leaf on it, very old. A warden must have worn this once.', about: 'A warden wore it once. It belongs with two others.' },
  starcrest: { name: 'Star crest', found: () => 'A badge with a star on it, very old. A warden must have worn this once.', about: 'A warden wore it once. It belongs with two others.' },
  tidecrest: { name: 'Tide crest', found: () => 'A badge with a wave on it, very old. A warden must have worn this once.', about: 'A warden wore it once. It belongs with two others.' },
  snowbell: { name: 'Snowbell', found: () => 'A snowbell, growing where nothing should. Somebody used to love these.', about: 'Somebody used to love these.' },
};
