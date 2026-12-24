import { mirrored, type Pixels } from '../../engine/sprites';

const crabShell = ['...0lllmmm', '..0llmmmmm', '..0llmm5mm', '..0klllmmm', '...0kklllj', '....0kkkjj'];
const wispCore = ['....0ee5', '...0ee55', '...0e500', '...0e505', '...0dee5', '....0dee'];

/** Seen from in front, with the tail behind, and from behind, with the head beyond. */
const lizardFront = (face: Pixels): Pixels => ['.....0ll', '..0000ll', '.0ll0llk', '..00llkl', '..000lll', '.0ll0mnn', '0ll0mnnn', ...face, '.....000'];
const lizardBack = ['.....000', '....0lmm', '...0lmml', '...0lmlk', '.0000lmk', '0ll0lllk', '.00lllkl', '..0lllkl', '..000lkl', '.0ll0llk', '..00.0ll'];
const calm = ['.000n0mn', '...0n5mn', '...0lnnn', '....0lmo'];
const puffed = ['.000n0mn', '...0n5no', '..0noooo', '..0onnoo'];
const roaring = ['.000n0mn', '...0n5mn', '...0m000', '...0mk5o'];
const tail = (px: Pixels, bend: number, above: boolean): Pixels => {
  const tip = ['......0kl0......', '.......0k0......', '........0.......'].map((row) => (bend ? [...row].reverse().join('') : row));
  return above ? [...tip.slice(0, 2).reverse(), ...px] : [...px, ...tip];
};
const lizardSide = [
  '..............0000..',
  '.........0..00mnnm0.',
  '....0.0.0k0.0mnn0nm0',
  '...0k0k0kk000mnn5nm0',
  '..0llllllllllmnnnnm0',
];

const knightHelm = ['......00', '.....0rr', '.....0rr', '....00rq', '...0344r', '...03444'];
const knightFace = [...knightHelm, '...03000', '...030oo', '...02333', '....0223'];
const knightNape = [...knightHelm, '...03334', '...02333', '...02223', '....0222'];
const knightLegs = ['..000223', '...02200', '...0220.', '...0000.'];
const knightStep = ['..000223', '...02200', '...0000.', '........'];
/** Half of a knight at rest, sword held upright on the right side of the finished picture. */
const armed = (half: Pixels, blade: Pixels): Pixels => mirrored(half).map((row, i) => (blade[i] ? row.slice(0, 15) + blade[i] : row + '...') + '.');
const upright = ['....', '....', '.00.', '0450', '0450', '0450', '0450', '0450', '0450', '0450', '0nn0', '0gg0', '.00.'];
const chest = ['.00stt22', '0220st23', '0320s222'];

const knightSide = [
  '....0000........',
  '...0rrr0........',
  '..0rr00000......',
  '..0r0334440.....',
  '.0r03344440.....',
  '.0003444440.....',
  '...03330000.....',
  '...0333ooo0.....',
  '...02233330.....',
  '....022330......',
  '..00ttt2200.....',
  '.0stt02233400...',
  '.0ss002223340...',
];

const ice = ['.....000', '...00ee5', '..0eee55', '..0ee5e5', '.0dee0ee', '.0dee0ee', '.0cdeeee', '.0cddee0', '..0cddd0', '..0ccddd', '...00000'];

