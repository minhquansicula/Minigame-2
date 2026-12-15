import { useGame } from '../stores/game';
import type { AudioEvent } from '../types';
import { audio } from './engine';
import { SFX_RECIPES, type SfxId } from './sfx';

export { audio };

/** Plays the sound configured for a game event (no-op if disabled, muted or not unlocked yet). */
export function sound(event: AudioEvent, level?: number) {
  const cfg = useGame.getState().config.audio;
  if (!cfg.enabled) return;
  const id = cfg.events[event];
  if (id && id in SFX_RECIPES) audio.play(id as SfxId, level);
}
