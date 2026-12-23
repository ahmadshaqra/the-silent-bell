import { mirrored, recoloured, type Pixels } from '../../engine/sprites';

/** Everything made of iron, fire or both. */

const clodRock = ['....0000', '..003334', '.0333344', '.0333444', '03322344', '03223333', '02233343', '02333333', '02222333', '00000000', '.0kl0lll'];
const bare = ['........', '........', '........', '........', '....0000', '...0mmmm', '..0mm0mm', '..0mm0mm', '..0llmmm', '...0llll'];

const slagTop = [
  '...000000...........',
  '..0v4vuu0...........',
  '..0000000...........',
  '...0vuu0....00000000',
  '...0vuu0..00vvvvvvvv',
  '...0vuu000vv44vvvvvv',
  '...0vuu0vvvvvvvvvvvv',
  '..00vuuvvvvvvvvvvvvv',
  '.0vvuuvvuuuuuuuuuuuu',
  '.0vuuuuu000000uuuuuu',
];
const slagEyes = ['0vvuuuu0nnnnnn0uuuuu', '0vuuuuu0nooooo0uuuuu'];
const slagBrow = ['0vuuuuuu000000uuuuuu', '0vuuuuuuuuuuuuuuuuuu', '00000000000000000000', '0v4u0uuuuuuuuuuuuuuu'];
const slagShut = [
  '0vuu0uu0000000000000',
  '0vuu0uu0vvvvvvvvvvvv',
  '0vuu0uu0v0m0m0m0m0m0',
  '0vuu0uu0vkvkvkvkvkvk',
  '0vuu0uu0v0m0m0m0m0m0',
  '0vuu0uu0vkvkvkvkvkvk',
  '0v4u0uu0vvvvvvvvvvvv',
  '0vuu0uu0000000000000',
];
const slagFeet = ['0uuu0uuuuuuuuuuuuuuu', '.0uu0000000000000000', '.01111uuuuuuuuuuuuuu', '..011111111111111111', '...00000000000000000'];
const slagOpenDoor = [
  '0vuu0000000000000000',
  '0vuu0kkkkkkkkkkkkkkk',
  '0vuu0kllllllllllllll',
  '0vuu0klmmmmmmmmmm000',
  '0vuu0klmnnnnnnnn0nnn',
  '0vuu0klmnooooooo0nno',
  '0v4u0klmnooo5550nnno',
  '0vuu0000000000000000',
];
const closed = mirrored([...slagTop, ...slagEyes, ...slagBrow, ...slagShut, ...slagFeet]);

const fist = mirrored([
  '..00000000',
  '.0v4v0v4vv',
  '0vvvv0vvvv',
  '0vvvu0vvvu',
  '0vuuu0vuuu',
  '0uuuu0uuuu',
  '0000000000',
  '0vvvvvvvvv',
  '0vuuuuuuuu',
  '0uu4uuuuu4',
  '0uuuuuuuuu',
  '.011111111',
  '..00000000',
]);

const beltEdge = '0000000000000000';
const beltRail = 'gghggghggghggghg';
/** Chevrons on a belt, moved along by `frame` steps of two pixels. */
const across = (frame: number): string[] => [
  beltEdge,
  beltRail,
  ...Array.from({ length: 12 }, (_, y) =>
    Array.from({ length: 16 }, (_, x) => ((x + Math.abs(y - 5.5) - 0.5 - frame * 2 + 16) % 8 < 2 ? '3' : '1')).join(''),
  ),
  beltRail,
  beltEdge,
];
const turned = (px: Pixels, down: boolean): string[] => px.map((_, y) => px.map((row) => row[down ? y : 15 - y]).join(''));
const FRAMES = [0, 1, 2, 3];
const belts = Object.fromEntries(
  FRAMES.flatMap((i) => [[`beltAcross${i}`, across(i)], [`beltDown${i}`, turned(across(i), true)], [`beltUp${i}`, turned(across(i), false)]]),
);