/** Creatures of the far shore and the lands beyond it. */
export const FAR_ART: Record<string, Pixels> = {
  // Nipper: a crab that keeps its face to you.
  nipper0: mirrored(['.000......', '0mm50..00.', '0m000.0550', '0ml0..0500', '.0ll00.0l0', '..0ll0000l', ...crabShell, '..0k00kkkk', '.0k0.00000']),
  nipper1: mirrored(['..........', '.000...00.', '0mm50.0550', '0m000.0500', '0ml0...0l0', '.0lll0000l', ...crabShell, '...0k0kkkk', '...0k00000']),
  nipperOpen: mirrored(['0m0.0m0...', '0mm0mm0...', '0mmmm0.000', '.0ml0.0550', '..0ll00500', '...0ll00l0', ...crabShell, '..0k00kkkk', '.0k0.00000']),
  nipperDown: mirrored(['..........', '..........', '..........', '.......00.', '......0500', '.....000l0', ...crabShell.slice(0, 4), '000.0kllkj', '0mm00kkkjj', '05mmm00kkk', '.0000.0000']),
  // Wisp: a light with nobody carrying it.
  wisp0: mirrored(['.......0', '......0e', '.....0ee', '.....0e5', ...wispCore, '...0cdde', '..0c0cdd', '..00.0cd', '......0c', '.......0']),
  wisp1: mirrored(['........', '......00', '.....0ee', '....0ee5', ...wispCore, '..0ccdde', '..0c0.0d', '...0..0c', '......0c', '.......0']),
  // Scorcher: a lizard with a furnace in it.
  scorcherDown0: tail(mirrored(lizardFront(calm)), 0, true),
  scorcherDown1: tail(mirrored(lizardFront(calm)), 1, true),
  scorcherDownPuff: tail(mirrored(lizardFront(puffed)), 0, true),
  scorcherDownOpen: tail(mirrored(lizardFront(roaring)), 0, true),
  scorcherUp0: tail(mirrored(lizardBack), 0, false),
  scorcherUp1: tail(mirrored(lizardBack), 1, false),
  scorcherUpPuff: tail(mirrored(lizardBack), 0, false),
  scorcherUpOpen: tail(mirrored(lizardBack), 1, false),
  scorcherSide0: [...lizardSide, '00lklllllllllmmmmm0.', '0kk0klllllloooo000..', '.00.0lk0000llk0.....', '....000....000......'],
  scorcherSide1: [...lizardSide, '00lklllllllllmmmmm0.', '0kk0klllllloooo000..', '.00..0lk00llk0......', '.....000..000.......'],
  scorcherSidePuff: [...lizardSide, '00lklllllllllmooon0.', '0kk0klllllloooooo0..', '.00.0lk0000llk000...', '....000....000......'],
  scorcherSideOpen: [...lizardSide.slice(0, 4), '..0llllllllllmnnm000', '00lklllllllllm05o0..', '0kk0klllllloooommm0.', '.00.0lk0000llk0000..', '....000....000......'],
  // Gazer: an eye on a stalk.
  gazerShut: mirrored(['........', '........', '.....000', '...00qqq', '..0qqqqq', '.0qqrqqq', '.0qrqqqq', '.0qqqqqq', '.0000000', '..0sqqqq', '...00sss', '.....0ss', '....02ss', '...0222s', '..022222', '..000000']),
  gazer0: mirrored(['........', '........', '.....000', '...00qqq', '..0qqqqq', '.0qrq000', '.0qr0555', '.0qq0550', '.0qq0555', '..0sq000', '...00sss', '.....0ss', '....02ss', '...0222s', '..022222', '..000000']),
  gazer1: mirrored(['........', '........', '.....000', '...00qqq', '..0qq000', '.0qr0555', '.0q055oo', '.0q05on0', '.0q05onn', '..0s05oo', '...00000', '.....0ss', '....02ss', '...0222s', '..022222', '..000000']),
  // Revenant: a ringer's guard in full plate, with a plume.
  revenantDown0: armed([...knightFace, ...chest, ...knightLegs], upright),
  revenantDown1: armed([...knightFace, ...chest, ...knightStep], ['....', ...upright]),
  revenantDownRaise: armed([...knightFace, ...chest, ...knightLegs], ['0450', '0450', '0450', '0450', '0450', '0450', '0450', '0450', '0nn0', '0gg0', '.00.']),
  revenantDownStrike: ['....................', ...armed([...knightFace, ...chest], []).slice(0, 12), '..000223322045500...', '...0220nn44455550...', '...0220nn44444400...', '...00000000000000...'],
  revenantDownBow: ['....................', '....................', '....................', ...armed([...knightFace, ...chest], []), '0000223322000.......', '05540222220nn45550..', '.000.000000000000...'].slice(0, 17),
  revenantUp0: armed([...knightNape, '.00stttt', '0220sttt', '0320sttt', ...knightLegs], upright),
  revenantUp1: armed([...knightNape, '.00stttt', '0220sttt', '0320sttt', ...knightStep], ['....', ...upright]),
  revenantUpRaise: armed([...knightNape, '.00stttt', '0220sttt', '0320sttt', ...knightLegs], ['0450', '0450', '0450', '0450', '0450', '0450', '0450', '0450', '0nn0', '0gg0', '.00.']),
  revenantUpStrike: ['.......0450.........', '.......0450.........', '.......0450.........', ...armed([...knightNape, '.00stttt', '0220sttt', '0320sttt', ...knightLegs], []).slice(3)],
  revenantUpBow: ['....................', '....................', '....................', ...armed([...knightNape, '.00stttt', '0220sttt', '0320sttt'], []), '.0000ssss0000.......'].slice(0, 17),
  revenantRight0: [...knightSide, '..0s0022200450..', '....02200220nn0.', '....0220.0220...', '....000..0000...'],
  revenantRight1: [...knightSide, '..0s0022200450..', '...02200220.nn0.', '...0220.0220....', '...0000..000....'],
  revenantRightRaise: [...knightSide.map((row, i) => (upright[i + 2] ? row.slice(0, 12) + upright[i + 2] : row)), '..0s002220000...', '....02200220....', '....0220.0220...', '....000..0000...'],
  revenantRightStrike: [...knightSide.map((row) => row + '......'), '..0s002220nn4555550...', '....02200000444440....', '....0220.02200000.....', '....000..0000.........'],
  revenantRightBow: ['................', '................', '................', ...knightSide, '..0s002220000...'].slice(0, 17),
  // Frostling: ice, and it bears a grudge.
  frostling0: mirrored(ice),
  frostling1: mirrored(['........', ...ice.slice(0, 7), '.0cccdd0', '..0cccdd', '...00000']),
  frostlingSlide: mirrored(['........', '........', ...ice.slice(0, 6), '0ccddeee', '0cccdddd', '.0000000']),
};

