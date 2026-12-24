import type { Song } from '../engine/music';

/** Repeats a phrase. */
const times = (n: number, phrase: string) => Array(n).fill(phrase).join(' ');
/** Rolls each chord up and back down, one step per note, for eight steps. */
const roll = (...chords: string[]) =>
  chords.map((chord) => {
    const [a, b, c] = chord.split(' ');
    return times(2, `${a} ${b} ${c} ${b}`);
  }).join(' ');

/** The vale's own tune: bright, unhurried, in G. The title screen plays it slowly and bare. */
const VALE_TUNE = `
  d5:2 g5:3 f#5 e5:2   d5:3 a4 b4:2 a4:2   g4:2 b4:2 e5:3 d5   c5:2 b4 a4 g4:4
  d5:2 g5:3 a5 b5:2    a5:3 g5 e5:2 c5:2   e5:2 d5 c5 b4:2 a4:2   g4:6 -:2
  b4:2 d5:2 g5:4       f#5:2 e5 d5 e5:4    e5:2 g5:2 c6:3 b5   a5:2 g5 f#5 d5:4
  g5:3 d5 b4:2 d5:2    e5:3 c5 a4:2 c5:2   b4:2 d5:2 c5:2 a4:2  g4:6 -:2`;
const VALE_BASS = `
  g2:4 d3:4  f#2:4 d3:4  e2:4 b2:4  c3:4 g2:4   g2:4 d3:4  a2:4 e3:4  c3:4 d3:4  g2:4 d3:4
  g2:4 b2:4  b2:4 f#2:4  c3:4 g2:4  d3:4 a2:4   g2:4 b2:4  a2:4 e2:4  c3:4 d3:4  g2:4 g2:4`;

