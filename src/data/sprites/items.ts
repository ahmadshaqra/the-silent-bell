import { rotated, type Pixels } from '../../engine/sprites';

const boomerang = [
  '00000.....',
  '0jji00....',
  '0ihhhh0...',
  '00ghhhh0..',
  '..00ghhh0.',
  '....0ghh0.',
  '.....0hhh0',
  '.....0ghi0',
  '.....0ghj0',
  '......0000',
];

export const ITEM_ART: Record<string, Pixels> = {
  boomerang,
  boomerang1: rotated(boomerang),
  boomerang2: rotated(rotated(boomerang)),
  boomerang3: rotated(rotated(rotated(boomerang))),
  heart2: ['.00...00.', '0mm0.0ll0', '0m5l0lll0', '0lllllll0', '.0lllll0.', '..0lkk0..', '...0k0...', '....0....'],
  heart1: ['.00...00.', '0mm0.0110', '0m5l01110', '0llll1110', '.0lll110.', '..0l110..', '...010...', '....0....'],
  heart0: ['.00...00.', '0110.0110', '011101110', '011111110', '.0111110.', '..01110..', '...010...', '....0....'],
  coin0: ['..0000..', '.0oonn0.', '0o5onnn0', '0oohhnn0', '0oohhnn0', '0onnnnh0', '.0nnhh0.', '..0000..'],
  coin1: ['..000..', '.0onn0.', '.05nn0.', '.0ohn0.', '.0ohn0.', '.0onh0.', '.0nhh0.', '..000..'],
  coin2: ['..00..', '..0o0.', '..0o0.', '..0n0.', '..0n0.', '..0n0.', '..0h0.', '..00..'],
  muted: ['...0....0', '..00.0.0.', '0000..0..', '0550.0.0.', '0000....0', '..00.....', '...0.....'].map((row) => row.replaceAll('0', '4')),
  key: ['..000..', '.0ono0.', '0o000n0', '0n0.0n0', '0n000h0', '.0nnh0.', '..0n0..', '..0n00.', '..0nn0.', '..0n00.', '..0nn0.', '...00..'],
};
