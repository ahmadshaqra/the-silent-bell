import { mirrored, recoloured, rotated, type Pixels } from '../../engine/sprites';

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

const coins = {
  coin0: ['..0000..', '.0oonn0.', '0o5onnn0', '0oohhnn0', '0oohhnn0', '0onnnnh0', '.0nnhh0.', '..0000..'],
  coin1: ['..000..', '.0onn0.', '.05nn0.', '.0ohn0.', '.0ohn0.', '.0onh0.', '.0nhh0.', '..000..'],
  coin2: ['..00..', '..0o0.', '..0o0.', '..0n0.', '..0n0.', '..0n0.', '..0h0.', '..00..'],
};
const silver = (px: Pixels) => recoloured(px, { o: 'e', n: 'd', h: 'c' });

const hookUp = mirrored(['.....0', '..000d', '.0dd0d', '.0d00v', '.000.0', '....0v', '....0v', '....00']);

export const ITEM_ART: Record<string, Pixels> = {
  boomerang,
  boomerang1: rotated(boomerang),
  boomerang2: rotated(rotated(boomerang)),
  boomerang3: rotated(rotated(rotated(boomerang))),
  heart2: ['.00...00.', '0mm0.0ll0', '0m5l0lll0', '0lllllll0', '.0lllll0.', '..0lkk0..', '...0k0...', '....0....'],
  heart1: ['.00...00.', '0mm0.0110', '0m5l01110', '0llll1110', '.0lll110.', '..0l110..', '...010...', '....0....'],
  heart0: ['.00...00.', '0110.0110', '011101110', '011111110', '.0111110.', '..01110..', '...010...', '....0....'],
  ...coins,
  silver0: silver(coins.coin0),
  silver1: silver(coins.coin1),
  silver2: silver(coins.coin2),
  coins: coins.coin0,
  muted: ['...0....0', '..00.0.0.', '0000..0..', '0550.0.0.', '0000....0', '..00.....', '...0.....'].map((row) => row.replaceAll('0', '4')),
  key: ['..000..', '.0ono0.', '0o000n0', '0n0.0n0', '0n000h0', '.0nnh0.', '..0n0..', '..0n00.', '..0nn0.', '..0n00.', '..0nn0.', '...00..'],
  vessel: mirrored(['.00...', '0ii000', '0ihhhh', '.000mm', '.0mm5m', '0mm5mm', '0lmmmm', '0llmmm', '0kllll', '.0kkll', '..0000']),
  grapple: [
    '.......0000.',
    '......0dd00.',
    '.......0dd0.',
    '..0000..0d0.',
    '.0h00d00dd0.',
    '0hg0.0dddd0.',
    '0hg0..0dd0..',
    '0ihg000v0...',
    '.0ihhggh0...',
    '..0iihh0....',
    '...0000.....',
  ],
  lantern: mirrored(['...000', '..0h00', '.0h0..', '.0hhhh', '..0ggg', '..0noo', '.0nno5', '.0nno5', '.0mnoo', '..0ggg', '.0hhhh', '.00000']),
  caps: ['......00..', '.....0on0.', '.....0g0..', '...00000..', '..0llmm00.', '.0ll55mml0', '0lll55mmm0', '0klllllll0', '.00jjjj00.', '..0pjjp0..', '..000000..'],
  tonic: mirrored(['..000', '..0hh', '..000', '..0ee', '.00ee', '0eeee', '09aaa', '099aa', '0899a', '.0899', '..000']),
  boots: ['..00000.....', '..0lll0.....', '..0kll0.....', '..0kll0000..', '.00klllmm00.', '050klllllll0', '55500kkkkkk0', '.0500ffffff0', '..0.0000000.'],
  edge: ['.........000', '........0550', '.......0540.', '......0540..', '.....0540...', '.0..0540....', '0n00540.....', '.0nn00......', '..0nn0......', '.0g00n0.....', '0g0..00.....', '00..........'],
  whistle: ['..00000000..', '.0eeddddd00.', '0e00ddddccc0', '0d00dddcccc0', '0cddd0000000', '.0cc00......', '..00........'],
  note: mirrored(['.......', '......0', '......0', '.....0o', '....0no', '....0no', '...0nno', '...0nno', '..0hnnn', '.0hhnnn', '.000000', '....0nn', '.....00']),
  hookUp,
  hookSide: rotated(hookUp),
  hookDown: rotated(rotated(hookUp)),
  flame0: ['....0.....', '...0m0....', '..0mm00...', '..0mnm0.0.', '.0mnnm00m0', '.0mnonmmm0', '0mnoonnmm0', '0mno5onnm0', '.0mnoonm0.', '..000000..'],
  flame1: ['......0...', '.....0m0..', '....0mm0..', '.0..0nm0..', '0m00mnnm0.', '0mmmnonm0.', '0mnnoonm0.', '0mno5onnm0', '.0mnoonm0.', '..000000..'],
};
