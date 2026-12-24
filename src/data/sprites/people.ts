import { mirrored, recoloured, type Pixels } from '../../engine/sprites';
import { THING_ART } from './things';

/** Face and clothes shared by the villagers. H is hair, C the coat and D its shaded side. */
export const FACE = ['..0pj0jj', '...0jjjp', '...0jjjj'];
export const COAT = ['..0CCCjj', '.0CCCCCC', '.0CDCCCC', '.0pDCCCC', '..0DCCCC', '..0DDDDD', '...00000'];

/** Two frames: standing, and settled one pixel lower as they breathe out. */
export function villager(name: string, half: Pixels, colours: Record<string, string>): Record<string, Pixels> {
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
  // Bram the swordmaster: bald, broad, and a moustache you could hang a coat on.
  ...villager('bram', ['........', '....0000', '...0jjjj', '..0jjjjj', '..0jjjjj', '..0lllll', '..0pjjjj', '..0pj0jj', '...0jHHj', '...0HHHH', '..0CCHjj', '.0CCCCCC', '.0CDCnnn', '.0pDCCCC', '..0DDDDD', '...00000'], { H: 'f', C: '3', D: '2' }),
  // Moth, listening, in a long hood with pale tufts.
  ...villager('moth', ['..0.....', '..040.00', '...04055', '...00555', '..045555', '..045000', '..050jjj', '..050c0j', '..045jjj', '..0455jj', '..0CC555', '.0CCCC55', '.0CDCCC5', '.0pDCCCC', '..0DDDDD', '...00000'], { C: 'v', D: 'u' }),
  // Juno, soot to the elbows.
  ...villager('juno', ['........', '.....000', '...00HHH', '..0HHHHH', '.0HHHHHH', '.0HHjjjj', '..0pj0jj', '..01jjjp', '...01jjj', '..0CCjjj', '.0CCnnnn', '.0CDnnnn', '.02Dnnnn', '..0Dgggg', '..0DDDDD', '...00000'], { H: '1', C: 'm', D: 'l' }),
  // Ossie, in a beekeeper's hat and veil.
  ...villager('ossie', ['........', '....0000', '...0oooo', '...0oooo', '.0000000', '0ooooooo', '.0004545', '..05pj0j', '..04jjjp', '..05jjjj', '..0C4545', '.0CCCCCC', '.0CDCCCC', '.0pDCCCC', '..0DDDDD', '...00000'], { C: 'o', D: 'n' }),
  // Sable, wrapped up against the sand.
  ...villager('sable', ['........', '.....000', '...00eee', '..0eeeee', '.0eeeeee', '.0eedddd', '..0pj0jj', '..0ddddd', '..0eeddd', '..0CCeee', '.0CCCCCe', '.0CDCCCC', '.0pDCCCC', '..0DCCCC', '..0DDDDD', '...00000'], { C: 'i', D: 'h' }),
  // Merrin the weaver, with a measure round her neck.
  ...villager('merrin', ['......00', '.....0HH', '...000HH', '..0HHHHH', '.0HHHHHH', '.0HHjjjj', ...FACE, '..0oCCjj', '.0CCoCCC', '.0CDCoCC', '.0pDCCoC', '..0DCCCo', '..0DDDDD', '...00000'], { H: '4', C: '7', D: '6' }),
  // Quill, dressed as somebody else entirely.
  ...villager('quill', ['..00....', '..050...', '...05000', '..000111', '.0111111', '.00jjjjj', '..0pj0jj', '..0jjjjp', '...0jjjj', '..011555', '.0111555', '.01u1155', '.0p1u155', '..01u115', '..011111', '...00000'], {}),
  // Ysolde, the first warden, who has been here for some time.
  ...villager(
    'ysolde',
    ['....0...', '...0e000', '..0eevvv', '..0evvve', '..0vvvee', '..0vjjjj', ...FACE, '.00CCCee', '0eCCCCee', '0eDCCCen', '.0jDCCee', '..0DCCCC', '..0D0DDC', '...0.0D0'],
    { j: '5', p: 'e', C: 'd', D: 'c' },
  ),
  // Linn has only her stone, but people do talk to it.
  linn0: THING_ART.grave,
  linn1: THING_ART.grave,
  // Nettie, small, with pigtails.
  ...villager(
    'nettie',
    ['........', '........', '........', '.....000', '...00HHH', '.00HHHHH', '0H0HHHHH', '0H0Hjjjj', '.00pj0jj', '...0jjjp', '...0CCCj', '..0CCCCC', '..0pDCCC', '...0DCCC', '...0DDDD', '....0000'],
    { H: 'h', C: 'a', D: '9' },
  ),
};
