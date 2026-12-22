import { mirrored, type Pixels } from '../../engine/sprites';

const capTop = mirrored([
  '.....000',
  '...00lmm',
  '..0llmmm',
  '.0ll55mm',
  '.0l5555m',
  '0lll55ll',
  '0kllllll',
  '0kkkllll',
  '.0000000',
  '..0jjjjj',
  '..0j0jjj',
  '..0j0jjj',
  '..0pjjjj',
]);

const beetleFront = mirrored([
  '....0000',
  '..00rrrq',
  '.0r5rrq0',
  '.0rrrrq0',
  '0rrrrqq0',
  '0rrrqqq0',
  '0rqqqqq0',
  '0qqqqqq0',
  '.0000000',
  '..01o111',
  '..011114',
  '.0011145',
]);

const beetleBack = mirrored([
  '.......0',
  '......04',
  '......04',
  '...00004',
  '..011111',
  '.0000000',
  '.0rrrrq0',
  '0r5rrrq0',
  '0rrrrqq0',
  '0rrrqqq0',
  '0rqqqqq0',
  '0qqqqqq0',
  '.0qqqqq0',
  '..000000',
]);

const beetleSide = [
  '....000000........',
  '..00rrrrrq00......',
  '.0r55rrrrqqq0.....',
  '.0r5rrrrrqqq0..00.',
  '0rrrrrrrqqqq0.040.',
  '0rrrrrrqqqqq00540.',
  '0rrrrrqqqqq0111440',
  '0qrrqqqqqqq01o1110',
  '0qqqqqqqqqq011110.',
  '.00000000000000...',
];

const candle = mirrored([
  '..044555',
  '.0445555',
  '.0445055',
  '.0445055',
  '.0444555',
  '..044455',
  '..044445',
]);

const lurkerHead = mirrored(['......00', '....00vv', '...0uvvv', '..0uvvvd', '.0uv000v', '.0uv0o0v', '.0uuv0vv']);
const lurkerWater = mirrored(['.0buuuuu', 'e0bbuuuu', '.edbbbbb', '..eeddbb', '....eeee']);

const huskHelm = mirrored(['......00', '.....0dd', '....0vdd', '...0uvvd', '...0uvvd', '...0uvvv']);
const huskFront = [...huskHelm, ...mirrored(['..0uu000', '..0uu0mm', '..0uuuvv', '..000000', '.0vuu0ii', '.0vu0iih', '.0uu0ihh', '..000ihg', '...0u0hg'])];
const huskBack = [...huskHelm, ...mirrored(['..0uuvvv', '..0uuuvv', '..0uuuuv', '..000000', '.0vuuqqq', '.0vuuqqq', '.0uu0qqq', '..000qqk', '...0u0qk'])];
const huskSide = [
  '......0000......',
  '.....0vddd0.....',
  '....0uvvddd0....',
  '...0uuvvvdd0....',
  '...0uuvvvvv0....',
  '...0uuvvvvv0....',
  '..0uuuuv0000....',
  '..0uuuvv00mm0...',
  '..0uuuuvvvvv0...',
  '..000000000000..',
  '..0qquuvv00iih0.',
  '.0qqquuuv00iih0.',
  '.0qqkuuu000iih0.',
  '..0k0uuuu00ihg0.',
  '...00uuuu00hgg0.',
];

