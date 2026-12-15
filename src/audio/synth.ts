/** Tiny Web Audio building blocks. Everything is generated at runtime: no files, no licences. */

export function midiToFreq(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

export interface ToneOptions {
  freq: number;
  /** Glide target; defaults to `freq`. */
  to?: number;
  dur: number;
  type?: OscillatorType;
  gain?: number;
  attack?: number;
  /** Low-pass cutoff in Hz. */
  lowpass?: number;
}

export interface NoiseOptions {
  dur: number;
  gain?: number;
  filter?: BiquadFilterType;
  freq?: number;
  to?: number;
  q?: number;
  attack?: number;
}

export class Synth {
  private noiseBuffer: AudioBuffer | null = null;

  constructor(
    readonly ctx: AudioContext,
    readonly out: AudioNode,
  ) {}

  private env(t: number, peak: number, attack: number, dur: number): GainNode {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(attack + 0.01, dur));
    return g;
  }

  tone(t: number, o: ToneOptions, out: AudioNode = this.out) {
    const osc = this.ctx.createOscillator();
    osc.type = o.type ?? 'sine';
    osc.frequency.setValueAtTime(o.freq, t);
    if (o.to && o.to !== o.freq) osc.frequency.exponentialRampToValueAtTime(o.to, t + o.dur);
    const g = this.env(t, o.gain ?? 0.3, o.attack ?? 0.005, o.dur);
    let node: AudioNode = osc;
    if (o.lowpass) {
      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = o.lowpass;
      osc.connect(f);
      node = f;
    }
    node.connect(g).connect(out);
    osc.start(t);
    osc.stop(t + o.dur + 0.05);
  }

  noise(t: number, o: NoiseOptions, out: AudioNode = this.out) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.getNoise();
    const f = this.ctx.createBiquadFilter();
    f.type = o.filter ?? 'bandpass';
    f.frequency.setValueAtTime(o.freq ?? 2000, t);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + o.dur);
    f.Q.value = o.q ?? 1;
    const g = this.env(t, o.gain ?? 0.2, o.attack ?? 0.003, o.dur);
    src.connect(f).connect(g).connect(out);
    src.start(t, Math.random() * 0.5);
    src.stop(t + o.dur + 0.05);
  }

  private getNoise(): AudioBuffer {
    if (this.noiseBuffer) return this.noiseBuffer;
    const len = this.ctx.sampleRate;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuffer = buf;
    return buf;
  }
}
