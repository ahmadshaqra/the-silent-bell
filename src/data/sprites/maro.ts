import { mirrored, type Pixels } from '../../engine/sprites';

/** Sets a jagged crack down the right side of the bell he wears. */
const cracked = (px: Pixels) =>
  px.map((row, y) => {
    const x = [13, 14, 13, 12, 13][y - 3];
    return x === undefined ? row : `${row.slice(0, x)}0${row.slice(x + 1)}`;
  });

const helm = (eye: string) => [
  '.........00',
  '........0gg',
  '.......0000',
  '......0hnno',
  '.....0hnnoo',
  '.....0hnnoo',
  '.....0hnnoo',
  '....0hhnnoo',
  '....0h000no',
  `....0h0${eye}0nn`,
  '...0hhnnnnn',
  '...0ggggggg',
  '...00000000',
];
const hem = ['...0sttttst', '...0sttttst', '...0ssttsst', '....0sstsst'];
const robe = ['....0sssqqq', '...0ssttqqs', '..0ssttttss', '..0stttttts', '.0ssttttstt', '.0stttttstt', '.0j0ttttstt', '..00ttttstt', ...hem];

/** Maro, the Hollow Ringer: a mourner in a ringer's robe with a broken bell over his head. */
export const MARO_ART: Record<string, Pixels> = {
  maro0: cracked(mirrored([...helm('r'), ...robe, '....00s0s0s', '......0.0.0'])),
  maro1: cracked(mirrored([...helm('r'), ...robe, '.....0s00s0', '.....0..0..'])),
  maroCast: cracked(
    mirrored([
      ...helm('5').slice(0, 9),
      '0j0.0h050nn', '0tt0hhnnnnn', '.0tt0gggggg', '.0stt000000', '..0sttsqqqq', '...0stttqqs', '....0sttttss'.slice(0, 11), '....0sttttt', '...0ssttstt', '...0sttttst', ...hem,
      '....00s0s0s', '......0.0.0',
    ]),
  ),
  maroDash: cracked(mirrored([...helm('5'), '....0sssqqq', '..00ssttqqs', '00sstttttss', '0stt0ttttts', '0j00ttttstt', '.00ssttttst', '...0sttttst', '..0ssttssts', '.0ss0ssttss', '.00..0sst0s', '......0s0.0', '.......0...'])),
  maroKneel: cracked(mirrored([...helm('0'), '....0sssqqq', '..00ssttqqs', '.0ssttttjjs', '.0sttttt00t', '0ssttttssst', '0stttttttst', '0ssssssssss', '00000000000'])),
};
