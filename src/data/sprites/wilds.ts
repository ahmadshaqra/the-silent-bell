import { mirrored, recoloured, type Pixels } from '../../engine/sprites';

const wyrmMouth = ['....0000', '...0qrrr', '..0qrrrr', '..0q00rr', '..0q50rr', '..0qrr00', '..0qr0kk', '..0qr05k', '..0qqr00', '..0qrrrr'];
const sand = ['.00hqqqq', '0hiihhhh', '.0hhiiii', '..000000'];

const skitterBody = ['.....000', '...00qqq', '...0qrrq', '...0qrqq', '...0qqqq', '...00oq0', '..0qq0oq', '..0qqqqq', '...00kk0'];
/** Legs down each side of the skitter's body. */
const withLegs = (legs: Pixels) => mirrored(skitterBody.map((row, i) => legs[i] + row));

const skein = mirrored([
  '......00000000',
  '....00qqqqqqqq',
  '...0qqrrqqqqqq',
  '..0qqrrqqqqqqq',
  '..0qrrqqqqqq00',
  '.0qqrqqqqqq0oo',
  '.0qqqqqqqq0oon',
  '.0qqqqqqqq0onn',
  '.0sqqqqqq0onnn',
  '.0ssqqqqq00000',
  '..0ssqqqqqqq0n',
  '..0sssqqqqqqq0',
  '...0ssssssqqqq',
  '....00ssssssss',
  '......00000000',
  '.....0qqqqqqqq',
  '....0qq00qq00q',
  '....0q0oo00oo0',
  '....0qq00qq00q',
  '....0sqqqqqqqq',
  '.....0ssq0550q',
  '......00005500',
  '.........0550.',
]);

/** The ones that burrow, scuttle and spin. */
export const WILD_ART: Record<string, Pixels> = {
  // Sand wyrm: a travelling hump, and then teeth.
  mound0: mirrored(['....0000', '..00hiii', '.0hiijjj', '0hiijjii', '.0hhiiii', '..000000']),
  mound1: mirrored(['........', '...00000', '..0hiijj', '0hhijjji', '0hiiiiii', '.0000000']),
  digger0: mirrored([...wyrmMouth, '..0qqqrr', '..0qrrrr', ...sand]),
  digger1: mirrored([...wyrmMouth, '..0qqqrr', ...sand]),
  diggerTired: mirrored(['....0000', '...0qrrr', '..0qrrrr', '..0qrrrr', '..0q00rr', '..0qrrrr', '..0qr000', '..0qqrrr', ...sand]),
  // Skitter: all legs.
  skitter0: withLegs(['.qq..', 'q..q.', 'q...q', '..qq.', '.q..q', 'q..qq', 'q.q..', '..qqq', '.q...']),
  skitter1: withLegs(['..qq.', '.q..q', 'q...q', '.qqq.', 'q...q', '..qqq', '.q...', '.qqqq', 'q....']),
  skein,
  skeinBelly: recoloured([...skein].reverse(), { q: 'r', r: 'p', o: 'k', n: 'k', '5': '4' }),
  web0: ['..555..', '.5...5.', '5.5.5.5', '5..5..5', '5.5.5.5', '.5...5.', '..555..'],
  web1: ['..5.5..', '.55555.', '55.5.55', '.55555.', '55.5.55', '.55555.', '..5.5..'],
  /** A curtain of webbing, across a gap the size of a door. */
  web: [
    '5...4..55..4...5',
    '.5..4.5..5.4..5.',
    '..5.4544445.4.5.',
    '...554....455...',
    '4444545..5454444',
    '..5.4.4554.4.5..',
    '.5.4.455554.4.5.',
    '5.4.455444554.4.',
    '5.4.45544554..45',
    '.5.4.455554.4.5.',
    '..5.4.4554.4.5..',
    '4444545..5454444',
    '...554....455...',
    '..5.4544445.4.5.',
    '.5..4.5..5.4..5.',
    '5...4..55..4...5',
  ],
};
