import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { CountUp } from '../../components/CountUp';
import { Icon } from '../../components/Icon';
import { Mascot } from '../../components/Mascot';
import { TeamAvatar } from '../../components/TeamAvatar';
import { routeHref } from '../../hooks/useHashRoute';
import type { TurnState } from '../../stores/game';
import type { GameConfig, Question, Team } from '../../types';

const EASE: [number, number, number, number] = [0.2, 0.8, 0.2, 1];

export function TurnIntro({
  team,
  config,
  available,
  onReady,
  onReuseBank,
}: {
  team: Team;
  config: GameConfig;
  available: number;
  onReady: () => void;
  onReuseBank: () => void;
}) {
  const seconds = Math.round(config.turn.durationMs / 1000);
  const rules = [
    { icon: 'clock' as const, text: `${seconds} giây cho cả lượt, không reset giữa các thẻ` },
    { icon: 'x' as const, text: `Vuốt trái: ${config.labels.skip}` },
    { icon: 'check' as const, text: `Vuốt phải: ${config.labels.accept}` },
    ...(config.priority.enabled
      ? [{ icon: 'star' as const, text: `Vuốt lên: ${config.labels.priority} ×${config.priority.multiplier} (tối đa ${config.priority.maxPerTurn} lần)` }]
      : []),
  ];
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: EASE }}
      className="mx-auto flex w-full max-w-md flex-col items-center gap-5 px-5 py-6 text-center"
    >
      <div className="relative">
        <div
          className="absolute inset-0 -z-10 scale-150 rounded-full blur-3xl"
          style={{ background: `color-mix(in oklab, ${team.color} 45%, transparent)` }}
        />
        <TeamAvatar team={team} size={96} />
      </div>
      <div>
        <p className="text-sm font-bold tracking-[0.3em] text-muted uppercase">Đến lượt</p>
        <h2 className="mt-1 text-5xl font-extrabold tracking-tight">{team.name}</h2>
        {config.session.representative ? (
          <p className="mt-2 text-base text-muted">
            Đại diện: <span className="font-semibold text-fg">{config.session.representative}</span>
          </p>
        ) : null}
      </div>
      <ul className="glass w-full space-y-2.5 rounded-panel p-4 text-left text-sm">
        {rules.map((r) => (
          <li key={r.text} className="flex items-center gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-surface-2">
              <Icon name={r.icon} size={18} />
            </span>
            {r.text}
          </li>
        ))}
      </ul>
      {available > 0 ? (
        <>
          <motion.button
            type="button"
            onClick={onReady}
            whileTap={{ scale: 0.95 }}
            whileHover={{ scale: 1.03 }}
            className="min-h-14 w-full rounded-2xl btn-cta text-lg font-extrabold tracking-wide text-[#1d1433]"
          >
            SẴN SÀNG
          </motion.button>
          <p className="text-xs text-muted">
            {available} thẻ sẵn sàng · <span className="hidden mouse:inline">Nhấn Enter để bắt đầu</span>
          </p>
        </>
      ) : (
        <div className="w-full rounded-2xl border border-undo/40 bg-undo/10 p-4 text-sm">
          <p className="font-semibold">Ngân hàng câu hỏi đã dùng hết.</p>
          <p className="mt-1 text-muted">
            Chế độ hiện tại không lặp lại câu hỏi giữa các lượt. Bạn có thể dùng lại toàn bộ câu hỏi để luyện tập.
          </p>
          <button
            type="button"
            onClick={onReuseBank}
            className="border-2 border-ink mt-3 min-h-11 rounded-xl bg-undo px-4 font-semibold text-[#1d1433]"
          >
            Dùng lại câu hỏi (luyện tập)
          </button>
        </div>
      )}
    </motion.div>
  );
}

