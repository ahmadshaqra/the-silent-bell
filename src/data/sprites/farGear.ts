import { mirrored, recoloured, type Pixels } from '../../engine/sprites';
import { FOOD_ART } from './far';
import { GEAR_ART, scroll } from './gear';
import { ITEM_ART } from './items';
import { KEEPSAKE_ART } from './keepsakes';

/** A calling: what one stroke of the bell is for, held in a shape. The colour says which. */
const calling = (light: string, dark: string): Pixels =>
  recoloured(mirrored(['.....0', '....05', '..00oo', '.0nnoo', '.0noo5', '0nnoo5', '0nnnoo', '0hnnoo', '.0hnno', '.0hhnn', '..00hh', '....00']), { o: light, n: dark, h: '0' });

/** What there is to find, buy and learn beyond the old vale. */
export const FAR_GEAR_ART: Record<string, Pixels> = {
  ...FOOD_ART,
  callStorm: calling('d', 'c'),
  callDusk: calling('m', 'q'),
  callNoon: calling('o', 'n'),
  callDawn: calling('r', 'l'),
  callFarewell: calling('5', '3'),
  fins: ['....00..00..', '...0dd00dd0.', '...0cd00cd0.', '..0cdd00ddc0', '..0cdc00cdc0', '.0ccdc00cdcc', '.0cdcd00dcdc', '0ccdcd00dcdc', '0cdccd00dccd', '0bcbcb00bcbc', '.000000000000'.slice(1)],
  windcloak: recoloured(GEAR_ART.cape, { d: '5', c: 'e', e: 'r' }),
  quake: ['...000000...', '..04444330..', '.0443nn3320.', '044no33n3320', '04n3nn33n320', '0n3n33n3n320', '03n3nn3n3220', '033n33n32220', '.0333nn3220.', '..02222220..', '...000000...'],
  lens: ['...00000....', '..0nnnnn0...', '.0n5ooom n0..'.replace(' ', ''), '0n5orrrrmn0.', '0no5rrrrrn0.', '0nor5rrrrn0.', '0norr5rrmn0.', '.0nmrrrmn0..', '..0nnnnnn0..', '...000000g0.', '........0gg0', '.........00.'],
  twinstep: scroll('5ll5llll5'.slice(0, 9)),
  hamper: mirrored(['...000', '..0g00', '.0g0..', '000000', '0iihii', '000000', '0hihih', '0ihihi', '0hihih', '0ihihi', '.00000']),
  phial: mirrored(['..0000', '..0nno', '..0000', '...0e5', '..0ee5', '.0ee55', '.0elll', '.0elml', '.0elll', '..0ekk', '...000']),
  gale: recoloured(ITEM_ART.edge, { '5': 'e', '4': 'c' }),
  noon: recoloured(ITEM_ART.edge, { '5': 'o', '4': 'm', n: 'k' }),
  winter: recoloured(ITEM_ART.edge, { '4': 'e', n: 'v', h: 'u' }),
  stormglass: ['.....00.....', '....0e50....', '...0eec0....', '...0e5cc0...', '..0eeo5c0...', '..0e5ooc00..', '.0ee5cococ0.', '.0eccco5cb0.', '0eecccoccb0.', '0ccccccbbb0.', '.000000000..'],
  sunsteel: recoloured(KEEPSAKE_ART.moonsilver, { e: 'n', d: 'm' }).map((row) => row.replaceAll('5', 'o')),
};

/** Things to do with the sea. */
export const SEA_ART: Record<string, Pixels> = {
  boat: [
    '0.....................00',
    '00...................0h0',
    '0h00000000000000000000h0',
    '0ihgggggggggggggggggghi0',
    '0iihffffffffffffffffhii0',
    '0hiiiiiiiiiiiiiiiiiiiih0',
    '.0hhhhhhhhhhhhhhhhhhhh0.',
    '.0llllllllllllllllllll0.',
    '..0gggggggggggggggggg0..',
    '...0ggggggggggggggff0...',
    '....0000000000000000....',
  ],
  gull0: ['.00.......00.', '0550.....0550', '.0555000555 0.'.replace(' ', ''), '..0055555n0..', '....04440....', '.....000.....'],
  gull1: ['.............', '.....000.....', '..00555550n..', '.0555555550..', '055004440550.', '000..000..00.'],
};
