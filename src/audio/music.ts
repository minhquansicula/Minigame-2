/**
 * Procedural background loops, described as data. A 16-step pattern per bar; chords cycle every bar.
 * Pattern strings: 'x' = hit, '.' = rest. Note patterns use digits = chord tone index (0..3), '.' = rest.
 */

export type TrackId = 'lobby' | 'play' | 'chill';
export type Voice = 'kick' | 'clap' | 'hat' | 'bass' | 'pluck' | 'pad' | 'tick';

export interface Track {
  id: TrackId;
  bpm: number;
  /** One chord (MIDI notes) per bar; the loop length is chords.length bars. */
  chords: number[][];
  kick?: string;
  clap?: string;
  hat?: string;
  bass?: string;
  pluck?: string;
  /** Pad chord on step 0 of every bar. */
  pad?: boolean;
}

// I–V–vi–IV in C, voiced around middle C.
const POP = [
  [60, 64, 67, 72],
  [55, 59, 62, 67],
  [57, 60, 64, 69],
  [53, 57, 60, 65],
];
// ii–V–I–vi lo-fi feel.
const LOFI = [
  [62, 65, 69, 72],
  [55, 59, 62, 65],
  [60, 64, 67, 71],
  [57, 60, 64, 67],
];

export const TRACKS: Record<TrackId, Track> = {
  // Team picker / waiting: marimba arpeggio + light clap, ~100 BPM, 4 bars ≈ 9.6 s loop.
  lobby: {
    id: 'lobby',
    bpm: 100,
    chords: POP,
    kick: 'x.......x.......',
    clap: '....x.......x...',
    pluck: '0.1.2.3.2.1.0.2.',
    bass: '0.......0...0...',
  },
  // In-turn: driving but light, 124 BPM.
  play: {
    id: 'play',
    bpm: 124,
    chords: POP,
    kick: 'x...x...x...x...',
    clap: '....x.......x...',
    hat: '..x...x...x...x.',
    bass: '0.0.0.0.0.0.0.1.',
    pluck: '3.....2.....1...',
  },
  // Leaderboard / team screen: chill lo-fi synth, 78 BPM.
  chill: {
    id: 'chill',
    bpm: 78,
    chords: LOFI,
    kick: 'x.........x.....',
    clap: '....x.......x...',
    hat: 'x.x.x.x.x.x.x.x.',
    bass: '0.......2.......',
    pad: true,
  },
};

/** Extra layer for the final seconds: 16th hats and a tick on every beat. */
const TENSE_HAT = 'xxxxxxxxxxxxxxxx';
const TENSE_TICK = 'x...x...x...x...';

export interface StepEvent {
  voice: Voice;
  midi?: number[];
  /** Length in steps (for sustained voices). */
  steps?: number;
}

const hit = (pattern: string | undefined, i: number) => pattern?.[i] === 'x';
const note = (pattern: string | undefined, i: number) => {
  const c = pattern?.[i];
  return c && c >= '0' && c <= '9' ? Number(c) : null;
};

/** Pure: which voices play at a given global step. Used by the scheduler and the tests. */
export function stepEvents(track: Track, step: number, tense = false): StepEvent[] {
  const i = step % 16;
  const chord = track.chords[Math.floor(step / 16) % track.chords.length];
  const out: StepEvent[] = [];
  if (hit(track.kick, i)) out.push({ voice: 'kick' });
  if (hit(track.clap, i)) out.push({ voice: 'clap' });
  if (hit(track.hat, i) || (tense && hit(TENSE_HAT, i))) out.push({ voice: 'hat' });
  if (tense && hit(TENSE_TICK, i)) out.push({ voice: 'tick' });
  const b = note(track.bass, i);
  if (b !== null) out.push({ voice: 'bass', midi: [chord[b % chord.length] - 24], steps: 2 });
  const p = note(track.pluck, i);
  if (p !== null) out.push({ voice: 'pluck', midi: [chord[p % chord.length] + 12] });
  if (track.pad && i === 0) out.push({ voice: 'pad', midi: chord, steps: 16 });
  return out;
}

export function stepSeconds(track: Track): number {
  return 60 / track.bpm / 4;
}

export function loopSeconds(track: Track): number {
  return stepSeconds(track) * 16 * track.chords.length;
}