export function Countdown({ steps, stepMs, onDone }: { steps: number; stepMs: number; onDone: () => void }) {
  const [n, setN] = useState(steps);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (n < 0) {
      onDone();
      return;
    }
    const t = window.setTimeout(() => setN((v) => v - 1), n === 0 ? stepMs * 0.8 : stepMs);
    return () => window.clearTimeout(t);
  }, [n, stepMs, onDone]);
  const label = n > 0 ? String(n) : 'QUẸT!';
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-bg/70 backdrop-blur-md" role="status" aria-live="assertive">
      <AnimatePresence mode="popLayout">
        {n >= 0 ? (
          <motion.span
            key={n}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.35, ease: EASE }}
            className={`num font-extrabold tracking-tight ${
              n > 0 ? 'text-[160px] text-fg' : 'bg-gradient-to-br from-gold to-[#FF8A3D] bg-clip-text text-8xl text-transparent'
            }`}
          >
            {label}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function PausedOverlay({ onResume }: { onResume: () => void }) {
  return (
    <div className="absolute inset-0 z-30 grid place-items-center rounded-card bg-bg/60 backdrop-blur-md">
      <div className="flex flex-col items-center gap-4 text-center">
        <Mascot mood="sleepy" size={96} />
        <div>
          <p className="text-2xl font-extrabold">Đang tạm dừng</p>
          <p className="mt-1 text-sm text-muted">Đồng hồ đã dừng. Tiến độ được lưu lại.</p>
        </div>
        <motion.button
          type="button"
          onClick={onResume}
          whileTap={{ scale: 0.95 }}
          className="border-2 border-ink flex min-h-12 items-center gap-2 rounded-2xl bg-accent px-6 font-bold text-[#1d1433] shadow-lift"
        >
          <Icon name="play" size={18} /> Tiếp tục
        </motion.button>
      </div>
    </div>
  );
}

export function TurnSummary({
  turn,
  rank,
  questions,
  onReplay,
}: {
  turn: TurnState;
  rank: number | null;
  questions: Question[];
  onReplay: () => void;
}) {
  const { stats } = turn;
  const answered = stats.correct + stats.incorrect;
  const accuracy = answered ? Math.round((stats.correct / answered) * 100) : 0;
  const answeredQs = turn.answeredIds.map((id) => questions.find((q) => q.id === id)).filter((q): q is Question => Boolean(q));
  const items = [
    { label: 'Đúng', value: stats.correct, tone: 'text-like' },
    { label: 'Sai', value: stats.incorrect, tone: 'text-nope' },
    { label: 'Bỏ qua', value: stats.skipped, tone: 'text-muted' },
    { label: 'Chính xác', value: accuracy, suffix: '%', tone: 'text-prio' },
  ];
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: EASE }}
      className="mx-auto flex w-full max-w-md flex-col items-center gap-5 px-5 py-6 text-center"
    >
      <Mascot mood={stats.correct > stats.incorrect ? 'excited' : 'confused'} size={104} />
      <div>
        <p className="text-sm font-bold tracking-[0.3em] text-muted uppercase">
          {turn.endReason === 'deck' ? 'Hết thẻ' : 'Hết giờ!'}
        </p>
        <p className="mt-1 text-6xl font-extrabold tracking-tight">
          <CountUp value={stats.points} from={0} duration={0.8} />
          <span className="ml-2 text-2xl text-muted">điểm</span>
        </p>
        {rank ? <p className="mt-2 text-sm text-muted">Nhóm bạn đang đứng hạng {rank}</p> : null}
      </div>
      <dl className="grid w-full grid-cols-4 gap-2">
        {items.map((it, i) => (
          <div key={it.label} className="glass rounded-2xl px-2 py-3">
            <dt className="text-[11px] font-semibold text-muted">{it.label}</dt>
            <dd className={`mt-0.5 text-2xl font-extrabold ${it.tone}`}>
              <CountUp value={it.value} from={0} delay={0.1 + i * 0.08} format={(n) => `${n}${it.suffix ?? ''}`} />
            </dd>
          </div>
        ))}
      </dl>
      {answeredQs.length ? (
        <details className="glass w-full rounded-2xl p-4 text-left text-sm">
          <summary className="cursor-pointer font-semibold">Xem lại câu hỏi ({answeredQs.length})</summary>
          <ul className="mt-3 space-y-3">
            {answeredQs.map((q) => (
              <li key={q.id}>
                <p className="font-semibold">{q.question}</p>
                <p className="mt-1 text-muted">
                  Đáp án: {q.options.filter((o) => q.correctOptionIds.includes(o.id)).map((o) => o.text).join(', ')}
                </p>
                {q.explanation ? <p className="mt-1 text-muted">{q.explanation}</p> : null}
              </li>
            ))}
          </ul>
        </details>
      ) : null}
      <div className="grid w-full grid-cols-2 gap-3">
        <motion.button
          type="button"
          onClick={onReplay}
          whileTap={{ scale: 0.95 }}
          className="border-2 border-ink flex min-h-13 items-center justify-center gap-2 rounded-2xl bg-accent font-bold text-[#1d1433] shadow-lift"
        >
          <Icon name="refresh" size={18} /> Chơi lại
        </motion.button>
        <a
          href={routeHref('leaderboard')}
          className="glass flex min-h-13 items-center justify-center gap-2 rounded-2xl font-bold transition-transform duration-150 active:scale-95"
        >
          <Icon name="trophy" size={18} /> Xem xếp hạng
        </a>
      </div>
    </motion.div>
  );
}