/** Small things to eat, and the weather that calls for them. */
export const FOOD_ART: Record<string, Pixels> = {
  broth: ['...0.0......', '..0.0.0.....', '...0.0......', '.000000000..', '0gmmnmmnmg0.', '0hhhhhhhhh00', '0hiihhhhhg.0', '0hihhhhhgg00', '.0hhhhhgg0..', '..0ggggg0...', '...00000....'].map((row, i) => (i < 3 ? row.replaceAll('0', '4') : row)),
  sherbet: ['....000.....', '...05550....', '..0555ee0...', '.05ee5ee50..', '.0e5eeeed0..', '0000000000..', '.0rrrqrq0...', '.0rrqrrq0...', '..0rqrq0....', '..0rrqq0....', '...0000.....'],
  pie: ['............', '....0000....', '..00iihi00..', '.0ihii0iih0.', '0ihh0iiihhi0', '0hhhhhhhhhh0', '0jijijijiji0', '.0nmmnmmnn0.', '.0hhhhhhhg0.', '..0gggggg0..', '...000000...'],
  heat: mirrored(['....0', '.0..0', '0o0.0', '.0o00', '..0nn', '00nno', '.0nn5', '00nno', '..0nn', '.0o00']),
  cold: mirrored(['....0', '..0.0', '.0e0e', '..0e0', '00.0e', '0eeee', '00.0e', '..0e0', '.0e0e', '..0.0']),
  salt: ['.....00.....', '....0r50....', '...0r5rr0...', '..0055r5r0..', '.0r5r0rr5r0.', '0rr5r0r5rrr0', '0r5rrr05rqr0', '0qrrqrr0qqq0', '.0qqqqqqqq0.', '..00000000..'],
  saffron: ['...00..00...', '..0m00m0n0..', '..0mn0nm00..', '...0nmn0m0..', '....0n0n0...', '....0880....', '...0iiii0...', '..0ihiihi0..', '..0hhiihh0..', '...0hhhh0...', '....0000....'],
  pepper: ['.......000..', '......0980..', '.....0980...', '...00m90....', '..0mmml0....', '.0m5mll0....', '.0mmlll0....', '.0llllk0....', '..0llk0.....', '...0lk0.....', '....0k0.....', '.....0......'],
};
