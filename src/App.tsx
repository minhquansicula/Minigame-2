import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { AppShell } from './components/AppShell';
import { Toasts } from './components/Feedback';
import { isActivePhase } from './engine/machine';
import type { Period } from './engine/stats';
import { LeaderboardScreen } from './features/leaderboard/LeaderboardScreen';
import { PlayScreen } from './features/play/PlayScreen';
import { MyTeamScreen } from './features/team/MyTeamScreen';
import { useHashRoute } from './hooks/useHashRoute';
import { useStandings } from './services/leaderboard';
import { useGame } from './stores/game';
import { useUi } from './stores/ui';

const PERIODS: readonly Period[] = ['today', 'week', 'all'];

/** Expires the shared turn clock even when the player is on another tab of the app. */
function useTurnTicker() {
  const phase = useGame((s) => s.turn.phase);
  useEffect(() => {
    if (!isActivePhase(phase)) return;
    const t = window.setInterval(() => useGame.getState().tick(), 100);
    const onVisible = () => useGame.getState().tick();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(t);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [phase]);
}

/** Toast (and light confetti) when the signed-in team's rank changes. */
function useRankWatcher() {
  const standings = useStandings('all');
  const myTeamId = useGame((s) => s.config.session.myTeamId);
  // Only compare ranks once history is loaded, otherwise the first load looks like a rank change.
  const ready = useGame((s) => s.demoSeeded);
  const push = useUi((s) => s.pushToast);
  const last = useRef<number | null>(null);
  const rank = standings.find((s) => s.teamId === myTeamId)?.rank ?? null;
  useEffect(() => {
    if (rank === null || !ready) return;
    const prev = last.current;
    last.current = rank;
    if (prev === null || prev === rank) return;
    if (rank < prev) push({ tone: 'up', message: `Nhóm bạn lên hạng ${rank}`, confetti: true });
    else push({ tone: 'down', message: `Nhóm bạn xuống hạng ${rank}` });
  }, [rank, ready, push]);
}

export function App() {
  const route = useHashRoute();
  const reduce = useReducedMotion();
  useTurnTicker();
  useRankWatcher();

  useEffect(() => {
    useGame.getState().ensureDemoData();
  }, []);

  const periodParam = route.params.get('period') as Period | null;
  const period: Period = periodParam && PERIODS.includes(periodParam) ? periodParam : 'all';

  return (
    <AppShell route={route.name}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={route.name}
          initial={{ opacity: 0, y: reduce ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduce ? 0 : -8 }}
          transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
        >
          {route.name === 'play' ? (
            <PlayScreen />
          ) : route.name === 'leaderboard' ? (
            <LeaderboardScreen period={period} />
          ) : (
            <MyTeamScreen />
          )}
        </motion.div>
      </AnimatePresence>
      <Toasts />
    </AppShell>
  );
}