export const ENEMY_ART: Record<string, Pixels> = {
  // Capling: a mushroom that patters about.
  wanderer0: [...capTop, '...0ppppppppp0..', '...0ff0000ff0...', '...000....000...'],
  wanderer1: [...capTop, '...0ppppppppp0..', '..0ff0.0ff0.....', '..000...00......'],
  // Rambeetle: horned and short-tempered.
  chargerDown0: [...beetleFront, '..0.004444400...', '.00..0055500..0.', '.......000......'],
  chargerDown1: [...beetleFront, '...0004444400...', '..0..0055500..0.', '.......000......'],
  chargerUp0: [...beetleBack, '.00...00...00...'],
  chargerUp1: [...beetleBack, '...00...00...00.'],
  chargerRight0: [...beetleSide, '..00..00..00......', '..0...0...0.......'],
  chargerRight1: [...beetleSide, '...00..00..00.....', '....0...0...0.....'],
  // Wickling: a floating candle that spits sparks.
  shooter0: [...mirrored(['.......0', '......0n', '.....0no', '.....0no', '....0noo', '....0no5', '....00no', '..000000']), ...candle, ...mirrored(['..04.044', '...0..00'])],
  shooter1: [...mirrored(['........', '......00', '.....0nn', '....0nno', '....0noo', '....0no5', '....00no', '..000000']), ...candle, ...mirrored(['..0440.4', '...00..0'])],
  shooterLit: [...mirrored(['.....000', '...00mmn', '..0mmnnn', '..0mnnoo', '..0mnoo5', '..0mno55', '...0mno5', '..000000']), ...candle, ...mirrored(['..04.044', '...0..00'])],
  shot0: mirrored(['..00', '.0mm', '0mno', '0mo5', '0mo5', '0mno', '.0mm', '..00']),
  shot1: mirrored(['..00', '.0nn', '0noo', '0no5', '0no5', '0noo', '.0nn', '..00']),
  // Lurker: something pale and patient that lives in still water.
  lurker0: [...lurkerHead, ...lurkerWater],
  lurker1: ['................', ...lurkerHead, ...lurkerWater.slice(1)],
  lurkerSpit: [...lurkerHead.slice(0, 6), ...mirrored(['.0uuv000', '.0bu0kkk', 'e0bu0k00', '.edb0000', '..eeddbb', '....eeee'])],
  // Flitter: all wing and bad temper.
  flitter0: mirrored(['.00.....', '0dd00...', '0vddd00.', '.0vvdd00', '..00vv0v', '....0050', '.....0vv', '......00', '........']),
  flitter1: mirrored(['........', '........', '......00', '..0000vv', '00vddd50', '0vvdd0vv', '0v00.000', '00......', '........']),
  flitterRest: mirrored(['........', '.....000', '....0vvv', '...0vv50', '...0vdvv', '...0vddv', '....0vd0', '.....00.', '........']),
  // Husk: a ringer's armour, still standing guard with nobody in it.
  huskDown0: [...huskFront, '...0uu0000uu0...', '...0000..0000...'],
  huskDown1: [...huskFront, '...0uu00000.....', '...0000.........'],
  huskUp0: [...huskBack, '...0uu0000uu0...', '...0000..0000...'],
  huskUp1: [...huskBack, '...0uu00000.....', '...0000.........'],
  huskRight0: [...huskSide, '....0uu0uu0.....', '....0000000.....'],
  huskRight1: [...huskSide, '...0uu00uu0.....', '...0000.0000....'],
  splash0: mirrored(['..00', '.0dd', '0dde', '0de5', '0dee', '0cdd', '.0cc', '..00']),
  splash1: mirrored(['....', '..00', '.0dd', '0de5', '0dee', '.0cd', '..00', '....']),
  shard0: mirrored(['...0', '..0e', '.0e5', '0de5', '0dee', '.0de', '..0d', '...0']),
  shard1: mirrored(['...0', '..05', '.05e', '0ee5', '0dde', '.0ed', '..0d', '...0']),
  toll0: mirrored(['..00', '.0nn', '0n00', '0n0.', '0n0.', '0n00', '.0nn', '..00']),
  toll1: mirrored(['..00', '.0oo', '0o00', '0o0.', '0o0.', '0o00', '.0oo', '..00']),
  icicle: mirrored(['.0000', '0d5ee', '0d5ee', '0dd5e', '.0d5e', '.0d5e', '.0dde', '.0cd5', '..0de', '..0de', '..0cd', '...0d', '...0d', '...0c', '....0']),
  stone: ['....00000.....', '..004444300...', '.04455443330..', '.0445443333200', '04444433332220', '03444333332220', '03343333222210', '.0333332222110', '.0222222211100', '..00021110000.', '.....00000....'],
};
