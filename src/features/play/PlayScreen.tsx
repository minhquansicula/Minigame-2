import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SoundToggle } from '../../components/AppShell';
import { CountUp } from '../../components/CountUp';
import { Icon } from '../../components/Icon';
import { TeamAvatar } from '../../components/TeamAvatar';
import { catSrc } from '../../data/cats';
import { countAvailable } from '../../engine/deck';
import { isActivePhase } from '../../engine/machine';
import { turnsCompleted } from '../../engine/stats';
import { useStandings } from '../../services/leaderboard';
import { currentQuestion, useGame } from '../../stores/game';
import type { Question } from '../../types';
import { ActionBar } from './ActionBar';
import { QuestionView } from './QuestionView';
import { SwipeDeck, type DeckHandle, type SwipeDir } from './SwipeDeck';
import { TimerBar, TimerRing, TimerText } from './Timer';
import { Countdown, PausedOverlay, TeamPicker, TurnIntro, TurnSummary, type TeamPickItem } from './TurnScreens';

interface Burst {
  id: number;
  points: number;
}

function isEditable(t: EventTarget | null) {
  const el = t as HTMLElement | null;
  return Boolean(el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)));
}

/** True while a turn is running; the app hides its navigation so the card gets the whole screen. */
export function useFocusMode() {
  return useGame((s) => s.turn.teamId !== null && s.turn.phase !== 'intro' && s.turn.phase !== 'summary');
}

