import type { Synth, Tone } from './audio';

export interface Voice {
  wave: Tone['wave'];
  vol: number;
  /** How long each note rings, as a multiple of its written length. */
  ring?: number;
  /**
   * Notes separated by spaces, each `pitch:steps`, such as "c4:2 f#4 -:3". Steps default to 1
   * and "-" is a rest. Noise voices use k, s and h for kick, snare and hat.
   */
  notes: string;
}

export interface Song {
  /** Seconds per step. */
  step: number;
  voices: readonly Voice[];
}

export interface Note {
  tone: Pick<Tone, 'from' | 'to'> | null;
  steps: number;
}

/** Notes are booked this far ahead, so a slow frame never causes a gap. */
const AHEAD = 0.15;
const SEMITONES: Record<string, number> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const DRUMS: Record<string, NonNullable<Note['tone']>> = {
  k: { from: 160, to: 50 },
  s: { from: 1900, to: 1200 },
  h: { from: 7500, to: 7000 },
};

export function parseNotes(notes: string): Note[] {
  return notes.trim().split(/\s+/).map((token) => {
    const [pitch, steps = '1'] = token.split(':');
    return { tone: pitch === '-' ? null : DRUMS[pitch] ?? { from: frequency(pitch) }, steps: Number(steps) };
  });
}

function frequency(pitch: string): number {
  const [, letter, accidental, octave] = /^([a-g])([#b]?)(\d)$/.exec(pitch) ?? [];
  if (!letter) throw new Error(`Unknown note "${pitch}"`);
  const semitone = SEMITONES[letter] + (accidental === '#' ? 1 : accidental === 'b' ? -1 : 0);
  return 440 * 2 ** ((Number(octave) * 12 + semitone - 57) / 12);
}

/** Loops one song at a time. Call `update` every frame to keep it fed. */
export class Music {
  private song: Song | null = null;
  private parts: { voice: Voice; notes: Note[]; index: number; step: number }[] = [];
  /** Audio time of step zero. */
  private start: number | null = null;

  constructor(private readonly synth: Synth) {}

  /** Switches songs. Asking for the one already playing changes nothing. */
  play(song: Song | null): void {
    if (song === this.song) return;
    this.song = song;
    this.start = null;
    this.parts = (song?.voices ?? []).map((voice) => ({ voice, notes: parseNotes(voice.notes), index: 0, step: 0 }));
  }

  update(): void {
    const now = this.synth.now;
    if (now === null || !this.song) return;
    // A short breath before a new song lets the last notes of the old one fade.
    this.start ??= now + 0.35;
    const due = this.start + Math.min(...this.parts.map((p) => p.step)) * this.song.step;
    // After a stall, such as a hidden tab, carry on from here rather than rushing to catch up.
    if (due < now - 0.1) this.start += now - due;
    for (const part of this.parts) this.book(part, this.song.step, now + AHEAD);
  }

  private book(part: (typeof this.parts)[number], stepLength: number, until: number): void {
    for (;;) {
      const at = this.start! + part.step * stepLength;
      if (at > until) return;
      const { tone, steps } = part.notes[part.index];
      const { wave, vol, ring = 1 } = part.voice;
      if (tone) this.synth.schedule({ wave, vol, ...tone, len: Math.max(0.05, steps * stepLength * ring) }, at, 'music');
      part.step += steps;
      part.index = (part.index + 1) % part.notes.length;
    }
  }
}
