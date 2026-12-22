import { mirrored, recoloured, rotated, type Pixels } from '../../engine/sprites';
import { ITEM_ART } from './items';

const dartUp = mirrored(['...0', '..05', '..05', '..04', '..04', '..0h', '.00h', '0a0h', '0a90', '0980', '.00.']);
const beamUp = mirrored(['....000', '..00555', '.055ooo', '05ooo00', '0oo00..', '0o0....', '00.....']);
const scroll = (mark: string): Pixels => [
  '.0000000000.',
  '0jjjjjjjjhh0',
  '0hj555555h0.',
  '.0j5' + mark[0] + mark[1] + mark[2] + '5500.',
  '.0j5' + mark[3] + mark[4] + mark[5] + '550..',
  '.0j5' + mark[6] + mark[7] + mark[8] + '550..',
  '.0j555555j0.',
  '0hhjjjjjjjj0',
  '.0000000000.',
];

/** Things that make the player stronger, and what they look like in use. */
export const GEAR_ART: Record<string, Pixels> = {
  heroRoll0: ['....0000....', '..00tttt00..', '.0tttttttt0.', '.0tt00ttts0.', '0tttjj0ttss0', '0ttjj0f0tss0', '0tllj0ff0ss0', '0tlmmff0tss0', '.0tllttsss0.', '.0sttsssss0.', '..00ssss00..', '....0000....'],
  heroRoll1: ['....0000....', '..00ssll00..', '.0sssllmt0..', '.0sfflmttt0.', '0ssff0lttt0.', '0st0ff0jtt00', '0stt0j0jttt0', '0sttt0jjttt0', '.0stttttttt0', '.00ttttttt0.', '...00ttt00..', '.....000....'],
  dartUp,
  dartSide: rotated(dartUp),
  dartDown: rotated(rotated(dartUp)),
  darts: ['........000.', '.......0550.', '..00..05540.', '.0550054400.', '.05540h40...', '..04h0h00...', '...00h0h0...', '.0a0h00h0...', '0a90900a90..', '09890.0980..', '.000...00...'],
  beamUp,
  beamSide: rotated(beamUp),
  beamDown: rotated(rotated(beamUp)),
  shield: ['.0000.', '0hiih0', '0inni0', '0inoi0', '0hiih0', '.0gg0.', '..00..'],
  buckler: mirrored(['...000', '.00hhi', '0hhiii', '0hiigg', '0hiigo', '0hiign', '0ghiig', '0ghhii', '.0gghh', '..00gg', '....00']),
  maul: ['....00000...', '...0433330..', '..04333330..', '..033332220.', '..03332220..', '...022200...', '...0gh00....', '..0gh0......', '.0gh0.......', '0gh0........', '0g0.........', '.0..........'],
  temper: recoloured(ITEM_ART.edge, { '5': 'o', '4': 'm' }),
  song: recoloured(ITEM_ART.edge, { '4': 'r' }),
  dawn: recoloured(ITEM_ART.edge, { '5': 'o', '4': 'n', n: 'l' }),
  spin: scroll('.ll l0.ll'.replace(' ', 'l').replaceAll('.', '5').replaceAll('0', '5')),
  lunge: scroll('555llllll'.replace('llllll', 'lll5l5')),
  cape: mirrored(['...000', '..0noo', '.0000n', '.0d0dd', '.0dddd', '0ddedd', '0dcedd', '0cceed', '0cc0ed', '0c0.0c', '.0...0']),
  coat: mirrored(['..0000', '.0hh0j', '0hhii0', '0hihhi', '0h0iih', '0g0hhn', '0g0iih', '.00hhn', '..0ggh', '..0ggg', '..0000']),
  lodestone: ['.000...000.', '0ll0...0cc0', '0lm0...0cd0', '0ll0...0cc0', '0ll0...0cc0', '0kl0...0bc0', '0kll000ccb0', '.0klllcccb0', '..0kkkbbb0.', '...0000000.'],
  satchel: mirrored(['...000', '..0g00', '.0g0..', '.00000', '0hhhhh', '0hihhh', '0gggnn', '0hh0no', '0hhh00', '0ghhhh', '.00000']),
  boulder: [
    '................',
    '.....000000.....',
    '...0044444400...',
    '..044455444330..',
    '.04455444433330.',
    '.04454443333230.',
    '0444444333332330',
    '0444433333322320',
    '0444333333233220',
    '0443333332332220',
    '0333332223322210',
    '0333223332222210',
    '.03222332222110.',
    '.02222222221110.',
    '..002222111100..',
    '....00000000....',
  ],
};
