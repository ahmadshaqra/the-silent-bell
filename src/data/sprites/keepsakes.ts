import { mirrored, type Pixels } from '../../engine/sprites';

const handbell = mirrored(['..000', '.0hh0', '.0h00', '.0hhh', '..0gg', '..000', '.0noo', '.0no5', '0hnoo', '0hnno', '0hhnn', '00000', '...0h', '....0']);
/** Leans a hanging thing over by moving each row further than the one above. */
const swung = (px: Pixels, by: number): string[] =>
  px.map((row, i) => {
    const shift = Math.round((by * i) / (px.length - 1));
    return '.'.repeat(Math.abs(by) + shift) + row + '.'.repeat(Math.abs(by) - shift);
  });

/** Small things people have lost or want, and the pieces of the bell. */
export const KEEPSAKE_ART: Record<string, Pixels> = {
  handbell,
  handbellLeft: swung(handbell, -3),
  handbellRight: swung(handbell, 3),
  feather: ['........00.', '......00550', '.....055550', '....0554550', '...05545540', '...05455400', '..05455440.', '..0454400..', '..04400....', '.04000.....', '040........', '00.........'],
  herring: ['..........0.', '....0000.0h0', '..00iiih0hh0', '.0i0iihhhh0.', '0iiihihhgh0.', '0hhhhhhg0hh0', '.0hhggg00gg0', '..0000..000.'],
  coal: ['....0000....', '...0hiih0...', '....0gg0....', '...0hhih0...', '..0hhhihh0..', '.0hh0110ih0.', '.0h011310h0.', '.0h0111100h.'.replace('h.', '0.'), '.0ghhhhhhg0.', '..0gggggg0..', '...000000...'],
  honey: mirrored(['.00000', '.0hhii', '.00000', '..0ono', '.0onoo', '.0noon', '.0n055', '.0n0hh', '.0hn55', '..0hnn', '...000']),
  moonsilver: ['...00000000.', '..05555eee0.', '.05555eeedd0', '055555eed0d0', '0000000000d0', '0eeeeeedd0d0', '0e5eeeddd000', '0eeeedddd00.', '00000000000.'],
  iron: ['....0000....', '..003u330...', '.03u33m330..', '03333mno330.', '0u33mno5m3u0', '0333mnom33u0', '0uu33mm33u10', '.0u3u33uu10.', '..0uuuu110..', '...000000...'],
  snowbell: ['....000....', '...05550...', '..0555550..', '..05e5e50..', '..0e0e0e0..', '...07070...', '..000700...', '.0890700...', '.0998780...', '..000780...', '....070....', '....000....'],
  echo: mirrored(['....00', '...0ee', '..0e55', '.00e5e', '0e0e5e', '0ed0ee', '.00ee5', '..0dee', '.00000', '....0d', '.....0']),
  // One from each guardian of the far dungeons.
  oakcrest: ['....00000....', '...0ooooo0...', '..0ooo7oon0..', '.0oo77a76nn0.', '0oo77aa966nn0', '0oo7aa7996nh0', '0o776a79666h0', '0on6aa7996hh0', '0nn66a7966hh0', '.0nn66766hh0.', '..0nhh7hhh0..', '...0hhhhh0...', '....00000....'],
  starcrest: ['....00000....', '...0ooooo0...', '..0ooo5oon0..', '.0oott5tsnn0.', '0oottt5sssnn0', '0oott555ssnh0', '0o5555e5555h0', '0onss555sshh0', '0nnsss5ssshh0', '.0nnss5sshh0.', '..0nhh5hhh0..', '...0hhhhh0...', '....00000....'],
  tidecrest: ['....00000....', '...0ooooo0...', '..0ooocoon0..', '.0ooccccbnn0.', '0ooccc55bbnn0', '0oocc5eb5bnh0', '0occeedeebbh0', '0ondeedddbhh0', '0nnedde5edhh0', '.0nnbeedbhh0.', '..0nhhbhhh0..', '...0hhhhh0...', '....00000....'],
  clapper: mirrored(['..000', '.0n00', '.0n0.', '..00n', '...0n', '...0n', '...0n', '..0hn', '.0hnn', '.0hno', '.0hnn', '..000']),
  rope: ['...00000....', '..0ijiji0...', '.0ij000ji0..', '.0j0...0i0..', '.0ij000ji00.', '..0ijijiji0.', '..00000ijh0.', '.0ijijijh0..', '.0hihihh0...', '..00000i0...', '......0jh0..', '.......00...'],
};
