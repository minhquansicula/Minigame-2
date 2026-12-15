/**
 * Deadline-based turn clock. Time is derived from timestamps, never by decrementing a counter,
 * so it stays correct across tab throttling, frame drops and refreshes.
 */
export interface TurnClock {
  deadline: number | null;
  /** Set while paused; null while running. */
  remainingAtPause: number | null;
}

export const idleClock: TurnClock = { deadline: null, remainingAtPause: null };

export function startClock(now: number, durationMs: number): TurnClock {
  return { deadline: now + durationMs, remainingAtPause: null };
}

export function remainingMs(clock: TurnClock, now: number): number {
  if (clock.remainingAtPause !== null) return clock.remainingAtPause;
  if (clock.deadline === null) return 0;
  return Math.max(0, clock.deadline - now);
}

export function isRunning(clock: TurnClock): boolean {
  return clock.deadline !== null && clock.remainingAtPause === null;
}

export function isExpired(clock: TurnClock, now: number): boolean {
  return isRunning(clock) && now >= (clock.deadline as number);
}

export function pauseClock(clock: TurnClock, now: number): TurnClock {
  if (!isRunning(clock)) return clock;
  return { deadline: null, remainingAtPause: remainingMs(clock, now) };
}

export function resumeClock(clock: TurnClock, now: number): TurnClock {
  if (clock.remainingAtPause === null) return clock;
  return { deadline: now + clock.remainingAtPause, remainingAtPause: null };
}

export function addTime(clock: TurnClock, deltaMs: number, now: number): TurnClock {
  if (clock.remainingAtPause !== null) {
    return { ...clock, remainingAtPause: Math.max(0, clock.remainingAtPause + deltaMs) };
  }
  if (clock.deadline === null) return clock;
  return { ...clock, deadline: Math.max(now, clock.deadline + deltaMs) };
}
