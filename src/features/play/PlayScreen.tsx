import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ThemeToggle } from '../../components/AppShell';
import { CountUp } from '../../components/CountUp';
import { Icon } from '../../components/Icon';
import { TeamAvatar } from '../../components/TeamAvatar';
import { catSrc } from '../../data/cats';
import { countAvailable } from '../../engine/deck';
import { isActivePhase } from '../../engine/machine';
import { routeHref } from '../../hooks/useHashRoute';
import { useStandings } from '../../services/leaderboard';
import { currentQuestion, useGame } from '../../stores/game';
import type { Question } from '../../types';
import { ActionBar } from './ActionBar';
import { QuestionView } from './QuestionView';
import { SwipeDeck, type DeckHandle, type SwipeDir } from './SwipeDeck';
import { TimerBar, TimerRing, TimerText } from './Timer';
import { Countdown, PausedOverlay, TurnIntro, TurnSummary } from './TurnScreens';

interface Burst {
  id: number;
  points: number;
}

function isEditable(t: EventTarget | null) {
  const el = t as HTMLElement | null;
  return Boolean(el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)));
}

export function PlayScreen() {
  const config = useGame((s) => s.config);
  const questions = useGame((s) => s.questions);
  const turn = useGame((s) => s.turn);
  const usedQuestionIds = useGame((s) => s.usedQuestionIds);
  const events = useGame((s) => s.events);
  const actions = useGame.getState();
  const standings = useStandings('all');

  const myTeam = config.teams.find((t) => t.id === config.session.myTeamId) ?? config.teams[0];
  const myStanding = standings.find((s) => s.teamId === myTeam.id);
  const teamTotal = useMemo(
    () => events.reduce((sum, e) => (e.teamId === myTeam.id ? sum + e.points : sum), config.startingScore),
    [events, myTeam.id, config.startingScore],
  );

  const deck = useRef<DeckHandle>(null);
  const [dragDir, setDragDir] = useState<SwipeDir | null>(null);
  const [enterFrom, setEnterFrom] = useState<'left' | null>(null);
  const [burst, setBurst] = useState<Burst | null>(null);

  const q = currentQuestion({ questions, turn });
  const stack = useMemo(() => {
    const out: Question[] = [];
    for (let i = turn.cursor; i < turn.deckIds.length && out.length < config.deck.stackSize; i++) {
      const found = questions.find((x) => x.id === turn.deckIds[i]);
      if (found) out.push(found);
    }
    return out;
  }, [turn.cursor, turn.deckIds, questions, config.deck.stackSize]);

  // Preload the next cards' photos so they appear instantly when they reach the top.
  useEffect(() => {
    for (const card of stack.slice(1)) {
      const src = catSrc(config.categories.find((c) => c.id === card.categoryId)?.image);
      if (src) new Image().src = src;
    }
  }, [stack, config.categories]);

  const phase = turn.phase;
  const canSwipe = phase === 'preview';
  const priorityLeft = config.priority.enabled ? config.priority.maxPerTurn - turn.priorityUsed : null;
  const undoLeft = config.undo.enabled ? config.undo.maxPerTurn - turn.undoUsed : null;
  const canUndo = Boolean(undoLeft && undoLeft > 0 && turn.lastSkipCursor !== null && turn.lastSkipCursor === turn.cursor - 1);
  const canPriority = Boolean(priorityLeft && priorityLeft > 0);

  const onCommit = useCallback((dir: SwipeDir) => {
    setEnterFrom(null);
    const g = useGame.getState();
    if (dir === 'left') g.skip();
    else g.accept(dir === 'up');
  }, []);

  const onUndo = useCallback(() => {
    if (useGame.getState().undoSkip()) setEnterFrom('left');
  }, []);

  const onAnswer = useCallback((optionId: string) => {
    const fb = useGame.getState().answer([optionId]);
    if (fb && fb.total !== 0) setBurst({ id: Date.now(), points: fb.total });
  }, []);

  // Auto-advance after the short feedback; the timer keeps running (included in turn time).
  useEffect(() => {
    if (phase !== 'feedback') return;
    const t = window.setTimeout(() => useGame.getState().advance(), config.turn.feedbackMs);
    return () => window.clearTimeout(t);
  }, [phase, config.turn.feedbackMs, turn.cursor]);

  useEffect(() => {
    if (!burst) return;
    const t = window.setTimeout(() => setBurst(null), 700);
    return () => window.clearTimeout(t);
  }, [burst]);

  // Keyboard: ← skip, → answer, ↑ priority, Z/Backspace undo, A–D/1–4 answers, Space pause.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || isEditable(e.target)) return;
      const g = useGame.getState();
      const p = g.turn.phase;
      const k = e.key.toLowerCase();
      if (p === 'preview') {
        if (k === 'arrowleft') deck.current?.fling('left');
        else if (k === 'arrowright') deck.current?.fling('right');
        else if (k === 'arrowup') deck.current?.fling('up');
        else if (k === 'z' || k === 'backspace') onUndo();
        else if (k !== ' ') return;
      } else if (p === 'question') {
        const cq = currentQuestion(g);
        if (!cq) return;
        const order = g.turn.optionOrder;
        const idx = /^[1-9]$/.test(k) ? Number(k) - 1 : /^[a-h]$/.test(k) ? k.charCodeAt(0) - 97 : -1;
        if (idx >= 0 && idx < order.length) onAnswer(order[idx]);
        else if (k !== ' ') return;
      } else if (p === 'intro' && (k === 'enter' || k === ' ')) {
        if (document.activeElement?.tagName === 'BUTTON' || document.activeElement?.tagName === 'A') return;
        g.startCountdown();
      } else if (!((p === 'paused' || p === 'feedback') && k === ' ')) {
        return;
      }
      if (k === ' ') {
        if (document.activeElement?.tagName === 'BUTTON') return;
        if (isActivePhase(p)) g.pause();
        else if (p === 'paused') g.resume();
      }
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onUndo, onAnswer]);

  const inTurn = phase !== 'intro' && phase !== 'summary';
  const available = countAvailable(questions, usedQuestionIds);
  const showQuestion = (phase === 'question' || phase === 'feedback' || (phase === 'paused' && turn.resumePhase !== 'preview')) && q;

  return (
    <div className="mx-auto flex h-[calc(100dvh-92px-env(safe-area-inset-bottom))] w-full max-w-[1280px] flex-col lg:h-[calc(100dvh-84px)] lg:grid lg:grid-cols-[260px_minmax(0,1fr)_280px] lg:gap-6 lg:px-6 lg:py-6 short:h-[calc(100dvh-8px)]">
      {/* Laptop status column */}
      <aside className="hidden lg:flex lg:flex-col lg:gap-4" aria-label="Trạng thái lượt chơi">
        <div className="glass flex flex-col items-center gap-3 rounded-panel p-5">
          {inTurn ? <TimerRing /> : <TimerPlaceholder seconds={config.turn.durationMs / 1000} />}
          <div className="flex items-center gap-2">
            <TeamAvatar team={myTeam} size={32} />
            <span className="font-bold">{myTeam.name}</span>
          </div>
        </div>
        <div className="glass rounded-panel p-5">
          <p className="text-xs font-semibold text-muted uppercase">Điểm lượt này</p>
          <p className="mt-1 text-4xl font-extrabold">
            <CountUp value={turn.stats.points} />
          </p>
          <dl className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
            <Stat label="Đúng" value={turn.stats.correct} tone="text-like" />
            <Stat label="Sai" value={turn.stats.incorrect} tone="text-nope" />
            <Stat label="Bỏ qua" value={turn.stats.skipped} tone="text-muted" />
          </dl>
        </div>
        <ShortcutHints />
      </aside>

      {/* Main column */}
      <section className="relative flex min-h-0 min-w-0 flex-1 flex-col" aria-label="Khu vực chơi">
        <header className="flex items-center gap-3 px-4 pt-[max(12px,env(safe-area-inset-top))] pb-2 lg:px-0 lg:pt-0">
          <div className="flex min-w-0 items-center gap-2">
            <TeamAvatar team={myTeam} size={36} />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-bold">{myTeam.name}</p>
              <p className="text-xs text-muted">
                Hạng <span className="num font-semibold text-fg">{myStanding?.rank ?? '–'}</span>
              </p>
            </div>
          </div>
          <div className="relative ml-auto flex items-center gap-2">
            <div className="glass flex min-h-11 items-center gap-1.5 rounded-full px-3.5">
              <Icon name="bolt" size={16} className="text-gold" />
              <CountUp value={teamTotal} className="text-base font-extrabold" />
              <span className="sr-only">tổng điểm nhóm</span>
            </div>
            <AnimatePresence>
              {burst ? (
                <motion.span
                  key={burst.id}
                  aria-hidden="true"
                  initial={{ opacity: 0, y: 10, scale: 0.8 }}
                  animate={{ opacity: [0, 1, 1, 0], y: -26, scale: 1 }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                  className={`num pointer-events-none absolute -bottom-2 left-4 text-lg font-extrabold ${burst.points > 0 ? 'text-like' : 'text-nope'}`}
                >
                  {burst.points > 0 ? `+${burst.points}` : burst.points}
                </motion.span>
              ) : null}
            </AnimatePresence>
            {inTurn ? (
              <>
                <div className="glass flex min-h-11 min-w-14 items-center justify-center rounded-full px-3 lg:hidden">
                  <TimerText className="text-lg" />
                  <span className="ml-0.5 text-xs text-muted">s</span>
                </div>
                <button
                  type="button"
                  onClick={() => (phase === 'paused' ? actions.resume() : actions.pause())}
                  disabled={phase === 'countdown'}
                  aria-label={phase === 'paused' ? 'Tiếp tục' : 'Tạm dừng'}
                  aria-keyshortcuts="Space"
                  className="glass grid size-11 place-items-center rounded-full text-muted transition-colors duration-150 hover:text-fg"
                >
                  <Icon name={phase === 'paused' ? 'play' : 'pause'} size={18} />
                </button>
              </>
            ) : (
              <ThemeToggle className="lg:hidden" />
            )}
          </div>
        </header>

        {inTurn ? (
          <div className="px-4 pb-1 lg:px-0">
            <TimerBar />
          </div>
        ) : null}

        <div className="relative flex min-h-0 flex-1 flex-col">
          {phase === 'intro' ? (
            <div className="flex min-h-0 flex-1 items-center overflow-y-auto">
              <TurnIntro
                team={myTeam}
                config={config}
                available={available}
                onReady={() => actions.startCountdown()}
                onReuseBank={() => actions.reuseQuestionBank()}
              />
            </div>
          ) : phase === 'summary' ? (
            <div className="flex min-h-0 flex-1 items-start overflow-y-auto">
              <TurnSummary turn={turn} rank={myStanding?.rank ?? null} questions={questions} onReplay={() => actions.newTurn()} />
            </div>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col gap-3 pb-3 short:grid short:grid-cols-[auto_minmax(0,1fr)_auto] short:items-center short:gap-4 short:px-3">
              <div className="relative min-h-0 flex-1 px-3 pt-2 short:col-start-2 short:row-start-1 short:h-full short:pt-0">
                {showQuestion ? (
                  <div className="grid h-full place-items-center">
                    <QuestionView
                      key={q.id}
                      question={q}
                      optionOrder={turn.optionOrder}
                      config={config}
                      priority={turn.priority}
                      feedback={turn.feedback}
                      locked={phase !== 'question'}
                      onAnswer={onAnswer}
                    />
                  </div>
                ) : (
                  <SwipeDeck
                    ref={deck}
                    cards={stack}
                    config={config}
                    interactive={canSwipe}
                    allowUp={canPriority}
                    enterFrom={enterFrom}
                    onCommit={onCommit}
                    onDragDir={setDragDir}
                  />
                )}
                <FeedbackBanner />
                {phase === 'paused' ? <PausedOverlay onResume={() => actions.resume()} /> : null}
              </div>
              {!showQuestion ? (
                <ActionBar
                  disabled={!canSwipe}
                  activeDir={dragDir}
                  labels={config.labels}
                  undoLeft={undoLeft}
                  priorityLeft={priorityLeft}
                  canUndo={canUndo}
                  canPriority={canPriority}
                  onSkip={() => deck.current?.fling('left')}
                  onAccept={() => deck.current?.fling('right')}
                  onPriority={() => deck.current?.fling('up')}
                  onUndo={onUndo}
                />
              ) : null}
            </div>
          )}
        </div>
        {phase === 'countdown' ? (
          <Countdown steps={config.turn.introCountdownSteps} stepMs={config.turn.introStepMs} onDone={beginTurn} />
        ) : null}
      </section>

      {/* Laptop live leaderboard */}
      <aside className="hidden lg:flex lg:min-h-0 lg:flex-col" aria-label="Bảng xếp hạng trực tiếp">
        <div className="glass flex min-h-0 flex-col rounded-panel p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold">Xếp hạng</h2>
            <a href={routeHref('leaderboard')} className="text-xs font-semibold text-accent-ink hover:underline">
              Xem tất cả
            </a>
          </div>
          <ol className="flex flex-col gap-1.5 overflow-y-auto">
            {standings.map((s) => {
              const me = s.teamId === myTeam.id;
              return (
                <motion.li
                  layout
                  key={s.teamId}
                  transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                  className={`flex items-center gap-2.5 rounded-2xl px-2.5 py-2 ${me ? 'bg-accent/15 ring-1 ring-accent/50' : ''}`}
                >
                  <span className="num w-5 text-center text-sm font-bold text-muted">{s.rank}</span>
                  <TeamAvatar team={s.team} size={28} />
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold">{s.team.name}</span>
                  <CountUp value={s.total} className="text-sm font-bold" />
                </motion.li>
              );
            })}
          </ol>
        </div>
      </aside>
    </div>
  );
}

