import { mirrored, recoloured, rotated, type Pixels } from '../../engine/sprites';
import { ITEM_ART } from './items';

const dartUp = mirrored(['...0', '..05', '..05', '..04', '..04', '..0h', '.00h', '0a0h', '0a90', '0980', '.00.']);
const beamUp = mirrored(['....000', '..00555', '.055ooo', '05ooo00', '0oo00..', '0o0....', '00.....']);
export const scroll = (mark: string): Pixels => [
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

const WINDBOOTS = ['..00..........', '.0550.........', '055500000.....', '0e555ddd0.....', '.0e550dd0.....', '.00e55dd0000..', '..000cdddee00.', '..050cddddddd0', '..55500cccccc0', '...0500bbbbbb0', '....0.0000000.'];

/** Things that make the player stronger, and what they look like in use. */
export const GEAR_ART: Record<string, Pixels> = {
  dartUp,
  dartSide: rotated(dartUp),
  dartDown: rotated(rotated(dartUp)),
  darts: ['........000.', '.......0550.', '..00..05540.', '.0550054400.', '.05540h40...', '..04h0h00...', '...00h0h0...', '.0a0h00h0...', '0a90900a90..', '09890.0980..', '.000...00...'],
  beamUp,
  beamSide: rotated(beamUp),
  beamDown: rotated(rotated(beamUp)),
  wave0: mirrored(['...00', '.00ee', '0eee5', '0de50', '0cd0.', '.0cd0', '..00.']),
  wave1: mirrored(['.....', '..000', '.0ee5', '0de55', '0cdd0', '.00d0', '...0.']),
  shield: ['.0000.', '0hiih0', '0inni0', '0inoi0', '0hiih0', '.0gg0.', '..00..'],
  buckler: mirrored(['...000', '.00hhi', '0hhiii', '0hiigg', '0hiigo', '0hiign', '0ghiig', '0ghhii', '.0gghh', '..00gg', '....00']),
  windboots: WINDBOOTS,
  glassboots: recoloured(WINDBOOTS, { d: 'o', c: 'n', b: 'h', e: 'j' }),
  mirror: ['.0000000000.', '0nnnonnnnnn0', '0n5o55eeedn0', '0n555eeed5n0', '0n55eeed5dn0', '0n5eeed5ddn0', '0neeed5ddcn0', '0need5ddccn0', '0nnd5ddccnn0', '.0n5ddcccn0.', '.0nndcccnn0.', '..00nnnn00..', '....0000....'],
  shieldMirror: ['.0000.', '0nnnn0', '0n5en0', '0neen0', '0nedn0', '.0nn0.', '..00..'],
  maul: ['....00000...', '...0433330..', '..04333330..', '..033332220.', '..03332220..', '...022200...', '...0gh00....', '..0gh0......', '.0gh0.......', '0gh0........', '0g0.........', '.0..........'],
  temper: recoloured(ITEM_ART.edge, { '5': 'o', '4': 'm' }),
  song: recoloured(ITEM_ART.edge, { '4': 'r' }),
  dawn: recoloured(ITEM_ART.edge, { '5': 'o', '4': 'n', n: 'l' }),
  spin: scroll('.ll l0.ll'.replace(' ', 'l').replaceAll('.', '5').replaceAll('0', '5')),
  lunge: scroll('555llllll'.replace('llllll', 'lll5l5')),
  cape: mirrored(['...000', '..0noo', '.0000n', '.0d0dd', '.0dddd', '0ddedd', '0dcedd', '0cceed', '0cc0ed', '0c0.0c', '.0...0']),
  silk: ['..000000000..', '.0qrr5rr5rr0.', '0qr5rr5rr5rq0', '0qrr5rrrrr5q0', '.0qr0nnn0rq0.', '0qrr0nnn05rq0', '0qr5rr5rr5rq0', '.0qrr5rr5qq0.', '..000000000..'],
  cinder: ['....0000...', '..00uu330..', '.0uu3lm330.', '.0u1lnol30.', '0u1lnoonl30', '0uu1lmnl1u0', '.0u11ll1uu0', '.00uu11uu0.', '...000000..'],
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
