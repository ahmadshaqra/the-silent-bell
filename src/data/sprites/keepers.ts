import { mirrored, recoloured, type Pixels } from '../../engine/sprites';

/** What keeps the far dungeons nobody has to go into: the Pincer, the King Under the Heather and the Unfired. */

const crabEyes = ['............000...', '...........05500..', '...........05000..', '............0l0...'];
const crabShell = [
  '........0000kl0000',
  '......00llllllllmm',
  '.....0lllmmmmmllmm',
  '....0llmmm5mmmmmmm',
  '...0lllmm55mmmllll',
  '...0llmmmmmmmlllml',
  '..0kllmmmmmmmllmmm',
  '..0klllmmmmlllllll',
  '..0kkllllllllkkkkk',
];
/** Both claws folded across the front, like a pair of doors. */
const crabClaws = [
  '.00000000kkkkjjjjj',
  '0mmm555mm0kkjjjjjj',
  '0mmmmmmmmm0kj00jjj',
  '0lmmmmm000m0j05jjj',
  '0llmmm0550mm0jjjjj',
  '.0lllll00mmm0jjjjj',
  '..0kllllllll0kjjjj',
];

const kingHead = [
  '.......0...0',
  '......0n0.0n',
  '......0nn0nn',
  '......0nlnno',
  '......0nnnnn',
  '.....0000000',
  '.....0455555',
  '.....0455555',
  '.....0400055',
];
const kingBeard = ['......044550', '......045050', '.....0004545', '...000444444'];
const kingRobe = [
  '..0qqq004444',
  '..0qqrq04444',
  '.0qqrrqq0444',
  '.0qqrqqqq044',
  '0qqqrqqnqq04',
  '0qqqqqqqqqnn',
  '0qq0qqsqqqnl',
  '.0440qsqqqqn',
  '.0450sqssqqq',
  '..000sqssqsq',
  '....0ssqssqs',
  '....0sqssqss',
];
const kingHem = ['....0s0sqs0s', '....0.0s0.0s', '.......0...0'];
const face = (eyes: string) => [...kingHead, `.....040${eyes}055`, `.....0440055`];

const clayHead = [
  '..........0000000',
  '.........0hhhiiii',
  '........0hhiiiiij',
  '........0hhiiiijj',
  '........0gh000iij',
  '........0gh0o0iii',
  '........0ghh0hiii',
  '.........0ghhhhhh',
];
const clayBody = [
  '.....00000gh00000',
  '...00hhhh00ghhhhh',
  '..0hhiiihh00ggggg',
  '.0hhiijjihh0hhiii',
  '.0hhijjiihhhhiiii',
  '0ghhiiiihhhhiiijj',
  '0ghhhiihh0hhiiijj',
  '0gghhhhhg0hhiiiii',
  '0gghhhhg00hhiiiii',
  '.0gghhgg0ghhhiiii',
  '.0hhgggg0ghhhhiii',
  '0hhiihgg0gghhhhhh',
  '0hiijihg0ggghhhhh',
  '0hhiihhg00ggggggg',
  '0ghhhhg0.0ggggggg',
];
const clayFeet = ['.0gggg0.0hggg0000', '..0000..0hhhg0...', '.......0hhiihg0..', '.......0ghhhhg0..', '........000000...'];
/** Arms over its head. */
const clayReach = [
  '..0000....0000000',
  '.0hhih0..0hhhiiii',
  '0hhijih00hhiiiiij',
  '0hhiiih00hhiiiijj',
  '0ghhhhg00gh000iij',
  '.0ghhhh00gh0o0iii',
  '.0gghhhh0ghh0hiii',
  '..0gghhh00ghhhhhh',
  '..0gghhhh0gh00000',
  '...0gghhhhhghhhhh',
  '...0ggghhhhhggggg',
  '....0gghhhhhhhiii',
  '.....0gghhhhhiiii',
  '......0gghhhiiijj',
  '......0gghhhiiijj',
  '.......0ghhiiiiii',
  '.......0ghhiiiiii',
  '.......0ghhhiiiii',
  '.......0gghhhhiii',
  '.......0gghhhhhhh',
  '.......00gghhhhhh',
  '........00ggggggg',
  '........00ggggggg',
];
const ballHalf = [
  '........0000',
  '.....000hhii',
  '...00hhhiiii',
  '..0hhhiiiijj',
  '..0hhiiiijjj',
  '.0hhhiiiijjj',
  '.0ghhiiiiijj',
  '0gghhhiiiiii',
  '0ggh0000hhii',
  '0ggghhhh0000',
  '0gggghhhhhhh',
  '0ggggghhhhhh',
  '.0gggg0000hh',
  '.0fggggg0000',
  '..0fgggggggg',
  '..0ffggggggg',
  '...00ffggggg',
  '.....000ffff',
  '........0000',
];

