import type { Sound } from '../engine/audio';

export const SOUNDS = {
  swing: [{ wave: 'noise', from: 1800, to: 5200, len: 0.09, vol: 0.12 }],
  dash: [{ wave: 'noise', from: 2600, to: 500, len: 0.15, vol: 0.14 }],
  spin: [
    { wave: 'noise', from: 1200, to: 5600, len: 0.16, vol: 0.16 },
    { wave: 'noise', from: 1500, to: 6000, at: 0.14, len: 0.18, vol: 0.14 },
  ],
  lunge: [{ wave: 'noise', from: 900, to: 6200, len: 0.12, vol: 0.18 }],
  equip: [
    { wave: 'noise', from: 700, to: 2400, len: 0.12, vol: 0.12 },
    { wave: 'triangle', from: 392, to: 523, at: 0.05, len: 0.16, vol: 0.12 },
  ],
  page: [{ wave: 'noise', from: 3200, to: 1400, len: 0.07, vol: 0.08 }],
  charged: [
    { wave: 'sine', from: 880, len: 0.08, vol: 0.1 },
    { wave: 'sine', from: 1320, at: 0.07, len: 0.16, vol: 0.1 },
  ],
  beam: [
    { wave: 'sine', from: 1047, to: 1568, len: 0.22, vol: 0.09 },
    { wave: 'triangle', from: 523, to: 784, len: 0.18, vol: 0.06 },
  ],
  splash: [
    { wave: 'noise', from: 1800, to: 400, len: 0.24, vol: 0.18 },
    { wave: 'sine', from: 420, to: 140, len: 0.2, vol: 0.12 },
  ],
  echo: [
    { wave: 'sine', from: 784, len: 0.5, vol: 0.12 },
    { wave: 'sine', from: 988, at: 0.12, len: 0.5, vol: 0.1 },
    { wave: 'sine', from: 1319, at: 0.24, len: 0.9, vol: 0.1 },
  ],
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
  cut: [{ wave: 'noise', from: 5200, to: 2200, len: 0.08, vol: 0.12 }],
  smash: [
    { wave: 'noise', from: 2600, to: 500, len: 0.18, vol: 0.22 },
    { wave: 'triangle', from: 300, to: 90, len: 0.1, vol: 0.12 },
  ],
  throw: [{ wave: 'triangle', from: 380, to: 760, len: 0.12, vol: 0.12 }],
  whirl: [{ wave: 'triangle', from: 520, to: 420, len: 0.05, vol: 0.05 }],
  catch: [{ wave: 'triangle', from: 700, to: 460, len: 0.06, vol: 0.12 }],
  stun: [{ wave: 'square', from: 900, to: 500, len: 0.14, vol: 0.06 }],
  push: [{ wave: 'noise', from: 260, to: 180, len: 0.26, vol: 0.3 }],
  plate: [{ wave: 'triangle', from: 220, to: 110, len: 0.12, vol: 0.2 }],
  gate: [
    { wave: 'noise', from: 900, to: 300, len: 0.3, vol: 0.2 },
    { wave: 'square', from: 90, to: 60, at: 0.08, len: 0.22, vol: 0.08 },
  ],
  chime: [
    { wave: 'sine', from: 1568, len: 0.9, vol: 0.14 },
    { wave: 'sine', from: 2349, at: 0.03, len: 0.7, vol: 0.08 },
    { wave: 'sine', from: 3136, at: 0.06, len: 0.4, vol: 0.05 },
  ],
  stairs: [
    { wave: 'noise', from: 500, len: 0.06, vol: 0.14 },
    { wave: 'noise', from: 420, at: 0.13, len: 0.06, vol: 0.14 },
    { wave: 'noise', from: 340, at: 0.26, len: 0.06, vol: 0.14 },
  ],
  crackle: [{ wave: 'square', from: 2600, to: 3400, len: 0.05, vol: 0.04 }],
  shatter: [
    { wave: 'noise', from: 7000, to: 2600, len: 0.2, vol: 0.14 },
    { wave: 'sine', from: 2093, to: 1400, len: 0.12, vol: 0.06 },
  ],
  snap: [
    { wave: 'square', from: 300, to: 120, len: 0.06, vol: 0.09 },
    { wave: 'noise', from: 2000, to: 800, len: 0.06, vol: 0.14 },
  ],
  roar: [
    { wave: 'sawtooth', from: 90, to: 220, len: 0.35, vol: 0.14 },
    { wave: 'sawtooth', from: 220, to: 55, at: 0.35, len: 0.7, vol: 0.14 },
    { wave: 'noise', from: 600, to: 200, len: 1, vol: 0.2 },
  ],
  bossWindup: [{ wave: 'sawtooth', from: 80, to: 190, len: 0.5, vol: 0.08 }],
  swoop: [{ wave: 'noise', from: 400, to: 2400, len: 0.3, vol: 0.2 }],
  slam: [
    { wave: 'triangle', from: 110, to: 34, len: 0.35, vol: 0.34 },
    { wave: 'noise', from: 700, to: 90, len: 0.4, vol: 0.32 },
  ],
  eye: [
    { wave: 'sine', from: 220, to: 660, len: 0.6, vol: 0.1 },
    { wave: 'sine', from: 226, to: 672, len: 0.6, vol: 0.1 },
  ],
  wail: [
    { wave: 'square', from: 880, to: 220, len: 0.3, vol: 0.06 },
    { wave: 'sine', from: 1200, to: 300, len: 0.35, vol: 0.1 },
  ],
  bossDie: [
    { wave: 'sawtooth', from: 300, to: 40, len: 0.9, vol: 0.14 },
    { wave: 'noise', from: 2000, to: 80, len: 1.1, vol: 0.3 },
  ],
  bubble: [
    { wave: 'sine', from: 260, to: 520, len: 0.07, vol: 0.09 },
    { wave: 'sine', from: 340, to: 640, at: 0.09, len: 0.07, vol: 0.08 },
  ],
  flutter: [{ wave: 'noise', from: 1400, to: 2600, len: 0.07, vol: 0.07 }, { wave: 'noise', from: 1400, to: 2600, at: 0.09, len: 0.07, vol: 0.06 }],
  crash: [
    { wave: 'noise', from: 3400, to: 500, len: 0.2, vol: 0.16 },
    { wave: 'triangle', from: 170, to: 60, len: 0.14, vol: 0.18 },
  ],
  thunder: [
    { wave: 'noise', from: 5200, to: 200, len: 0.5, vol: 0.24 },
    { wave: 'triangle', from: 110, to: 32, at: 0.05, len: 1.1, vol: 0.26 },
    { wave: 'noise', from: 500, to: 80, at: 0.3, len: 1, vol: 0.16 },
  ],
  inhale: [
    { wave: 'noise', from: 300, to: 1500, len: 1.6, vol: 0.16 },
    { wave: 'sawtooth', from: 60, to: 95, len: 1.4, vol: 0.06 },
  ],
  vanish: [{ wave: 'sine', from: 900, to: 180, len: 0.3, vol: 0.12 }],
  toll: [
    { wave: 'sine', from: 196, len: 1.3, vol: 0.2 },
    { wave: 'sine', from: 277, len: 0.9, vol: 0.1 },
    { wave: 'triangle', from: 98, len: 0.9, vol: 0.14 },
  ],
  blast: [
    { wave: 'triangle', from: 150, to: 30, len: 0.45, vol: 0.36 },
    { wave: 'noise', from: 1600, to: 90, len: 0.5, vol: 0.4 },
  ],
  plant: [{ wave: 'triangle', from: 240, to: 160, len: 0.08, vol: 0.16 }],
  burn: [
    { wave: 'noise', from: 900, to: 2400, len: 0.22, vol: 0.14 },
    { wave: 'sawtooth', from: 160, to: 90, len: 0.16, vol: 0.04 },
  ],
  melt: [{ wave: 'noise', from: 6000, to: 1800, len: 0.5, vol: 0.12 }],
  hook: [{ wave: 'noise', from: 3200, to: 4200, len: 0.1, vol: 0.12 }, { wave: 'square', from: 300, to: 520, len: 0.1, vol: 0.04 }],
  bite: [
    { wave: 'triangle', from: 320, to: 140, len: 0.09, vol: 0.2 },
    { wave: 'noise', from: 1400, to: 700, len: 0.06, vol: 0.18 },
  ],
  tonic: [
    { wave: 'sine', from: 392, to: 523, len: 0.14, vol: 0.14 },
    { wave: 'sine', from: 523, to: 784, at: 0.14, len: 0.3, vol: 0.14 },
  ],
  bell: [
    { wave: 'sine', from: 392, len: 2.8, vol: 0.2 },
    { wave: 'sine', from: 784, len: 2, vol: 0.1 },
    { wave: 'sine', from: 940, len: 1.4, vol: 0.07 },
    { wave: 'sine', from: 1176, len: 1, vol: 0.05 },
    { wave: 'sine', from: 196, len: 3, vol: 0.12 },
  ],
  handbell: [
    { wave: 'sine', from: 1175, len: 0.9, vol: 0.12 },
    { wave: 'sine', from: 2350, len: 0.6, vol: 0.05 },
    { wave: 'sine', from: 3243, len: 0.3, vol: 0.035 },
    { wave: 'triangle', from: 587, len: 0.4, vol: 0.05 },
  ],
  carry: [
    { wave: 'noise', from: 500, to: 3400, len: 0.75, vol: 0.08 },
    { wave: 'sine', from: 587, to: 1175, len: 0.7, vol: 0.06 },
    { wave: 'sine', from: 880, to: 1760, at: 0.1, len: 0.65, vol: 0.04 },
  ],
  blip: [{ wave: 'square', from: 520, len: 0.025, vol: 0.025 }],
  select: [{ wave: 'square', from: 660, to: 880, len: 0.07, vol: 0.05 }],
  chest: [
    { wave: 'triangle', from: 180, to: 320, len: 0.18, vol: 0.16 },
    { wave: 'noise', from: 700, to: 1400, len: 0.14, vol: 0.08 },
  ],
  unlock: [
    { wave: 'square', from: 320, len: 0.05, vol: 0.08 },
    { wave: 'square', from: 200, at: 0.09, len: 0.09, vol: 0.08 },
    { wave: 'noise', from: 400, to: 200, at: 0.12, len: 0.2, vol: 0.14 },
  ],
  eat: [
    { wave: 'noise', from: 900, to: 500, len: 0.07, vol: 0.14 },
    { wave: 'noise', from: 1000, to: 500, at: 0.12, len: 0.07, vol: 0.14 },
    { wave: 'triangle', from: 440, to: 660, at: 0.24, len: 0.16, vol: 0.12 },
  ],
  stroke: [{ wave: 'noise', from: 900, to: 300, len: 0.16, vol: 0.07 }],
  sail: [
    { wave: 'noise', from: 300, to: 900, len: 0.7, vol: 0.12 },
    { wave: 'noise', from: 900, to: 250, at: 0.7, len: 1.1, vol: 0.1 },
    { wave: 'triangle', from: 392, len: 0.3, at: 0.2, vol: 0.08 },
    { wave: 'triangle', from: 523, len: 0.5, at: 0.5, vol: 0.08 },
  ],
  slide: [{ wave: 'noise', from: 3000, to: 5200, len: 0.3, vol: 0.08 }],
  fanfare: [
    { wave: 'square', from: 523, at: 0.1, len: 0.12, vol: 0.06 },
    { wave: 'square', from: 659, at: 0.22, len: 0.12, vol: 0.06 },
    { wave: 'square', from: 784, at: 0.34, len: 0.12, vol: 0.06 },
    { wave: 'square', from: 1047, at: 0.46, len: 0.45, vol: 0.06 },
    { wave: 'triangle', from: 262, at: 0.46, len: 0.5, vol: 0.14 },
  ],
} as const satisfies Record<string, Sound>;

export type SoundName = keyof typeof SOUNDS;
