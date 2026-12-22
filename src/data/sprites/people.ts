import { mirrored, recoloured, type Pixels } from '../../engine/sprites';

/** Face and clothes shared by the villagers. H is hair, C the coat and D its shaded side. */
const FACE = ['..0pj0jj', '...0jjjp', '...0jjjj'];
const COAT = ['..0CCCjj', '.0CCCCCC', '.0CDCCCC', '.0pDCCCC', '..0DCCCC', '..0DDDDD', '...00000'];

/** Two frames: standing, and settled one pixel lower as they breathe out. */
function villager(name: string, half: Pixels, colours: Record<string, string>): Record<string, Pixels> {
  const stand = recoloured(mirrored(half), colours);
  const settle = ['.'.repeat(16), ...stand.filter((_, i) => i !== stand.length - 3)];
  return { [`${name}0`]: stand, [`${name}1`]: settle };
}

export const PEOPLE_ART: Record<string, Pixels> = {
  odda0: [
    '................',
    '.....000000.....',
    '...0055445500...',
    '..045555555540..',
    '..045555555540..',
    '..04jjjjjjjj40..',
    '..0pj0jjjj0jp0..',
    '...0jjjppjjj0...',
    '...0555555550...',
    '..074555555470..',
    '.07774555547770.',
    '.07877455477870.',
    '.0p7877447787p0.',
    '..078877778870..',
    '..077777777770..',
    '...0000000000...',
  ],
  odda1: [
    '................',
    '................',
    '.....000000.....',
    '...0055445500...',
    '..045555555540..',
    '..04jjjjjjjj40..',
    '..0pjjjjjjjjp0..',
    '...0j0jppj0j0...',
    '...0555555550...',
    '..074555555470..',
    '.07774555547770.',
    '.07877455477870.',
    '.0p7877447787p0.',
    '..078877778870..',
    '..077777777770..',
    '...0000000000...',
  ],
  // Pim, in a shopkeeper's cap.
  ...villager('pim', ['........', '.....000', '...00nnn', '..0nnnnn', '.0000000', '..0Hjjjj', '..0pj0jj', '...0jjjj', '...0HHHj', ...COAT], { H: 'g', C: 'l', D: 'k' }),
  // Hilde, hair up and a band round her brow.
  ...villager('hilde', ['......00', '.....0HH', '...000HH', '..0HHHHH', '..0ccccc', '..0Hjjjj', ...FACE, '..0CChhh', '.0CChhhh', '.0CDhhhh', '.0pDhhhh', '..0Dhhhh', '..0Dgggg', '...00000'], { H: 'm', C: 'v', D: 'u' }),
  // Corrin, under a wide straw hat.
  ...villager('corrin', ['.....000', '....0iii', '....0jii', '.000hhhh', '0iiiiiii', '.0000jjj', ...FACE, ...COAT], { C: 'c', D: 'b' }),
  // Tansy, in a traveller's headscarf.
  ...villager('tansy', ['........', '.....000', '...00rrr', '..0rrqrr', '.0rrrrrr', '.00Hjjjj', ...FACE, '..0CCnnn', ...COAT.slice(1)], { H: 'f', C: 'q', D: 's' }),
  // Maro once the bell is off his head: white hair, long beard, the same robe.
  ...villager('ringer', ['........', '.....000', '...00444', '..044555', '.0445555', '.04pjjjj', ...FACE, '..044555', '.0CC4555', '.0CDC455', '.0pDCC45', '..0DCCCC', '..0DDDDD', '...00000'], { C: 't', D: 's' }),
  // Nettie, small, with pigtails.
  ...villager(
    'nettie',
    ['........', '........', '........', '.....000', '...00HHH', '.00HHHHH', '0H0HHHHH', '0H0Hjjjj', '.00pj0jj', '...0jjjp', '...0CCCj', '..0CCCCC', '..0pDCCC', '...0DCCC', '...0DDDD', '....0000'],
    { H: 'h', C: 'a', D: '9' },
  ),
};
