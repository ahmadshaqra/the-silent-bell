import { mirrored, type Pixels } from '../../engine/sprites';

const downBody = mirrored([
  '.....000',
  '...00ttt',
  '..0ttttt',
  '.0tttttt',
  '.0tttthh',
  '.0ttthhj',
  '.0tshjjj',
  '.0tsj0jj',
  '.0ssj0jj',
  '..0spjjj',
  '..0lllmm',
  '.0ts0lll',
  '.0jstttt',
]);

const upBody = mirrored([
  '.....000',
  '...00ttt',
  '..0ttttt',
  '.0tttttt',
  '.0tttttt',
  '.0tttttt',
  '.0sttttt',
  '.0sttttt',
  '.0sssttt',
  '..0sssss',
  '..0lllll',
  '.0ts0lmm',
  '.0jstslm',
]);

const sideBody = [
  '.....00000......',
  '...00ttttt00....',
  '..0tttttttt0....',
  '.0tttttttttt0...',
  '.0tttttttthh0...',
  '.0ttttttthhj0...',
  '.0tttttshjjj0...',
  '.0sttttsjj0j0...',
  '.0ssttssjj0j0...',
  '..0sssspjjj0....',
  '.0llllllllm0....',
  '0ml0sstttt0.....',
  '.0.0ssjjtt0.....',
];

const standLegs = ['..00stttttts00..', '...0fff00fff0...', '...0000..0000...'];
const stepLegs = ['..00stttttts00..', '...0fff00ff0....', '...0000..00.....'];
const mirrorRow = (row: string) => [...row].reverse().join('');

/** Walk cycles alternate a stride with a standing frame. Left is drawn by flipping right. */
export const HERO_ART: Record<string, Pixels> = {
  heroDown0: [...downBody, ...standLegs],
  heroDown1: [...downBody, ...stepLegs],
  heroDown2: [...downBody, ...stepLegs.map(mirrorRow)],
  heroUp0: [...upBody, ...standLegs],
  heroUp1: [...upBody, ...stepLegs],
  heroUp2: [...upBody, ...stepLegs.map(mirrorRow)],
  heroRight0: [...sideBody, '...0sstttt0.....', '...0fff0ff0.....', '...00000000.....'],
  heroRight1: [...sideBody, '..0ssttttts0....', '.0fff0..0fff0...', '.00000..00000...'],
  heroRight2: [...sideBody, '...0stttt0......', '....0fff0.......', '....00000.......'],
  heroHold: [
    ...mirrored([
      '0j0..000',
      '0t000ttt',
      '0t0ttttt',
      '0ttttttt',
      '0tttthhh',
      '.0tthhjj',
      '.0tshjjj',
      '.0tsj0jj',
      '.0ssjjjj',
      '..0spjj0',
      '..0lllmm',
      '...0slll',
      '...0sttt',
    ]),
    ...standLegs,
  ],
};