function beginTurn() {
  useGame.getState().beginTurn();
}

function Stat({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className="rounded-xl bg-surface-2 py-2">
      <dt className="text-muted">{label}</dt>
      <dd className={`num text-lg font-extrabold ${tone}`}>{value}</dd>
    </div>
  );
}

function TimerPlaceholder({ seconds }: { seconds: number }) {
  return (
    <div className="grid size-[168px] place-items-center rounded-full border-[10px] border-surface-2">
      <span className="num text-5xl font-extrabold text-muted">{seconds}</span>
    </div>
  );
}

function FeedbackBanner() {
  const fb = useGame((s) => (s.turn.phase === 'feedback' ? s.turn.feedback : null));
  return (
    <AnimatePresence>
      {fb ? (
        <motion.div
          key={fb.questionId}
          role="status"
          initial={{ opacity: 0, y: 12, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
          className="pointer-events-none absolute inset-x-0 top-4 z-20 flex justify-center"
        >
          <span
            className={`rounded-full px-5 py-2 text-lg font-extrabold tracking-wide text-[#1d1433] shadow-lift ${fb.correct ? 'bg-like' : 'bg-nope'}`}
          >
            {fb.message || (fb.correct ? 'Đúng' : 'Sai')}
            {fb.total !== 0 ? <span className="num ml-2">{fb.total > 0 ? `+${fb.total}` : fb.total}</span> : null}
          </span>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function ShortcutHints() {
  const rows = [
    ['←', 'Bỏ qua'],
    ['→', 'Trả lời'],
    ['↑', 'Ưu tiên'],
    ['Z', 'Hoàn tác'],
    ['A–D', 'Chọn đáp án'],
    ['Space', 'Tạm dừng'],
  ];
  return (
    <div className="hidden rounded-panel px-5 py-2 text-xs text-muted opacity-70 mouse:block">
      <p className="mb-2 font-semibold">Phím tắt</p>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5">
        {rows.map(([k, label]) => (
          <li key={k} className="flex items-center gap-2">
            <kbd className="num min-w-7 rounded-md border border-line bg-surface px-1.5 py-0.5 text-center font-sans text-[11px] font-semibold text-fg">
              {k}
            </kbd>
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}
