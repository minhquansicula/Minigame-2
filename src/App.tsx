import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { sound } from './audio';
import { useAudioDirector } from './audio/useAudioDirector';
import { AppShell } from './components/AppShell';
import { AdminScreen } from './features/admin/AdminScreen';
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

/** Toast (and light confetti) when the team the host last picked changes rank. */
function useRankWatcher() {
  const standings = useStandings('all');
  const teamId = useGame((s) => s.focusTeamId);
  const push = useUi((s) => s.pushToast);
  const last = useRef<{ teamId: string; rank: number } | null>(null);
  const mine = standings.find((s) => s.teamId === teamId);
  const rank = mine?.rank ?? null;
  const name = mine?.team.name ?? '';
  useEffect(() => {
    if (rank === null) return;
    const prev = last.current;
    last.current = { teamId, rank };
    // Switching the watched team is not a rank change.
    if (!prev || prev.teamId !== teamId || prev.rank === rank) return;
    if (rank < prev.rank) {
      push({ tone: 'up', message: `${name} lên hạng ${rank}`, confetti: true });
      sound('rankUp');
    } else {
      push({ tone: 'down', message: `${name} xuống hạng ${rank}` });
      sound('rankDown');
    }
  }, [rank, teamId, name, push]);
}

export function App() {
  const route = useHashRoute();
  const reduce = useReducedMotion();
  useTurnTicker();
  useRankWatcher();
  useAudioDirector(route.name);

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
          ) : route.name === 'admin' ? (
            <AdminScreen />
          ) : (
            <MyTeamScreen />
          )}
        </motion.div>
      </AnimatePresence>
      <Toasts />
    </AppShell>
  );
}
