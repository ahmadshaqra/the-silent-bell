export interface Tone {
  wave: OscillatorType | 'noise';
  /** Frequency in Hz; glides to `to` over the tone. For noise this is the filter centre. */
  from: number;
  to?: number;
  /** Start offset and length, in seconds. */
  at?: number;
  len: number;
  vol?: number;
}

export type Sound = readonly Tone[];

/** Plays short synthesised sounds. Stays silent until `unlock` is called from a user gesture. */
export class Synth {
  muted = false;
  private ctx?: AudioContext;
  private out?: GainNode;
  private noise?: AudioBuffer;

  unlock(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const ctx = new AudioContext();
    const out = ctx.createGain();
    out.gain.value = this.muted ? 0 : 1;
    out.connect(ctx.destination);
    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    Object.assign(this, { ctx, out, noise });
  }

  toggleMute(): void {
    this.muted = !this.muted;
    if (this.out) this.out.gain.value = this.muted ? 0 : 1;
  }

  play(sound: Sound): void {
    if (!this.ctx || !this.out || this.muted) return;
    for (const tone of sound) this.playTone(this.ctx, this.out, tone);
  }

  private playTone(ctx: AudioContext, out: GainNode, { wave, from, to = from, at = 0, len, vol = 0.1 }: Tone): void {
    const start = ctx.currentTime + at;
    const end = start + len;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    gain.connect(out);

    const glide = (param: AudioParam) => {
      param.setValueAtTime(from, start);
      param.exponentialRampToValueAtTime(to, end);
    };

    if (wave === 'noise') {
      const src = ctx.createBufferSource();
      src.buffer = this.noise ?? null;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      glide(filter.frequency);
      src.connect(filter).connect(gain);
      src.start(start, Math.random());
      src.stop(end);
    } else {
      const osc = ctx.createOscillator();
      osc.type = wave;
      glide(osc.frequency);
      osc.connect(gain);
      osc.start(start);
      osc.stop(end);
    }
  }
}
