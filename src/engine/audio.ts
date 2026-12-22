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
export type Channel = 'sound' | 'music';

/** Plays short synthesised sounds on two channels. Silent until `unlock` is called from a user gesture. */
export class Synth {
  muted = false;
  private ctx?: AudioContext;
  private noise?: AudioBuffer;
  private master?: GainNode;
  private readonly gains: Partial<Record<Channel, GainNode>> = {};
  private readonly volumes: Record<Channel, number> = { sound: 1, music: 1 };

  unlock(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const ctx = new AudioContext();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 1;
    this.master.connect(ctx.destination);
    for (const channel of ['sound', 'music'] as const) {
      const gain = ctx.createGain();
      gain.gain.value = this.volumes[channel];
      gain.connect(this.master);
      this.gains[channel] = gain;
    }
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  /** Seconds on the audio clock, or null before sound is unlocked. */
  get now(): number | null {
    return this.ctx?.state === 'running' ? this.ctx.currentTime : null;
  }

  setVolume(channel: Channel, volume: number): void {
    this.volumes[channel] = volume;
    const gain = this.gains[channel];
    if (gain) gain.gain.value = volume;
  }

  toggleMute(): void {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 1;
  }

  play(sound: Sound): void {
    if (this.ctx && !this.muted) for (const tone of sound) this.schedule(tone, this.ctx.currentTime + (tone.at ?? 0), 'sound');
  }

  /** Starts one tone at an exact time on the audio clock. */
  schedule({ wave, from, to = from, len, vol = 0.1 }: Tone, start: number, channel: Channel): void {
    const ctx = this.ctx;
    const out = this.gains[channel];
    if (!ctx || !out) return;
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