export const SONGS = {
  title: {
    step: 0.42,
    voices: [
      { wave: 'sine', vol: 0.13, ring: 2.2, notes: VALE_TUNE },
      { wave: 'triangle', vol: 0.08, ring: 1.5, notes: VALE_BASS },
    ],
  },
  vale: {
    step: 0.235,
    voices: [
      { wave: 'triangle', vol: 0.12, ring: 1.3, notes: VALE_TUNE },
      { wave: 'triangle', vol: 0.12, notes: VALE_BASS },
      {
        wave: 'square', vol: 0.016,
        notes: roll(
          'g3 b3 d4', 'f#3 a3 d4', 'e3 g3 b3', 'e3 g3 c4', 'g3 b3 d4', 'e3 a3 c4', 'e3 a3 c4', 'g3 b3 d4',
          'g3 b3 d4', 'f#3 b3 d4', 'e3 g3 c4', 'f#3 a3 d4', 'g3 b3 d4', 'e3 a3 c4', 'f#3 a3 c4', 'g3 b3 d4',
        ),
      },
      { wave: 'noise', vol: 0.025, ring: 0.3, notes: times(32, 'h:2 h h') },
    ],
  },
  // A slow waltz in C.
  village: {
    step: 0.24,
    voices: [
      {
        wave: 'triangle', vol: 0.11, ring: 1.4,
        notes: `
          e5:3 g5 e5:2  d5:3 e5 d5:2  c5:2 a4:2 c5:2  g4:6
          a4:3 c5 e5:2  d5:2 c5:2 b4:2  c5:3 b4 a4:2  g4:4 -:2
          e5:3 g5 c6:2  b5:3 a5 g5:2  a5:2 f5:2 d5:2  e5:6
          f5:3 e5 d5:2  e5:2 c5:2 a4:2  b4:3 a4 b4:2  c5:4 -:2`,
      },
      {
        wave: 'triangle', vol: 0.1,
        notes: `
          c3:2 g3:2 g3:2  g2:2 g3:2 g3:2  a2:2 e3:2 e3:2  e2:2 e3:2 e3:2
          f2:2 c3:2 c3:2  g2:2 d3:2 d3:2  f2:2 c3:2 c3:2  c3:2 g3:2 g3:2
          c3:2 g3:2 g3:2  e2:2 e3:2 e3:2  f2:2 c3:2 c3:2  c3:2 g3:2 g3:2
          d3:2 a3:2 a3:2  a2:2 e3:2 e3:2  g2:2 d3:2 d3:2  c3:2 g2:2 c3:2`,
      },
    ],
  },
  // Sparse and low, in A minor.
  crypt: {
    step: 0.3,
    voices: [
      { wave: 'triangle', vol: 0.13, ring: 1.2, notes: times(2, 'a2:3 a2 e3:2 a2:2  f2:3 f2 c3:2 f2:2  d2:3 d2 a2:2 d3:2  e2:3 e2 b2:2 e3:2') },
      {
        wave: 'sine', vol: 0.09, ring: 2,
        notes: '-:4 e4:2 c4:2  a3:6 -:2  -:2 d4:2 f4:2 e4:2  b3:6 -:2   -:4 a4:2 g4:2  e4:4 c4:4  -:2 d4:2 c4:2 a3:2  g#3:6 -:2',
      },
    ],
  },
  // Murky water in D dorian, with a drip on the off-beat.
  mire: {
    step: 0.27,
    voices: [
      { wave: 'triangle', vol: 0.13, notes: times(2, 'd2:3 a2 d3:2 c3:2  d2:3 a2 d3:2 f3:2  g2:3 d3 g3:2 f3:2  a2:3 e3 a2:2 c3:2') },
      {
        wave: 'square', vol: 0.03, ring: 1.4,
        notes: 'd4:3 e4 f4:2 a4:2  g4:3 f4 e4:4  d4:2 f4:2 b4:3 a4  a4:6 -:2   c5:3 b4 a4:2 f4:2  g4:3 a4 f4:4  e4:2 g4:2 f4:2 e4:2  d4:6 -:2',
      },
      { wave: 'sine', vol: 0.05, ring: 1.2, notes: times(8, '-:3 a5 -:2 d6 -') },
    ],
  },
  // High, glassy and slow, in E minor.
  frost: {
    step: 0.3,
    voices: [
      {
        wave: 'sine', vol: 0.1, ring: 2.4,
        notes: 'b5:3 e6 d6:2 b5:2  a5:3 b5 g5:4  e5:2 g5:2 a5:2 b5:2  f#5:6 -:2   g5:3 a5 b5:2 d6:2  c6:3 b5 a5:4  g5:2 f#5:2 e5:2 d#5:2  e5:6 -:2',
      },
      { wave: 'triangle', vol: 0.11, ring: 1.6, notes: 'e2:4 b2:4  c3:4 g2:4  a2:4 e2:4  b2:4 f#2:4   g2:4 d3:4  a2:4 e2:4  c3:4 b2:4  e2:4 e2:4' },
      { wave: 'triangle', vol: 0.035, notes: roll('e4 g4 b4', 'e4 g4 c5', 'e4 a4 c5', 'd#4 f#4 b4', 'd4 g4 b4', 'e4 a4 c5', 'e4 g4 c5', 'e4 g4 b4') },
    ],
  },
  // The bell's three notes, always unfinished, over a climbing bass in C minor.
  steeple: {
    step: 0.25,
    voices: [
      { wave: 'triangle', vol: 0.13, notes: times(2, 'c2:2 c3 c2 g2:2 c3:2  ab2:2 ab2 eb3 c3:2 ab2:2  f2:2 f3 f2 c3:2 f2:2  g2:2 g2 d3 b2:2 g2:2') },
      {
        wave: 'square', vol: 0.03, ring: 1.3,
        notes: 'c5:2 eb5:2 g5:4  -:2 ab5 g5 eb5:4  f5:2 eb5 d5 c5:4  b4:6 -:2   c5:2 eb5:2 g5:4  -:2 c6 bb5 ab5:4  g5:2 f5 eb5 d5:4  c5:6 -:2',
      },
      { wave: 'sine', vol: 0.08, ring: 4, notes: times(4, 'c4:16') },
    ],
  },
  // Hammers in G minor: a stamping bass, and a tune that keeps getting interrupted.
  forge: {
    step: 0.2,
    voices: [
      { wave: 'triangle', vol: 0.15, notes: times(2, 'g2 g2 -:2 g3 g2 d3:2  g2 g2 -:2 bb2 a2 g2:2  eb2 eb2 -:2 eb3 eb2 bb2:2  d2 d2 -:2 d3 c3 a2:2') },
      {
        wave: 'square', vol: 0.028, ring: 1.2,
        notes: 'g4:3 bb4 a4:2 -:2  d5:3 c5 bb4:2 -:2  g4:2 bb4:2 eb5:4  d5:6 -:2   f5:3 eb5 d5:2 -:2  c5:3 bb4 a4:2 -:2  bb4:2 g4:2 eb4:4  d4:6 -:2',
      },
      { wave: 'noise', vol: 0.07, ring: 0.6, notes: times(16, 'k:2 h s') },
    ],
  },
  // Something small running on something taut, in B minor.
  loom: {
    step: 0.17,
    voices: [
      { wave: 'triangle', vol: 0.05, notes: roll('b3 d4 f#4', 'b3 d4 g4', 'a3 c#4 f#4', 'a#3 c#4 e4', 'b3 d4 f#4', 'b3 e4 g4', 'a#3 c#4 f#4', 'b3 d4 f#4') },
      { wave: 'triangle', vol: 0.13, ring: 1.2, notes: 'b2:8 g2:8 d2:8 f#2:8  b2:8 e2:8 f#2:8 b2:8' },
      { wave: 'sine', vol: 0.085, ring: 2.2, notes: 'f#5:6 e5:2  d5:8  c#5:4 a4:4  a#4:8   b4:4 d5:4  g5:6 f#5:2  e5:4 c#5:4  b4:8' },
    ],
  },
  // Wide open, and a little out to sea, in E phrygian.
  sands: {
    step: 0.25,
    voices: [
      { wave: 'triangle', vol: 0.12, ring: 1.4, notes: times(2, 'e2:3 b2 e3:2 b2:2  e2:3 b2 e3:2 b2:2  f2:3 c3 f3:2 c3:2  e2:3 b2 g#3:2 b2:2') },
      {
        wave: 'triangle', vol: 0.09, ring: 1.5,
        notes: 'e5:3 f5 e5:2 d5:2  b4:6 -:2  c5:3 d5 c5:2 a4:2  b4:6 -:2   e5:2 g5:2 a5:3 g5  f5:3 e5 d5:4  c5:2 d5 c5 b4:2 a4:2  g#4:2 b4:2 e4:4',
      },
      { wave: 'noise', vol: 0.03, ring: 0.5, notes: times(16, 'h:2 h h') },
    ],
  },
  // For the places nobody has to go: a slow dare, in F sharp minor.
  delve: {
    step: 0.24,
    voices: [
      { wave: 'triangle', vol: 0.13, ring: 1.2, notes: times(2, 'f#2:3 f#2 c#3:2 f#2:2  d2:3 d2 a2:2 d3:2  e2:3 e2 b2:2 e2:2  c#2:3 c#2 g#2:2 c#3:2') },
      {
        wave: 'square', vol: 0.028, ring: 1.4,
        notes: 'c#5:3 f#5 e5:2 c#5:2  a4:6 -:2  b4:3 c#5 b4:2 g#4:2  c#5:6 -:2   f#5:3 g#5 a5:2 f#5:2  e5:3 d5 c#5:4  b4:2 g#4:2 e4:2 b4:2  c#5:6 -:2',
      },
      { wave: 'sine', vol: 0.045, ring: 1.6, notes: roll('f#4 a4 c#5', 'd4 f#4 a4', 'e4 g#4 b4', 'c#4 f4 g#4', 'f#4 a4 c#5', 'd4 f#4 a4', 'e4 g#4 b4', 'c#4 f4 g#4') },
      { wave: 'noise', vol: 0.03, ring: 0.4, notes: times(16, 'h:3 h') },
    ],
  },
  // Five things a bell is for, each asked twice and not answered, in A flat minor.
  calling: {
    step: 0.23,
    voices: [
      { wave: 'triangle', vol: 0.13, ring: 1.2, notes: times(2, 'g#2:2 d#3 g#3 b3:2 g#3:2  e2:2 b2 e3 g#3:2 e3:2  c#3:2 g#2 c#3 e3:2 c#3:2  d#3:2 a#2 d#3 g3:2 d#3:2') },
      {
        wave: 'triangle', vol: 0.08, ring: 1.7,
        notes: 'd#5:6 b4:2  g#4:3 a#4 b4:4  c#5:3 e5 d#5:2 c#5:2  a#4:6 -:2   d#5:6 g#5:2  f#5:3 e5 d#5:4  c#5:2 b4:2 a#4:3 g4  g#4:6 -:2',
      },
      { wave: 'sine', vol: 0.06, ring: 3, notes: times(4, '-:8 g#5:4 d#5:4') },
      { wave: 'noise', vol: 0.03, ring: 0.4, notes: times(16, 'k:2 h h') },
    ],
  },
  // A ferryman's jig, unhurried because the tide is, in D.
  harbour: {
    step: 0.2,
    voices: [
      {
        wave: 'triangle', vol: 0.11, ring: 1.3,
        notes: `
          d5:2 f#5 a5:2 f#5  g5:2 e5 c#5:2 e5  d5:2 f#5 a5:2 d6  b5:2 a5 f#5:3
          g5:2 b5 d6:2 b5  a5:2 f#5 d5:2 f#5  e5:2 g5 f#5:2 e5  d5:3 -:3
          b4:2 d5 g5:2 d5  a4:2 d5 f#5:2 d5  b4:2 e5 g5:2 b5  a5:3 e5:3
          f#5:2 a5 d6:2 a5  b5:2 g5 e5:2 g5  f#5:2 e5 c#5:2 e5  d5:6`,
      },
      {
        wave: 'triangle', vol: 0.12,
        notes: `
          d3:3 a2:3  a2:3 e3:3  d3:3 a2:3  g2:3 d3:3  g2:3 d3:3  d3:3 a2:3  a2:3 c#3:3  d3:3 a2:3
          g2:3 b2:3  d3:3 a2:3  e3:3 b2:3  a2:3 c#3:3  d3:3 f#3:3  g2:3 b2:3  a2:3 c#3:3  d3:3 d2:3`,
      },
      { wave: 'noise', vol: 0.022, ring: 0.3, notes: times(16, 'h:2 h h:3') },
    ],
  },
  // High ground and a long way to look, in F lydian.
  moor: {
    step: 0.26,
    voices: [
      { wave: 'sine', vol: 0.11, ring: 2, notes: 'c5:3 f5 a5:4  g5:3 f5 e5:4  d5:2 f5:2 b5:3 a5  g5:8   a5:3 c6 b5:2 g5:2  a5:2 f5:2 d5:4  e5:2 g5:2 c5:2 e5:2  f5:6 -:2' },
      { wave: 'triangle', vol: 0.12, ring: 1.3, notes: 'f2:4 c3:4  c3:4 g2:4  g2:4 d3:4  c3:4 e3:4   f2:4 c3:4  d3:4 a2:4  c3:4 g2:4  f2:4 f2:4' },
      { wave: 'triangle', vol: 0.032, notes: roll('f4 a4 c5', 'e4 g4 c5', 'd4 g4 b4', 'e4 g4 c5', 'f4 a4 c5', 'f4 a4 d5', 'e4 g4 c5', 'f4 a4 c5') },
    ],
  },
  // Quick and driving, in D minor.
  boss: {
    step: 0.13,
    voices: [
      { wave: 'triangle', vol: 0.15, notes: `${times(4, 'd2 d3 d2 d3')} ${times(4, 'bb1 bb2 bb1 bb2')} ${times(4, 'c2 c3 c2 c3')} ${times(4, 'a1 a2 a1 a2')}` },
      {
        wave: 'square', vol: 0.035, ring: 1.1,
        notes: 'd4:2 f4:2 a4:3 g#4 a4:4 f4:4   d5:3 c5 bb4:2 a4:2 bb4:4 f4:4   e4:2 g4:2 c5:3 bb4 a4:2 g4:2 e4:4   c#4:2 e4:2 a4:3 g4 a4:8',
      },
      { wave: 'noise', vol: 0.09, ring: 0.7, notes: times(8, 'k:2 h h s:2 h h') },
    ],
  },
} as const satisfies Record<string, Song>;

export type SongName = keyof typeof SONGS;
