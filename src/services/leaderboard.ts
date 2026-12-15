import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { attachPrevRanks, computeStandings, eventsBeforeLastTurn, type Standing } from '../engine/ranking';
import { periodStart, type Period } from '../engine/stats';
import { useGame } from '../stores/game';
import type { GameConfig, ScoreEvent } from '../types';

export function standingsFor(config: GameConfig, events: readonly ScoreEvent[], period: Period, now: number): Standing[] {
  const from = periodStart(period, now);
  const base = { from, startingScore: config.startingScore };
  const current = computeStandings(config.teams, events, base);
  // Rank change = movement caused by the most recent turn. No baseline yet → no arrows.
  const before = eventsBeforeLastTurn(events);
  if (!before) return current;
  return attachPrevRanks(current, computeStandings(config.teams, before, base));
}

/** Synchronous standings for small widgets that read local state directly. */
export function useStandings(period: Period): Standing[] {
  const events = useGame((s) => s.events);
  const config = useGame((s) => s.config);
  return useMemo(() => standingsFor(config, events, period, Date.now()), [config, events, period]);
}

export type FeedStatus = 'loading' | 'ready' | 'error';

export interface LeaderboardFeed {
  status: FeedStatus;
  standings: Standing[] | null;
  error: string | null;
  updatedAt: number | null;
  /** Team ids whose rank changed in the latest update (for the 600 ms highlight). */
  changed: ReadonlySet<string>;
  retry: () => void;
}

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Leaderboard feed with polling. The data source is local today (offline classroom build);
 * swapping `fetchStandings` for a network call keeps the same loading/error/retry contract.
 */
export function useLeaderboard(period: Period): LeaderboardFeed {
  const pollMs = useGame((s) => s.config.leaderboard.pollMs);
  const events = useGame((s) => s.events);
  const [state, setState] = useState<Omit<LeaderboardFeed, 'retry'>>({
    status: 'loading',
    standings: null,
    error: null,
    updatedAt: null,
    changed: new Set(),
  });
  const prevRanks = useRef(new Map<string, number>());
  const request = useRef(0);

  const load = useCallback(
    async (opts: { silent?: boolean; latency?: number } = {}) => {
      const id = ++request.current;
      if (!opts.silent) setState((s) => ({ ...s, status: s.standings ? s.status : 'loading', error: null }));
      try {
        await delay(opts.latency ?? 0);
        // Data lives in this browser, so there is no network dependency (works fully offline).
        const { config, events: ev } = useGame.getState();
        const standings = standingsFor(config, ev, period, Date.now());
        if (id !== request.current) return;
        const changed = new Set<string>();
        for (const s of standings) {
          const before = prevRanks.current.get(s.teamId);
          if (before !== undefined && before !== s.rank) changed.add(s.teamId);
        }
        prevRanks.current = new Map(standings.map((s) => [s.teamId, s.rank]));
        setState({ status: 'ready', standings, error: null, updatedAt: Date.now(), changed });
      } catch {
        if (id !== request.current) return;
        setState((s) => ({
          ...s,
          status: 'error',
          error: 'Không tính được bảng xếp hạng từ dữ liệu đã lưu. Bấm Thử lại; điểm đã lưu không bị mất.',
        }));
      }
    },
    [period],
  );

  // First load (or period switch) shows the skeleton briefly; rank deltas reset per period.
  useEffect(() => {
    prevRanks.current = new Map();
    setState((s) => ({ ...s, status: 'loading', standings: null, changed: new Set() }));
    void load({ latency: 450 });
  }, [load]);

  // Local score changes refresh immediately.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    void load({ silent: true });
  }, [events, load]);

  // Demo mode only: simulate other teams playing. Real scores refresh through the events effect above.
  const simulate = useGame((s) => s.config.leaderboard.simulateOtherTeams);
  useEffect(() => {
    if (!simulate) return;
    const t = window.setInterval(() => {
      if (document.visibilityState === 'visible') useGame.getState().simulateLive();
    }, pollMs);
    return () => window.clearInterval(t);
  }, [pollMs, simulate]);

  const retry = useCallback(() => void load({ latency: 300 }), [load]);
  return { ...state, retry };
}