const flameTall = ['......0.', '.....0m0', '....0mn0', '....0mnm', '...0mnnm', '...0mnon', '..0mnoon', '..0mnoo5', '..0mno55', '...0no55', '...0mno5', '....0noo', '....0mno', '.....0no'];

export const FOUNDRY_ART: Record<string, Pixels> = {
  // Cindling: a blob of live slag with a wick of flame.
  ember0: mirrored(['.......0', '......0m', '.....0mn', '.....0no', '....00no', '...0kk0n', '..0kllkk', '.0kllmll', '.0kl0oll', '.0kl0oll', '.0kllllm', '0klllmmm', '0kkllllm', '.0000000']),
  ember1: mirrored(['........', '.......0', '......0m', '.....0mn', '....0mno', '...000no', '..0kk00n', '.0kllkkk', '0kl0olll', '0kl0olll', '0kllllmm', '0klllmmm', '.0kkkkll', '..000000']),
  // Clod: a rock that has got somebody in it.
  clod0: mirrored([...clodRock, '.0ll0kll', '..00.000']),
  clod1: mirrored([...clodRock, '..0l00kl', '...0..00']),
  clodBare0: mirrored([...bare, '..00l0ll', '..0..000']),
  clodBare1: mirrored([...bare, '...0l0ll', '...00.00']),
  slag: closed,
  slagCold: recoloured(closed, { n: '1', o: '1', m: '1', k: 'u' }),
  slagOpen: mirrored([...slagTop, '0vvuuuu0111111uuuuuu', '0vuuuuu0000000uuuuuu', ...slagBrow, ...slagOpenDoor, ...slagFeet]),
  fist,
  fistHot: recoloured(fist, { v: 'm', u: 'l', '4': 'o', '1': 'k' }),
  fistCracked: mirrored(['..........', '..........', '..........', '..........', '...00.....', '..0vv0..00', '.0vuuu00vv', '0vuu0uu0vu', '0uu0u0uuu0', '01uu0u10uu', '.011100111', '..000..000']),
  ...belts,
  peg: mirrored(['....0000', '...04444', '...04333', '...00000', '....0vvv', '....0uvv', '....0uvv', '....0uvv', '....0uvv', '....0uvv', '....0uuv', '..000uuv', '.0330000', '.0233333', '.0122222', '..000000']),
  pegDown: mirrored(['........', '........', '........', '........', '........', '........', '........', '....0000', '...04444', '...04333', '..000000', '.0333333', '.0233333', '.0122222', '..000000', '........']),
  vent: mirrored(['........', '..000000', '.0uuuuuu', '0uvvvvvv', '0uv00000', '0uvuuuuu', '0uv00000', '0uvuuuuu', '0uv00000', '0uvuuuuu', '0uv00000', '0uvvvvvv', '0uuuuuuu', '.0111111', '..000000', '........']),
  hiss0: ['..........', '....33....', '...3443...', '....44....', '.33...43..', '3443.3443.', '.44...44..', '....33....', '...3443...'],
  hiss1: ['...33.....', '..3443....', '...44.33..', '.....3443.', '......44..', '..33......', '.3443.33..', '..44.3443.', '......44..'],
  jet0: mirrored(flameTall),
  jet1: [...mirrored(flameTall.slice(2)), '......0nnnn0....', '......0nnnn0....'].map((row) => `.${row.slice(0, 15)}`),
  fire0: ['.....0.....', '....0m0....', '....0mn0...', '.0.0mnn0.0.', '0m00mnnm0m0', '0mm0nnnmmm0', '0mnmnoonnm0', '.0mnno5nn0.', '..0nnoon0..', '...00000...'],
  fire1: ['...........', '.....0.....', '...00m0.0..', '..0m0mm0m0.', '.0mm0nn0m0.', '0mnmmnnmmm0', '0mnnnoonnm0', '.0mno5nnn0.', '..0noonn0..', '...00000...'],
};