const golem = mirrored([...clayHead, ...clayBody, ...clayFeet]);
/** Fired hard, and split right across. */
const cracked = (px: Pixels): Pixels =>
  recoloured(px, { f: 'k', g: 'l', h: 'm', i: 'n', j: 'o', o: '5' }).map((row, y) => {
    const x = 17 + [0, 1, 2, 2, 3, 2, 1, 0, -1, -2, -3, -2, -1, 0, 1, 1][y % 16];
    return y > 1 && y < 23 && /[lmno]/.test(row[x]) ? row.slice(0, x) + 'k' + row.slice(x + 1) : row;
  });

export const KEEPER_ART: Record<string, Pixels> = {
  pincer0: mirrored([...crabEyes, ...crabShell, ...crabClaws, '...00kkkkkk0.0kkkk', '..0k00000000..0000', '.0k0.0k0..........', '.00..00...........']),
  pincer1: mirrored(['..................', ...crabEyes, ...crabShell, ...crabClaws, '...00kkkkkk0.0kkkk', '...0k0000000..0000', '...00.00..........']),
  pincerUp: mirrored([
    '.000..000.........',
    '0mmm00mmm0........',
    '0m5m00m5mm0.......',
    '0mmmm0mmmm0.000...',
    '0lmmmmmmmm005500..',
    '.0lmmmmmm0005000..',
    '..0llllll0..0l0...',
    '...00lll0.000l0000',
    '.....0ll000llllmmm',
    '.....0kl0llllmmmmm',
    '......00lllmmmmmmm',
    '.......0llmmllllll',
    '......0kllljjjjjjj',
    '......0klljjjoojjj',
    '......0kljjjooooii',
    '......0kljjoooo5oo',
    '......0kljjjooooii',
    '......0kkljjjjjjjj',
    '.....0kkkkljjjjiii',
    '....0k00kkkkjjjjjj',
    '...0k0.0k00kkkkkkk',
    '...00..0k0.0000000',
    '.......00.........',
  ]),
  // On its back, with its legs in the air.
  pincerDown: mirrored([
    '..................',
    '....00...00.......',
    '...0k0..0k0..00...',
    '...0kk0.0kk00kk000',
    '.00.0kk00kkjjjjjjj',
    '0mm00kkkkjjjoojjjj',
    '0m5mm0kkjjoooooiii',
    '0mmmm0kjjjooo5oooo',
    '.0lmm0kkjjjoooooii',
    '..0ll0lkkjjjjjjjjj',
    '...000llkkkjj050jj',
    '....0kllllkkj000jj',
    '....0kkllllllkkkkk',
    '.....00kkllllllllm',
    '.......000kkkkkkll',
    '..........00000000',
  ]),
  king: mirrored([...face('e'), ...kingBeard, ...kingRobe, ...kingHem]),
  kingCast: mirrored([...face('5'), ...kingBeard, ...kingRobe.slice(0, 7).map((row, i) => (i < 4 ? '45'[i & 1] + row.slice(1) : row)), ...kingRobe.slice(7), ...kingHem]),
  // Sat down, all at once, in a heap of robe.
  kingDown: mirrored([...face('0'), ...kingBeard, ...kingRobe.slice(0, 7), '0000sqssqqqn', '.00ssqssqsqq', '...000000000']),
  candle0: mirrored(['....', '...0', '..0e', '.0de', '.0d5', '.0d5', '..0e', '...0']),
  candle1: mirrored(['...0', '..0d', '..0e', '.0d5', '.0e5', '.0d5', '..0e', '...0']),
  clay0: golem,
  clay1: mirrored([...clayHead, ...clayBody, '.0gggg0..0hgg0000', '..0000...0hhg0...', '........0hhihg0..', '.........00000...', '.................']),
  clayUp: mirrored([...clayReach, ...clayFeet.map((row) => '........' + row.slice(8).replace('hggg', '0ggg')).slice(0, 2), ...clayFeet.slice(2)]),
  clayBall0: mirrored(ballHalf),
  clayBall1: mirrored(ballHalf).reverse(),
  clayWarm: recoloured(golem, { f: 'k', g: 'g', h: 'p', i: 'm', j: 'n' }),
  clayFired: cracked(golem),
  mud0: ['...000...', '.00hhh00.', '0hhiihhg0', '0hiijihg0', '0hhiihgg0', '0ghhhggg0', '.00ggg00.', '...000...'],
  mud1: ['..00000..', '.0hhihg0.', '0hiijihg0', '0hhiihhg0', '0ghhhggg0', '.0ggggg0.', '..00000..'],
};
