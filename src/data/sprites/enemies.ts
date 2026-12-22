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
};
