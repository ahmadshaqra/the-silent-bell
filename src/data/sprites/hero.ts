import { mirrored, recoloured, type Pixels } from '../../engine/sprites';

/** Something Fenn can wear, drawn from the head to the hands. Everyone's legs work the same way. */
export interface Outfit {
  /** Seen from the front and the back: the left half of thirteen rows, with any crest on extra rows above. */
  front: Pixels;
  back: Pixels;
  /** Facing right, in full. */
  side: Pixels;
  /** Palette swaps for the sleeves, leggings and boots. */
  tint?: Readonly<Record<string, string>>;
}

export const TUNIC: Outfit = {
  front: [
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
  ],
  back: [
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
  ],
  side: [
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
  ],
};

const BODY = 13;
const standLegs = ['..00stttttts00..', '...0fff00fff0...', '...0000..0000...'];
const stepLegs = ['..00stttttts00..', '...0fff00ff0....', '...0000..00.....'];
const mirrorRow = (row: string) => [...row].reverse().join('');

/** Rewrites the start of some rows, counted from the top of the head. */
const patch = (half: Pixels, from: number, starts: Pixels): Pixels =>
  half.map((row, i) => {
    const start = starts[i - (half.length - BODY) - from] ?? '';
    return start + row.slice(start.length);
  });

/** Thrown forward from the waist. */
const leaning = (side: Pixels): Pixels =>
  side.map((row, i) => {
    const shift = i < side.length - 4 ? 2 : i < side.length - 2 ? 1 : 0;
    return '.'.repeat(shift) + row + '.'.repeat(2 - shift);
  });

/** Every pose for one outfit. Walk cycles alternate a stride with a standing frame, and left is drawn by flipping right. */
export function heroFrames(name: string, { front, back, side, tint = {} }: Outfit): Record<string, Pixels> {
  const [down, up] = [mirrored(front), mirrored(back)];
  const dye = (...rows: string[]) => recoloured(rows, tint);
  const [stand, step, otherStep] = [dye(...standLegs), dye(...stepLegs), dye(...stepLegs.map(mirrorRow))];
  // Head down, arms swept back, one foot ahead of the other.
  const crouched = (half: Pixels) => [...mirrored(patch(half, 11, dye('0ts00', '0j0.0'))), ...step.slice(1)];
  const armsUp = patch(patch(front, 0, dye('0j0', '0t0', '0t0', '0tt', '0tt')), 11, dye('...0s', '...0s'));
  const poses: Record<string, Pixels> = {
    Down0: [...down, ...stand],
    Down1: [...down, ...step],
    Down2: [...down, ...otherStep],
    Up0: [...up, ...stand],
    Up1: [...up, ...step],
    Up2: [...up, ...otherStep],
    Right0: [...side, ...dye('...0sstttt0.....', '...0fff0ff0.....', '...00000000.....')],
    Right1: [...side, ...dye('..0ssttttts0....', '.0fff0..0fff0...', '.00000..00000...')],
    Right2: [...side, ...dye('...0stttt0......', '....0fff0.......', '....00000.......')],
    Hold: [...mirrored(armsUp), ...stand],
    DashDown: crouched(front),
    DashUp: crouched(back),
    DashRight: [...leaning(side), ...dye('.00stttttts0......', '0fff0..0ff0.......', '0000...0000.......')],
  };
  return Object.fromEntries(Object.entries(poses).map(([pose, px]) => [name + pose, px]));
}

export const HERO_ART = heroFrames('hero', TUNIC);
