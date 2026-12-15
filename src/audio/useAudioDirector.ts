import { useEffect } from 'react';
import { isActivePhase } from '../engine/machine';
import { remainingMs } from '../engine/timer';
import type { RouteName } from '../hooks/useHashRoute';
import { useGame } from '../stores/game';
import { useUi } from '../stores/ui';
import type { MusicContext } from '../types';
import { audio } from './engine';
import { sound } from './index';

function isEditable(t: EventTarget | null) {
  const el = t as HTMLElement | null;
  return Boolean(el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)));
}

/**
 * Drives all audio from UI/store changes. Scoring never depends on this: sounds only react to
 * state that the store has already committed.
 */
export function useAudioDirector(route: RouteName) {
  const muted = useUi((s) => s.muted);
  const cfg = useGame((s) => s.config.audio);
  const phase = useGame((s) => s.turn.phase);
  const hasTeam = useGame((s) => s.turn.teamId !== null);

  // Browsers only allow audio after a user gesture: unlock on the first one (e.g. picking a team).
  useEffect(() => {
    const unlock = () => audio.unlock();
    window.addEventListener('pointerdown', unlock, true);
    window.addEventListener('keydown', unlock, true);
    return () => {
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
    };
  }, []);

  useEffect(() => {
    audio.configure({ muted: muted || !cfg.enabled, musicVolume: cfg.musicVolume, sfxVolume: cfg.sfxVolume });
  }, [muted, cfg.enabled, cfg.musicVolume, cfg.sfxVolume]);

  // Generic button blip. Buttons with their own sound opt out with data-sfx="off".
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest('button, a[href], [role="radio"]');
      if (!el || el.closest('[data-sfx="off"]') || (el as HTMLButtonElement).disabled) return;
      sound('tap');
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  // M: quick mute toggle.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || isEditable(e.target)) return;
      if (e.key.toLowerCase() !== 'm') return;
      e.preventDefault();
      useUi.getState().toggleMuted();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Background music follows the screen and turn phase.
  useEffect(() => {
    let ctx: MusicContext;
    if (route !== 'play') ctx = 'board';
    else if (hasTeam && phase !== 'intro' && phase !== 'summary') ctx = 'play';
    else ctx = 'lobby';
    audio.setMusic(cfg.enabled ? cfg.music[ctx] : null);
  }, [route, phase, hasTeam, cfg.enabled, cfg.music]);

  // Store-driven action sounds (keyboard, buttons and gestures all end up here).
  useEffect(() => {
    let timers: number[] = [];
    const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    const unsub = useGame.subscribe((s, prev) => {
      const t = s.turn;
      const p = prev.turn;
      if (t.id !== p.id) return;
      // Newly recorded ledger entries.
      if (s.events.length > prev.events.length) {
        const last = s.events[s.events.length - 1];
        if (last.action === 'skip') sound('skip');
        if (last.action === 'undo-skip') sound('undo');
      }
      if (p.phase === 'preview' && t.phase === 'question') {
        sound(t.priority ? 'priority' : 'accept');
        later(140, () => sound('flip'));
      }
      if (p.phase === 'question' && t.phase === 'feedback' && t.feedback) {
        sound('select');
        const ok = t.feedback.correct;
        later(70, () => sound(ok ? 'correct' : 'incorrect'));
      }
      if (p.phase !== 'summary' && t.phase === 'summary') {
        if (t.endReason === 'time') {
          sound('timeUp');
          later(520, () => sound('turnEnd'));
        } else sound('turnEnd');
      }
    });
    return () => {
      unsub();
      timers.forEach((id) => window.clearTimeout(id));
      timers = [];
    };
  }, []);

  // Final seconds: tense music layer + one tick per second.
  useEffect(() => {
    if (!isActivePhase(phase)) {
      audio.setTense(false);
      return;
    }
    let lastSecond = -1;
    const t = window.setInterval(() => {
      const { turn, config } = useGame.getState();
      const left = remainingMs(turn.clock, Date.now());
      audio.setTense(left > 0 && left <= config.audio.tenseAtMs);
      const sec = Math.ceil(left / 1000);
      if (left > 0 && left <= config.audio.finalTickFromMs && sec !== lastSecond) {
        lastSecond = sec;
        sound('finalTick', sec);
      }
    }, 100);
    return () => {
      window.clearInterval(t);
      audio.setTense(false);
    };
  }, [phase]);
}