export function PlayScreen() {
  const config = useGame((s) => s.config);
  const questions = useGame((s) => s.questions);
  const turn = useGame((s) => s.turn);
  const usedQuestionIds = useGame((s) => s.usedQuestionIds);
  const events = useGame((s) => s.events);
  const actions = useGame.getState();
  const standings = useStandings('all');

  const team = turn.teamId ? (config.teams.find((t) => t.id === turn.teamId) ?? null) : null;
  const standing = team ? standings.find((s) => s.teamId === team.id) : undefined;
  const teamTotal = useMemo(
    () => (team ? events.reduce((sum, e) => (e.teamId === team.id ? sum + e.points : sum), config.startingScore) : 0),
    [events, team, config.startingScore],
  );

  const pickItems = useMemo<TeamPickItem[]>(() => {
    const real = events.filter((e) => !e.demo);
    return config.teams
      .filter((t) => t.active)
      .slice()
      .sort((a, b) => a.order - b.order)
      .map((t) => {
        const s = standings.find((x) => x.teamId === t.id);
        return { team: t, total: s?.total ?? config.startingScore, rank: s?.rank ?? null, turns: turnsCompleted(real, t.id) };
      });
  }, [config.teams, config.startingScore, events, standings]);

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

  // True while a card is being dragged or flying out; undo is locked meanwhile so it can't
  // restore a different card than the one on screen.
  const gesture = useRef(false);
  const [gestureActive, setGestureActive] = useState(false);
  const onActiveChange = useCallback((active: boolean) => {
    gesture.current = active;
    setGestureActive(active);
  }, []);

  const onCommit = useCallback((dir: SwipeDir) => {
    setEnterFrom(null);
    const g = useGame.getState();
    const ok = dir === 'left' ? g.skip() : g.accept(dir === 'up');
    // On success the card unmounts, so clear the gesture flag here; on failure it springs back.
    if (ok) onActiveChange(false);
    return ok;
  }, [onActiveChange]);

  // If the turn ends (or the question opens) while a card is mid-flight, the card unmounts
  // without reporting back; clear the flag so undo is not locked forever.
  useEffect(() => {
    if (turn.phase !== 'preview' && turn.phase !== 'paused') onActiveChange(false);
  }, [turn.phase, onActiveChange]);

  const onUndo = useCallback(() => {
    if (gesture.current) return;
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

  // Keyboard: 1–9 pick team, ← skip, → answer, ↑ priority, Z/Backspace undo, A–D/1–4 answers, Space pause.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || isEditable(e.target)) return;
      const g = useGame.getState();
      const p = g.turn.phase;
      const k = e.key.toLowerCase();
      if (p === 'intro' && !g.turn.teamId) {
        const t = g.config.teams.find((x) => x.active && x.short.toLowerCase() === k);
        if (!t) return;
        g.selectTeam(t.id);
      } else if (p === 'preview') {
        if (k === 'arrowleft') deck.current?.fling('left');
        else if (k === 'arrowright') deck.current?.fling('right');
        else if (k === 'arrowup') deck.current?.fling('up');
        else if (k === 'z' || k === 'backspace') onUndo();
        else if (k !== ' ') return;
      } else if (p === 'question') {
        const order = g.turn.optionOrder;
        const idx = /^[1-9]$/.test(k) ? Number(k) - 1 : /^[a-h]$/.test(k) ? k.charCodeAt(0) - 97 : -1;
        if (idx >= 0 && idx < order.length) onAnswer(order[idx]);
        else if (k !== ' ') return;
      } else if (p === 'intro') {
        if (k === 'escape') g.clearTeam();
        else if (k === 'enter' || k === ' ') {
          if (document.activeElement?.tagName === 'BUTTON' || document.activeElement?.tagName === 'A') return;
          g.startCountdown();
        } else return;
      } else if (!((p === 'paused' || p === 'feedback') && k === ' ')) {
        return;
      }
      if (k === ' ' && p !== 'intro') {
        if (document.activeElement?.tagName === 'BUTTON') return;
        if (isActivePhase(p)) g.pause();
        else if (p === 'paused') g.resume();
      }
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onUndo, onAnswer]);

  const available = countAvailable(questions, usedQuestionIds);
  const showQuestion = (phase === 'question' || phase === 'feedback' || (phase === 'paused' && turn.resumePhase !== 'preview')) && q;

  // Step 1: host picks the team.
  if (!team) {
    return (
      <div className="flex min-h-[calc(100dvh-92px-env(safe-area-inset-bottom))] items-center lg:min-h-[calc(100dvh-84px)]">
        <TeamPicker items={pickItems} onPick={(id) => actions.selectTeam(id)} onReset={() => actions.resetScores()} />
      </div>
    );
  }

  // Step 2: intro / step 4: summary.
  if (phase === 'intro' || phase === 'summary') {
    return (
      <div className="flex min-h-[calc(100dvh-92px-env(safe-area-inset-bottom))] items-center overflow-y-auto lg:min-h-[calc(100dvh-84px)]">
        {phase === 'intro' ? (
          <TurnIntro
            team={team}
            config={config}
            available={available}
            onReady={() => actions.startCountdown()}
            onReuseBank={() => actions.reuseQuestionBank()}
            onChangeTeam={() => actions.clearTeam()}
          />
        ) : (
          <TurnSummary
            turn={turn}
            teamName={team.name}
            rank={standing?.rank ?? null}
            questions={questions}
            onNext={() => actions.newTurn()}
          />
        )}
      </div>
    );
  }

  // Step 3: the turn itself, in focus mode (no app navigation).
  return (
    <div className="mx-auto flex h-dvh w-full max-w-[1600px] flex-col lg:grid lg:grid-cols-[232px_minmax(0,1fr)] lg:gap-5 lg:px-5 lg:py-4">
      {/* Laptop status column */}
      <aside className="hidden lg:flex lg:flex-col lg:gap-4" aria-label="Trạng thái lượt chơi">
        <div className="glass flex flex-col items-center gap-3 rounded-panel p-4">
          <TimerRing size={176} />
          <div className="flex min-w-0 items-center gap-2">
            <TeamAvatar team={team} size={36} />
            <span className="truncate font-display text-lg font-extrabold">{team.name}</span>
          </div>
        </div>
        <div className="glass rounded-panel p-4">
          <p className="text-xs font-semibold text-muted uppercase">Điểm lượt này</p>
          <p className="mt-1 font-display-num text-5xl font-extrabold">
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

      <section className="relative flex min-h-0 min-w-0 flex-1 flex-col" aria-label="Khu vực chơi">
        <header className="flex items-center gap-3 px-3 pt-[max(8px,env(safe-area-inset-top))] pb-2 lg:px-0 lg:pt-0">
          <div className="flex min-w-0 items-center gap-2">
            <TeamAvatar team={team} size={38} />
            <div className="min-w-0 leading-tight">
              <p className="truncate font-display text-base font-extrabold">{team.name}</p>
              <p className="text-xs text-muted">
                Hạng <span className="num font-semibold text-fg">{standing?.rank ?? '–'}</span>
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
            <div className="glass flex min-h-11 min-w-16 items-center justify-center rounded-full px-3 lg:hidden">
              <TimerText className="text-xl" />
              <span className="ml-0.5 text-xs text-muted">s</span>
            </div>
            <button
              type="button"
              onClick={() => (phase === 'paused' ? actions.resume() : actions.pause())}
              disabled={phase === 'countdown'}
              aria-label={phase === 'paused' ? 'Tiếp tục' : 'Tạm dừng'}
              aria-keyshortcuts="Space"
              className="glass grid size-11 place-items-center rounded-full text-fg transition-transform duration-150 active:scale-92"
            >
              <Icon name={phase === 'paused' ? 'play' : 'pause'} size={18} />
            </button>
            {/* Navigation is hidden during a turn, so the mute button lives here too. */}
            <SoundToggle />
          </div>
        </header>

        <div className="px-3 pb-1 lg:px-0">
          <TimerBar />
        </div>

        <div className="relative flex min-h-0 flex-1 flex-col">
          <div className="flex min-h-0 flex-1 flex-col gap-2 pb-[max(8px,env(safe-area-inset-bottom))] short:grid short:grid-cols-[auto_minmax(0,1fr)_auto] short:items-center short:gap-3 short:px-3 lg:grid lg:grid-cols-[1fr_minmax(0,640px)_1fr] lg:items-center lg:gap-8 lg:pb-0">
            <div
              className={`relative min-h-0 flex-1 px-2 pt-1 short:row-start-1 short:h-full short:pt-0 lg:row-start-1 lg:h-full lg:pt-2 ${
                // The question needs the full width; the swipe card sits between the side buttons.
                showQuestion ? 'short:col-span-3 short:col-start-1 lg:col-span-3 lg:col-start-1' : 'short:col-start-2 lg:col-start-2'
              }`}
            >
              {showQuestion ? (
                // Top padding keeps the feedback banner from covering the question header.
                <div className="grid h-full place-items-center pt-14 lg:pt-16">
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
                  onActiveChange={onActiveChange}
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
                canUndo={canUndo && !gestureActive}
                canPriority={canPriority}
                onSkip={() => deck.current?.fling('left')}
                onAccept={() => deck.current?.fling('right')}
                onPriority={() => deck.current?.fling('up')}
                onUndo={onUndo}
              />
            ) : null}
          </div>
        </div>
        {phase === 'countdown' ? (
          <Countdown steps={config.turn.introCountdownSteps} stepMs={config.turn.introStepMs} onDone={beginTurn} />
        ) : null}
      </section>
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

function FeedbackBanner() {
  const fb = useGame((s) => (s.turn.phase === 'feedback' ? s.turn.feedback : null));
  const reaction = catSrc(fb?.reaction ?? undefined);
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
          className="pointer-events-none absolute inset-x-0 top-2 z-20 flex justify-center"
        >
          <span
            className={`sticker flex items-center gap-3 rounded-full py-1.5 pr-6 pl-1.5 font-meme text-2xl tracking-wide text-[#1d1433] uppercase lg:text-3xl ${fb.correct ? 'bg-like' : 'bg-nope'}`}
          >
            {reaction ? (
              <motion.img
                src={reaction}
                alt=""
                width={64}
                height={64}
                initial={{ rotate: fb.correct ? -20 : 20, scale: 0.6 }}
                animate={{ rotate: fb.correct ? -6 : 6, scale: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                className="size-14 rounded-full border-[2.5px] border-ink object-cover lg:size-16"
              />
            ) : null}
            {fb.message || (fb.correct ? 'Đúng' : 'Sai')}
            {fb.total !== 0 ? <span className="num">{fb.total > 0 ? `+${fb.total}` : fb.total}</span> : null}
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
    ['A–D', 'Đáp án'],
    ['Space', 'Tạm dừng'],
  ];
  return (
    <div className="hidden px-1 text-xs text-muted mouse:block">
      <p className="mb-2 font-semibold">Phím tắt</p>
      <ul className="grid grid-cols-1 gap-y-1.5">
        {rows.map(([k, label]) => (
          <li key={k} className="flex items-center gap-2">
            <kbd className="num min-w-12 rounded-md border-2 border-ink bg-surface px-1.5 py-0.5 text-center font-sans text-[11px] font-bold text-fg">
              {k}
            </kbd>
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}
