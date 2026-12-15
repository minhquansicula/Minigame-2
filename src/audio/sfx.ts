import { midiToFreq, type Synth } from './synth';

/**
 * Sound-effect recipes. All are short (< 0.5 s) "sticker/comic" pops, generated with Web Audio.
 * `level` is an optional intensity (e.g. countdown step or seconds left).
 */
export const SFX_RECIPES = {
  tap: (s: Synth, t: number) => {
    s.tone(t, { freq: 880, to: 1320, dur: 0.06, type: 'triangle', gain: 0.22 });
  },
  grab: (s: Synth, t: number) => {
    s.noise(t, { dur: 0.12, freq: 2200, to: 3200, q: 0.8, gain: 0.08 });
  },
  skip: (s: Synth, t: number) => {
    s.noise(t, { dur: 0.24, filter: 'lowpass', freq: 3500, to: 500, gain: 0.22 });
    s.tone(t + 0.16, { freq: 150, to: 60, dur: 0.14, type: 'sine', gain: 0.45 });
    s.noise(t + 0.16, { dur: 0.06, filter: 'lowpass', freq: 900, gain: 0.25 });
  },
  accept: (s: Synth, t: number) => {
    s.noise(t, { dur: 0.2, freq: 700, to: 4500, q: 0.7, gain: 0.18 });
    s.tone(t + 0.12, { freq: midiToFreq(84), dur: 0.22, type: 'sine', gain: 0.3 });
    s.tone(t + 0.12, { freq: midiToFreq(91), dur: 0.18, type: 'sine', gain: 0.12 });
  },
  priority: (s: Synth, t: number) => {
    [72, 76, 79, 84, 88].forEach((m, i) => s.tone(t + i * 0.045, { freq: midiToFreq(m), dur: 0.12, type: 'triangle', gain: 0.2 }));
    s.noise(t + 0.15, { dur: 0.3, filter: 'highpass', freq: 6000, gain: 0.08 });
  },
  undo: (s: Synth, t: number) => {
    s.noise(t, { dur: 0.22, freq: 600, to: 3500, q: 0.8, gain: 0.16 });
    s.tone(t, { freq: 900, to: 450, dur: 0.2, type: 'triangle', gain: 0.15 });
  },
  flip: (s: Synth, t: number) => {
    s.noise(t, { dur: 0.05, filter: 'highpass', freq: 2500, gain: 0.22 });
    s.noise(t + 0.07, { dur: 0.06, filter: 'highpass', freq: 1800, gain: 0.16 });
  },
  select: (s: Synth, t: number) => {
    s.tone(t, { freq: 1400, dur: 0.035, type: 'square', gain: 0.08, lowpass: 3000 });
  },
  correct: (s: Synth, t: number) => {
    s.tone(t, { freq: midiToFreq(88), dur: 0.08, type: 'square', gain: 0.12, lowpass: 5000 });
    s.tone(t + 0.07, { freq: midiToFreq(95), dur: 0.35, type: 'square', gain: 0.12, lowpass: 5000 });
    s.tone(t + 0.07, { freq: midiToFreq(83), dur: 0.4, type: 'sine', gain: 0.25 });
  },
  incorrect: (s: Synth, t: number) => {
    s.tone(t, { freq: 240, to: 160, dur: 0.16, type: 'sawtooth', gain: 0.2, lowpass: 900 });
    s.tone(t + 0.17, { freq: 170, to: 95, dur: 0.24, type: 'sawtooth', gain: 0.2, lowpass: 700 });
  },
  count: (s: Synth, t: number, level = 0) => {
    s.tone(t, { freq: 660 * 1.19 ** level, dur: 0.09, type: 'square', gain: 0.12, lowpass: 3500 });
  },
  go: (s: Synth, t: number) => {
    s.tone(t, { freq: 130, to: 45, dur: 0.35, type: 'sine', gain: 0.6 });
    s.noise(t, { dur: 0.25, filter: 'lowpass', freq: 1500, to: 300, gain: 0.3 });
    s.noise(t + 0.05, { dur: 0.3, freq: 800, to: 6000, q: 0.6, gain: 0.12 });
  },
  finalTick: (s: Synth, t: number, level = 0) => {
    // level = seconds left (5..1): higher pitch as time runs out, but soft.
    s.tone(t, { freq: 880 + (5 - level) * 110, dur: 0.05, type: 'triangle', gain: 0.18 });
  },
  timeUp: (s: Synth, t: number) => {
    for (let i = 0; i < 4; i++) s.tone(t + i * 0.1, { freq: i % 2 ? 660 : 880, dur: 0.09, type: 'square', gain: 0.12, lowpass: 2500 });
  },
  fanfare: (s: Synth, t: number) => {
    [67, 72, 76].forEach((m, i) => s.tone(t + i * 0.09, { freq: midiToFreq(m), dur: 0.12, type: 'triangle', gain: 0.22 }));
    s.tone(t + 0.27, { freq: midiToFreq(79), dur: 0.45, type: 'triangle', gain: 0.24 });
    s.tone(t + 0.27, { freq: midiToFreq(84), dur: 0.45, type: 'sine', gain: 0.12 });
  },
  rankDown: (s: Synth, t: number) => {
    [76, 72, 69].forEach((m, i) => s.tone(t + i * 0.11, { freq: midiToFreq(m), dur: 0.14, type: 'triangle', gain: 0.16 }));
  },
  toast: (s: Synth, t: number) => {
    s.tone(t, { freq: 1500, to: 2100, dur: 0.05, type: 'sine', gain: 0.14 });
  },
  jingle: (s: Synth, t: number) => {
    [72, 76, 79, 84].forEach((m, i) => s.tone(t + i * 0.12, { freq: midiToFreq(m), dur: 0.16, type: 'triangle', gain: 0.22 }));
    [72, 76, 79].forEach((m) => s.tone(t + 0.5, { freq: midiToFreq(m), dur: 0.9, type: 'sine', gain: 0.12 }));
  },
} satisfies Record<string, (s: Synth, t: number, level?: number) => void>;

export type SfxId = keyof typeof SFX_RECIPES;
export const SFX_IDS = Object.keys(SFX_RECIPES) as SfxId[];
