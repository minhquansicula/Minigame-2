import type { GameConfig, ScoreEvent } from '../types';
import { createRng, pick } from '../engine/random';
import { DAY_MS, startOfDay } from '../engine/stats';

/**
 * Demo history so the leaderboard, charts and streaks have something to show before class.
 * Every generated event carries `demo: true` so it can be cleared separately from real results.
 */
export function generateDemoHistory(config: GameConfig, now: number, seed = 2024): ScoreEvent[] {
  const rng = createRng(seed);
  const events: ScoreEvent[] = [];
  const today = startOfDay(now);
  let n = 0;

  for (let dayOffset = 29; dayOffset >= 0; dayOffset--) {
    const dayStart = today - dayOffset * DAY_MS;
    for (const team of config.teams) {
      const teamMembers = config.members.filter((m) => m.teamId === team.id);
      if (teamMembers.length === 0 || rng() < 0.35) continue;
      const turnId = `demo-${team.id}-${dayOffset}`;
      const plays = 2 + Math.floor(rng() * 5);
      // Keep today's history earlier than "now" so live updates always come after it.
      const span = dayOffset === 0 ? Math.max(60_000, now - dayStart - 120_000) : DAY_MS - 3_600_000;
      const turnStart = dayStart + 8 * 3_600_000 * (dayOffset === 0 ? 0 : 1) + Math.floor(rng() * span * 0.5);
      for (let k = 0; k < plays; k++) {
        const roll = rng();
        const action = roll < 0.62 ? 'correct' : roll < 0.82 ? 'incorrect' : 'skip';
        const points = action === 'correct' ? pick([10, 10, 10, 20], rng) : 0;
        const at = Math.min(now - 60_000, turnStart + k * (4_000 + Math.floor(rng() * 6_000)));
        events.push({
          id: `demo-${n++}`,
          teamId: team.id,
          memberId: pick(teamMembers, rng).id,
          action,
          points,
          at,
          turnId,
          demo: true,
        });
      }
    }
  }
  return events.sort((a, b) => a.at - b.at);
}

/** One polling tick of simulated activity from other teams (demo mode only). */
export function simulateLiveEvents(config: GameConfig, now: number, rng: () => number, excludeTeamId?: string): ScoreEvent[] {
  const others = config.teams.filter((t) => t.active && t.id !== excludeTeamId);
  if (others.length === 0 || rng() < 0.4) return [];
  const count = rng() < 0.7 ? 1 : 2;
  const out: ScoreEvent[] = [];
  for (let i = 0; i < count; i++) {
    const team = pick(others, rng);
    const teamMembers = config.members.filter((m) => m.teamId === team.id);
    if (teamMembers.length === 0) continue;
    out.push({
      id: `live-${now}-${i}`,
      teamId: team.id,
      memberId: pick(teamMembers, rng).id,
      action: 'correct',
      points: pick([10, 10, 20, 30], rng),
      at: now - i,
      turnId: `live-${team.id}-${startOfDay(now)}`,
      demo: true,
    });
  }
  return out;
}
