import type { Id, ScoreEvent, Team } from '../types';

export interface Standing {
  teamId: Id;
  team: Team;
  total: number;
  rank: number;
  /** Rank at the comparison point; null when unknown. */
  prevRank: number | null;
  /** Timestamp of the last score change. Used by the tie-breaker. */
  reachedAt: number;
}

export interface StandingsWindow {
  /** Inclusive lower bound. Undefined means "all time" and includes the starting score. */
  from?: number;
  /** Exclusive upper bound. */
  until?: number;
  startingScore: number;
}

/**
 * Ranks teams by total score. Tie-breaker: the team that reached its score earlier ranks higher.
 * Teams with identical score and timestamp share a rank (never broken randomly).
 */
export function computeStandings(
  teams: readonly Team[],
  events: readonly ScoreEvent[],
  window: StandingsWindow,
): Standing[] {
  const totals = new Map<Id, { total: number; reachedAt: number }>();

  const base = window.from === undefined ? window.startingScore : 0;
  for (const t of teams) if (t.active) totals.set(t.id, { total: base, reachedAt: Number.POSITIVE_INFINITY });

  for (const e of events) {
    if (window.from !== undefined && e.at < window.from) continue;
    if (window.until !== undefined && e.at >= window.until) continue;
    const entry = totals.get(e.teamId);
    if (!entry) continue;
    entry.total += e.points;
    if (e.points !== 0 && (entry.reachedAt === Number.POSITIVE_INFINITY || e.at > entry.reachedAt)) {
      entry.reachedAt = e.at;
    }
  }

  const sorted = teams
    .filter((t) => totals.has(t.id))
    .map((team) => {
      const { total, reachedAt } = totals.get(team.id)!;
      return { team, total, reachedAt };
    })
    .sort((a, b) => b.total - a.total || a.reachedAt - b.reachedAt || a.team.order - b.team.order);

  const out: Standing[] = [];
  sorted.forEach((row, i) => {
    const prev = out[i - 1];
    const tied = prev && prev.total === row.total && prev.reachedAt === row.reachedAt;
    out.push({
      teamId: row.team.id,
      team: row.team,
      total: row.total,
      reachedAt: row.reachedAt,
      rank: tied ? prev.rank : i + 1,
      prevRank: null,
    });
  });
  return out;
}

/**
 * Events as they were before the most recent turn, used as the baseline for rank changes.
 * Returns null when there is no meaningful baseline (nobody had scored before that turn).
 */
export function eventsBeforeLastTurn(events: readonly ScoreEvent[]): ScoreEvent[] | null {
  let last: ScoreEvent | null = null;
  for (const e of events) if (!last || e.at >= last.at) last = e;
  if (!last) return null;
  const before = events.filter((e) => e.turnId !== last.turnId);
  return before.some((e) => e.points !== 0) ? before : null;
}

export function attachPrevRanks(current: Standing[], previous: readonly Standing[]): Standing[] {
  const prev = new Map(previous.map((s) => [s.teamId, s.rank]));
  return current.map((s) => ({ ...s, prevRank: prev.get(s.teamId) ?? null }));
}

export type RankTrend = 'up' | 'down' | 'same';

export function rankTrend(s: Standing): { trend: RankTrend; delta: number } {
  if (s.prevRank === null || s.prevRank === s.rank) return { trend: 'same', delta: 0 };
  const delta = s.prevRank - s.rank;
  return { trend: delta > 0 ? 'up' : 'down', delta: Math.abs(delta) };
}

/** Points needed to pass the team directly above. Null when already first. */
export function gapToNext(standings: readonly Standing[], teamId: Id) {
  const i = standings.findIndex((s) => s.teamId === teamId);
  if (i < 0) return null;
  const me = standings[i];
  const above = standings.slice(0, i).reverse().find((s) => s.rank < me.rank);
  const below = standings.slice(i + 1).find((s) => s.rank > me.rank);
  if (!above) {
    return { me, above: null, below: below ?? null, needed: 0, progress: 1 };
  }
  // Equal score loses the tie-breaker, so one more point is needed.
  const needed = above.total - me.total + 1;
  const floor = below ? below.total : Math.min(0, me.total);
  const span = Math.max(1, above.total + 1 - floor);
  const progress = Math.min(1, Math.max(0, (me.total - floor) / span));
  return { me, above, below: below ?? null, needed, progress };
}
