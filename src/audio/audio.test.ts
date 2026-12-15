import { describe, expect, it } from 'vitest';
import { defaultConfig } from '../config/preset';
import { loopSeconds, stepEvents, TRACKS } from './music';
import { SFX_IDS } from './sfx';
import { midiToFreq } from './synth';

describe('audio config', () => {
  it('maps every game event to an existing sound (or null)', () => {
    for (const [event, id] of Object.entries(defaultConfig.audio.events)) {
      if (id === null) continue;
      expect(SFX_IDS, `event "${event}" -> "${id}"`).toContain(id);
    }
  });

  it('uses existing tracks for every screen context', () => {
    for (const id of Object.values(defaultConfig.audio.music)) {
      if (id) expect(TRACKS[id]).toBeDefined();
    }
  });

  it('keeps music quieter than effects, per the brief', () => {
    const a = defaultConfig.audio;
    expect(a.musicVolume).toBeGreaterThanOrEqual(0.25);
    expect(a.musicVolume).toBeLessThanOrEqual(0.35);
    expect(a.sfxVolume).toBeGreaterThanOrEqual(0.7);
    expect(a.sfxVolume).toBeLessThanOrEqual(0.8);
  });
});

describe('music patterns', () => {
  it('are 16 steps per bar with valid chord indices', () => {
    for (const t of Object.values(TRACKS)) {
      for (const p of [t.kick, t.clap, t.hat, t.bass, t.pluck]) if (p) expect(p).toHaveLength(16);
      for (const c of t.chords) expect(c.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('match the requested tempos and loop lengths', () => {
    expect(TRACKS.lobby.bpm).toBeGreaterThanOrEqual(90);
    expect(TRACKS.lobby.bpm).toBeLessThanOrEqual(110);
    expect(TRACKS.play.bpm).toBeGreaterThanOrEqual(120);
    expect(TRACKS.play.bpm).toBeLessThanOrEqual(128);
    expect(TRACKS.chill.bpm).toBeGreaterThanOrEqual(70);
    expect(TRACKS.chill.bpm).toBeLessThanOrEqual(85);
    for (const t of Object.values(TRACKS)) expect(loopSeconds(t)).toBeGreaterThan(5);
  });

  it('adds ticks and faster hats only in the tense layer', () => {
    const calm = stepEvents(TRACKS.play, 1, false).map((e) => e.voice);
    const tense = stepEvents(TRACKS.play, 0, true).map((e) => e.voice);
    expect(calm).not.toContain('tick');
    expect(tense).toContain('tick');
    expect(stepEvents(TRACKS.play, 1, true).map((e) => e.voice)).toContain('hat');
  });

  it('plays the bar chord in the bass', () => {
    const bass = stepEvents(TRACKS.play, 16, false).find((e) => e.voice === 'bass');
    expect(bass?.midi?.[0]).toBe(TRACKS.play.chords[1][0] - 24);
  });
});

describe('synth', () => {
  it('converts MIDI notes to frequencies', () => {
    expect(midiToFreq(69)).toBeCloseTo(440);
    expect(midiToFreq(81)).toBeCloseTo(880);
  });
});
