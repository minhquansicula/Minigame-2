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
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
          throw new Error('offline');
        }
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
      } catch (err) {
        if (id !== request.current) return;
        const offline = err instanceof Error && err.message === 'offline';
        setState((s) => ({
          ...s,
          status: 'error',
          error: offline
            ? 'Mất kết nối mạng nên chưa cập nhật được. Dữ liệu bên dưới là lần cập nhật gần nhất.'
            : 'Không tải được bảng xếp hạng. Kiểm tra kết nối rồi thử lại.',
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

  // Near-real-time polling; demo mode also simulates other teams playing.
  useEffect(() => {
    const t = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      if (navigator.onLine === false) return void load({ silent: true });
      // Adding events triggers the silent refresh above.
      useGame.getState().simulateLive();
    }, pollMs);
    const online = () => void load({ silent: true });
    window.addEventListener('online', online);
    return () => {
      window.clearInterval(t);
      window.removeEventListener('online', online);
    };
  }, [pollMs, load]);

  const retry = useCallback(() => void load({ latency: 300 }), [load]);
  return { ...state, retry };
}
