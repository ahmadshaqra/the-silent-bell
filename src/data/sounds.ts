import type { Sound } from '../engine/audio';

export const SOUNDS = {
  swing: [{ wave: 'noise', from: 1800, to: 5200, len: 0.09, vol: 0.12 }],
  hit: [
    { wave: 'square', from: 240, to: 90, len: 0.09, vol: 0.1 },
    { wave: 'noise', from: 2400, to: 700, len: 0.07, vol: 0.16 },
  ],
  kill: [
    { wave: 'square', from: 420, to: 60, len: 0.2, vol: 0.1 },
    { wave: 'noise', from: 3000, to: 300, len: 0.22, vol: 0.18 },
  ],
  hurt: [
    { wave: 'sawtooth', from: 330, to: 110, len: 0.18, vol: 0.12 },
    { wave: 'noise', from: 900, to: 300, len: 0.12, vol: 0.15 },
  ],
  die: [
    { wave: 'triangle', from: 440, to: 330, len: 0.2, vol: 0.18 },
    { wave: 'triangle', from: 330, to: 220, at: 0.2, len: 0.25, vol: 0.18 },
    { wave: 'triangle', from: 220, to: 70, at: 0.45, len: 0.7, vol: 0.18 },
  ],
  coin: [
    { wave: 'square', from: 988, len: 0.06, vol: 0.06 },
    { wave: 'square', from: 1319, at: 0.06, len: 0.16, vol: 0.06 },
  ],
  heart: [
    { wave: 'triangle', from: 523, len: 0.08, vol: 0.16 },
    { wave: 'triangle', from: 784, at: 0.08, len: 0.16, vol: 0.16 },
  ],
  windup: [{ wave: 'square', from: 140, to: 260, len: 0.22, vol: 0.05 }],
  bonk: [
    { wave: 'triangle', from: 130, to: 50, len: 0.16, vol: 0.24 },
    { wave: 'noise', from: 500, to: 150, len: 0.12, vol: 0.2 },
  ],
  shoot: [{ wave: 'square', from: 760, to: 260, len: 0.13, vol: 0.07 }],
  clink: [
    { wave: 'square', from: 1900, to: 1500, len: 0.05, vol: 0.06 },
    { wave: 'triangle', from: 2600, to: 2300, len: 0.12, vol: 0.08 },
  ],
} as const satisfies Record<string, Sound>;

export type SoundName = keyof typeof SOUNDS;
