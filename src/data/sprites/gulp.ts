import { mirrored, type Pixels } from '../../engine/sprites';

const eyes = [
  '........0000........',
  '.......0999900......',
  '......099oo990......',
  '......09o00o90000000',
  '......09o00o98888888',
];
const eyesShut = [
  '....................',
  '........0000........',
  '.......0999900......',
  '......0999999000000.',
  '......09000098888888',
];
const brow = [
  '.....0889oo988888888',
  '....0888899988888999',
  '...08888888888889999',
  '..088978888888889999',
  '..087888888888888888',
  '.0877888888888888888',
];
const lips = [
  '.0778888888888888888',
  '.0700000888888888888',
  '.0778888000000888888',
  '.0788888888888000000',
];
const belly = [
  '07788aaaaaa888888888',
  '0778aaaaaaaaaaaaaaaa',
  '078aaiaaaaaaaaaaaaaa',
  '078aaaaaaaaaiaaaaaaa',
  '0778aaaaaaaaaaaaaaaa',
  '07788aaaaaaaaaaaaaaa',
];
const feet = [
  '0677777888aaaaaaaaaa',
  '06777777770aaaaaaaaa',
  '.0677777770088888888',
  '.0999777700.00000000',
  '..0000000...........',
];
const maw = [
  '.0770000000000000000',
  '.070kkkkkkkkkkkkkkkk',
  '.070k0k0k0k0k0k0k0k0',
  '070k0000000000000000',
  '070k0000000000kkkkkk',
  '070k000000000kllllll',
  '070k00000000klllmmmm',
  '0770k000000kllmmmmmm',
  '07770kkkkkkkllmmmmmm',
  '06777000000000000000',
];

/** The Gulp: a toad the size of a cart. */
export const GULP_ART: Record<string, Pixels> = {
  gulp: mirrored([...eyes, ...brow, ...lips, ...belly, ...feet]),
  gulpCrouch: mirrored([...eyes, ...brow.slice(0, 4), ...lips, ...belly.slice(2, 4), ...feet]),
  gulpLeap: mirrored([
    ...eyes, ...brow, ...lips, ...belly,
    '.0677788aaaaaaaaaaaa',
    '.067770088aaaaaaaaaa',
    '.06770..008888888888',
    '..0670....0000000000',
    '..06770.............',
    '...0990.............',
    '....00..............',
  ]),
  gulpOpen: mirrored([...eyes, ...brow.slice(0, 5), ...maw, ...feet]),
  gulpTired: mirrored([...eyesShut, ...brow.slice(1), ...lips, '07788aaaaaa888kllmmm', '0778aaaaaaaaaa0kllmm', '078aaiaaaaaaaaa0kkll', ...belly.slice(3), ...feet]),
};
