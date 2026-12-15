import { SFX_RECIPES, type SfxId } from './sfx';
import { stepEvents, stepSeconds, TRACKS, type StepEvent, type TrackId } from './music';
import { midiToFreq, Synth } from './synth';

export interface AudioSettings {
  muted: boolean;
  musicVolume: number;
  sfxVolume: number;
}

const LOOKAHEAD_S = 0.12;
const TICK_MS = 25;
const FADE_S = 0.6;

interface Playing {
  id: TrackId;
  gain: GainNode;
  synth: Synth;
  nextStep: number;
  nextTime: number;
  stopAt: number | null;
}

/**
 * Single audio engine for the app. Browsers block audio until a user gesture, so nothing plays
 * before `unlock()` is called from a pointer/key event. Game logic never depends on this module.
 */
class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private sfx: Synth | null = null;
  private tracks: Playing[] = [];
  private wanted: TrackId | null = null;
  private tense = false;
  private timer: number | null = null;
  private settings: AudioSettings = { muted: false, musicVolume: 0.3, sfxVolume: 0.75 };

  get unlocked() {
    return this.ctx !== null && this.ctx.state === 'running';
  }

  /** Call from a user gesture. Safe to call repeatedly. */
  unlock() {
    if (typeof window === 'undefined') return;
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    if (!this.ctx) {
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.musicBus = this.ctx.createGain();
      this.sfxBus = this.ctx.createGain();
      // Gentle limiter so stacked sounds never clip.
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.ratio.value = 6;
      this.musicBus.connect(this.master);
      this.sfxBus.connect(this.master);
      this.master.connect(comp).connect(this.ctx.destination);
      this.sfx = new Synth(this.ctx, this.sfxBus);
      this.applySettings();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    this.ensureTimer();
    if (this.wanted) this.startTrack(this.wanted);
  }

  configure(next: Partial<AudioSettings>) {
    this.settings = { ...this.settings, ...next };
    this.applySettings();
  }

  play(id: SfxId, level?: number) {
    if (!this.ctx || !this.sfx || this.settings.muted || this.ctx.state !== 'running') return;
    SFX_RECIPES[id](this.sfx, this.ctx.currentTime + 0.005, level);
  }

  /** Desired background loop; null stops music. Crossfades between tracks. */
  setMusic(id: TrackId | null) {
    if (this.wanted === id) return;
    this.wanted = id;
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    for (const p of this.tracks) {
      if (p.stopAt === null && p.id !== id) {
        p.gain.gain.cancelScheduledValues(now);
        p.gain.gain.setValueAtTime(p.gain.gain.value, now);
        p.gain.gain.linearRampToValueAtTime(0.0001, now + FADE_S);
        p.stopAt = now + FADE_S;
      }
    }
    if (id) this.startTrack(id);
  }

  /** Final-seconds layer (faster hats + ticks) on top of the current loop. */
  setTense(on: boolean) {
    this.tense = on;
  }

  private startTrack(id: TrackId) {
    if (!this.ctx || !this.musicBus) return;
    if (this.tracks.some((p) => p.id === id && p.stopAt === null)) return;
    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(1, now + FADE_S);
    gain.connect(this.musicBus);
    this.tracks.push({ id, gain, synth: new Synth(this.ctx, gain), nextStep: 0, nextTime: now + 0.05, stopAt: null });
  }

  private applySettings() {
    if (!this.ctx || !this.master || !this.musicBus || !this.sfxBus) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.settings.muted ? 0 : 1, t, 0.03);
    this.musicBus.gain.setTargetAtTime(this.settings.musicVolume * 0.6, t, 0.05);
    this.sfxBus.gain.setTargetAtTime(this.settings.sfxVolume, t, 0.05);
  }

  private ensureTimer() {
    if (this.timer !== null) return;
    this.timer = window.setInterval(() => this.schedule(), TICK_MS);
  }

  private schedule() {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    this.tracks = this.tracks.filter((p) => {
      if (p.stopAt !== null && now > p.stopAt + 0.1) {
        p.gain.disconnect();
        return false;
      }
      return true;
    });
    if (this.settings.muted) {
      // Keep the clock moving so music resumes in time, but don't spend CPU on voices.
      for (const p of this.tracks) {
        const step = stepSeconds(TRACKS[p.id]);
        while (p.nextTime < now + LOOKAHEAD_S) {
          p.nextTime += step;
          p.nextStep++;
        }
      }
      return;
    }
    for (const p of this.tracks) {
      const track = TRACKS[p.id];
      const step = stepSeconds(track);
      if (p.nextTime < now - 0.5) p.nextTime = now + 0.02; // tab was throttled; skip ahead
      while (p.nextTime < now + LOOKAHEAD_S) {
        if (p.stopAt === null || p.nextTime < p.stopAt) {
          for (const ev of stepEvents(track, p.nextStep, this.tense && p.stopAt === null)) this.voice(p.synth, p.nextTime, ev, step);
        }
        p.nextTime += step;
        p.nextStep++;
      }
    }
  }

  private voice(s: Synth, t: number, ev: StepEvent, step: number) {
    switch (ev.voice) {
      case 'kick':
        s.tone(t, { freq: 120, to: 45, dur: 0.18, type: 'sine', gain: 0.55 });
        break;
      case 'clap':
        s.noise(t, { dur: 0.09, freq: 1500, q: 0.9, gain: 0.22 });
        break;
      case 'hat':
        s.noise(t, { dur: 0.03, filter: 'highpass', freq: 7000, gain: 0.07 });
        break;
      case 'tick':
        s.tone(t, { freq: 1760, dur: 0.03, type: 'triangle', gain: 0.07 });
        break;
      case 'bass':
        for (const m of ev.midi ?? []) s.tone(t, { freq: midiToFreq(m), dur: step * (ev.steps ?? 2) * 0.9, type: 'sawtooth', gain: 0.18, lowpass: 600 });
        break;
      case 'pluck':
        // Marimba-ish: sine + quiet octave partial, fast decay.
        for (const m of ev.midi ?? []) {
          s.tone(t, { freq: midiToFreq(m), dur: 0.25, type: 'sine', gain: 0.16 });
          s.tone(t, { freq: midiToFreq(m + 12), dur: 0.08, type: 'sine', gain: 0.05 });
        }
        break;
      case 'pad':
        for (const m of ev.midi ?? []) s.tone(t, { freq: midiToFreq(m), dur: step * (ev.steps ?? 16), type: 'triangle', gain: 0.05, attack: 0.4, lowpass: 1400 });
        break;
    }
  }
}

export const audio = new AudioEngine();
