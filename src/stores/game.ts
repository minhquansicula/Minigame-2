import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { defaultConfig } from '../config/preset';
import { sampleQuestions } from '../data/questions';
import { generateDemoHistory, simulateLiveEvents } from '../data/demo';
import { buildDeck, countAvailable, orderOptions } from '../engine/deck';
import { canTransition, isActivePhase, type TurnPhase } from '../engine/machine';
import { scoreAnswer, skipPoints, type AnswerResult } from '../engine/scoring';
import { idleClock, isExpired, pauseClock, resumeClock, startClock, type TurnClock } from '../engine/timer';
import { createRng, pick } from '../engine/random';
import type { GameConfig, Id, Question, ScoreEvent } from '../types';

export interface Feedback extends AnswerResult {
  questionId: Id;
  selectedIds: Id[];
  correctIds: Id[];
  message: string;
  /** Meme cat photo id for the reaction sticker. */
  reaction: string | null;
  priority: boolean;
}

export interface TurnStats {
  correct: number;
  incorrect: number;
  skipped: number;
  points: number;
}

export interface TurnState {
  id: Id;
  /** Team the host is playing for. Null until a team is picked. */
  teamId: Id | null;
  phase: TurnPhase;
  resumePhase: TurnPhase | null;
  clock: TurnClock;
  deckIds: Id[];
  cursor: number;
  optionOrder: Id[];
  priority: boolean;
  priorityUsed: number;
  undoUsed: number;
  /** Cursor of the most recent skip; undo is only allowed for the card skipped last. */
  lastSkipCursor: number | null;
  feedback: Feedback | null;
  answeredIds: Id[];
  stats: TurnStats;
  endReason: 'time' | 'deck' | null;
}

interface GameState {
  config: GameConfig;
  questions: Question[];
  events: ScoreEvent[];
  usedQuestionIds: Id[];
  turnSeq: number;
  demoSeeded: boolean;
  /** Team highlighted on the leaderboard and shown on the team screen (last picked). */
  focusTeamId: Id;
  turn: TurnState;

  selectTeam: (teamId: Id) => boolean;
  clearTeam: () => void;
  focusTeam: (teamId: Id) => void;
  /** Starts a new game (clears scores, history, used questions). Refused during a running turn. */
  resetScores: () => boolean;

  /** Question bank editing. All refuse (return false) while a turn is running. */
  upsertQuestion: (q: Question) => boolean;
  deleteQuestions: (ids: Id[]) => boolean;
  setQuestionsEnabled: (ids: Id[], enabled: boolean) => boolean;
  importQuestions: (incoming: Question[], mode: 'merge' | 'replace') => boolean;
  resetQuestionBank: () => boolean;

  ensureDemoData: (now?: number) => void;
  startCountdown: () => boolean;
  beginTurn: (now?: number) => void;
  skip: (now?: number) => boolean;
  undoSkip: (now?: number) => boolean;
  accept: (priority: boolean, now?: number) => boolean;
  answer: (selectedIds: Id[], now?: number) => Feedback | null;
  advance: (now?: number) => void;
  tick: (now?: number) => void;
  pause: (now?: number) => void;
  resume: (now?: number) => void;
  newTurn: () => void;
  reuseQuestionBank: () => void;
  simulateLive: (now?: number) => void;
  recover: (now?: number) => void;
}

const emptyStats: TurnStats = { correct: 0, incorrect: 0, skipped: 0, points: 0 };

function freshTurn(seq: number): TurnState {
  return {
    id: `turn-${Date.now().toString(36)}-${seq}`,
    teamId: null,
    phase: 'intro',
    resumePhase: null,
    clock: idleClock,
    deckIds: [],
    cursor: 0,
    optionOrder: [],
    priority: false,
    priorityUsed: 0,
    undoUsed: 0,
    lastSkipCursor: null,
    feedback: null,
    answeredIds: [],
    stats: emptyStats,
    endReason: null,
  };
}

let eventSeq = 0;
const eventId = (now: number) => `ev-${now.toString(36)}-${(eventSeq++).toString(36)}`;
const liveRng = createRng(Date.now() & 0xffff);

export const useGame = create<GameState>()(
  persist(
    (set, get) => {
      const go = (to: TurnPhase, patch: Partial<TurnState> = {}) => {
        const { turn } = get();
        if (!canTransition(turn.phase, to)) return false;
        set({ turn: { ...turn, ...patch, phase: to } });
        return true;
      };

      const endTurn = (reason: 'time' | 'deck') => {
        const { turn } = get();
        if (turn.phase === 'summary' || !canTransition(turn.phase, 'summary')) return;
        set({
          turn: { ...turn, phase: 'summary', endReason: reason, clock: idleClock, resumePhase: null },
        });
      };

      // Editing the bank mid-turn could remove the card on screen; only allow it between turns.
      const bankEditable = () => {
        const p = get().turn.phase;
        return p === 'intro' || p === 'summary';
      };

      const record = (e: Omit<ScoreEvent, 'id' | 'teamId' | 'turnId'>, now: number) => {
        const { turn } = get();
        if (!turn.teamId) return;
        const event: ScoreEvent = {
          ...e,
          id: eventId(now),
          teamId: turn.teamId,
          turnId: turn.id,
        };
        set((s) => ({ events: [...s.events, event] }));
      };

      return {
        config: defaultConfig,
        questions: sampleQuestions,
        events: [],
        usedQuestionIds: [],
        turnSeq: 0,
        demoSeeded: false,
        focusTeamId: defaultConfig.teams[0]?.id ?? '',
        turn: freshTurn(0),

        selectTeam: (teamId) => {
          const { turn, config } = get();
          if (turn.phase !== 'intro') return false;
          if (!config.teams.some((t) => t.id === teamId && t.active)) return false;
          set({ focusTeamId: teamId, turn: { ...turn, teamId } });
          return true;
        },

        clearTeam: () => {
          const { turn } = get();
          if (turn.phase !== 'intro') return;
          set({ turn: { ...turn, teamId: null } });
        },

        focusTeam: (teamId) => {
          if (get().config.teams.some((t) => t.id === teamId)) set({ focusTeamId: teamId });
        },

        upsertQuestion: (q) => {
          if (!bankEditable()) return false;
          set((s) => {
            const i = s.questions.findIndex((x) => x.id === q.id);
            const questions = i < 0 ? [...s.questions, q] : s.questions.map((x, k) => (k === i ? q : x));
            return { questions };
          });
          return true;
        },

        deleteQuestions: (ids) => {
          if (!bankEditable()) return false;
          const drop = new Set(ids);
          set((s) => ({
            questions: s.questions.filter((q) => !drop.has(q.id)),
            usedQuestionIds: s.usedQuestionIds.filter((id) => !drop.has(id)),
          }));
          return true;
        },

        setQuestionsEnabled: (ids, enabled) => {
          if (!bankEditable()) return false;
          const pick = new Set(ids);
          set((s) => ({ questions: s.questions.map((q) => (pick.has(q.id) ? { ...q, enabled } : q)) }));
          return true;
        },

        importQuestions: (incoming, mode) => {
          if (!bankEditable()) return false;
          set((s) => {
            if (mode === 'replace') return { questions: incoming, usedQuestionIds: [] };
            const byId = new Map(s.questions.map((q) => [q.id, q]));
            for (const q of incoming) byId.set(q.id, q);
            return { questions: [...byId.values()] };
          });
          return true;
        },

        resetQuestionBank: () => {
          if (!bankEditable()) return false;
          set({ questions: sampleQuestions, usedQuestionIds: [] });
          return true;
        },

        resetScores: () => {
          const { turn, config } = get();
          // Never wipe data in the middle of a running turn.
          if (turn.phase !== 'intro' && turn.phase !== 'summary') return false;
          // New game: scores, history, used questions and the current turn go; the question bank stays.
          set((s) => ({
            events: [],
            usedQuestionIds: [],
            demoSeeded: false,
            focusTeamId: config.teams[0]?.id ?? s.focusTeamId,
            turnSeq: s.turnSeq + 1,
            turn: freshTurn(s.turnSeq + 1),
          }));
          return true;
        },

        ensureDemoData: (now = Date.now()) => {
          if (get().demoSeeded || !get().config.leaderboard.seedDemoHistory) return;
          const history = generateDemoHistory(get().config, now);
          set((s) => ({ demoSeeded: true, events: [...history, ...s.events].sort((a, b) => a.at - b.at) }));
        },

        startCountdown: () => {
          const { questions, usedQuestionIds, config, turnSeq, turn } = get();
          if (!turn.teamId) return false;
          if (countAvailable(questions, usedQuestionIds) === 0) return false;
          const deckIds = buildDeck(questions, { seed: config.deck.seed + turnSeq, excludeIds: usedQuestionIds });
          return go('countdown', { deckIds, cursor: 0 });
        },

        beginTurn: (now = Date.now()) => {
          const { config } = get();
          go('preview', { clock: startClock(now, config.turn.durationMs) });
        },

        skip: (now = Date.now()) => {
          const { turn, config } = get();
          if (turn.phase !== 'preview') return false;
          if (isExpired(turn.clock, now)) {
            endTurn('time');
            return false;
          }
          const points = skipPoints(config);
          record({ action: 'skip', points, at: now, questionId: turn.deckIds[turn.cursor] }, now);
          const cursor = turn.cursor + 1;
          set({
            turn: {
              ...turn,
              cursor,
              priority: false,
              lastSkipCursor: turn.cursor,
              stats: { ...turn.stats, skipped: turn.stats.skipped + 1, points: turn.stats.points + points },
            },
          });
          if (cursor >= turn.deckIds.length) endTurn('deck');
          return true;
        },

        undoSkip: (now = Date.now()) => {
          const { turn, config } = get();
          if (turn.phase !== 'preview' || !config.undo.enabled) return false;
          if (turn.undoUsed >= config.undo.maxPerTurn) return false;
          if (turn.lastSkipCursor === null || turn.lastSkipCursor !== turn.cursor - 1) return false;
          if (isExpired(turn.clock, now)) return false;
          const refund = -skipPoints(config);
          // The ledger is append-only: undo adds a reversing entry instead of deleting the skip.
          record({ action: 'undo-skip', points: refund, at: now, questionId: turn.deckIds[turn.lastSkipCursor] }, now);
          set({
            turn: {
              ...turn,
              cursor: turn.lastSkipCursor,
              lastSkipCursor: null,
              undoUsed: turn.undoUsed + 1,
              stats: { ...turn.stats, skipped: turn.stats.skipped - 1, points: turn.stats.points + refund },
            },
          });
          return true;
        },

        accept: (priority, now = Date.now()) => {
          const { turn, config, questions } = get();
          if (turn.phase !== 'preview') return false;
          if (isExpired(turn.clock, now)) {
            endTurn('time');
            return false;
          }
          const usePriority = priority && config.priority.enabled && turn.priorityUsed < config.priority.maxPerTurn;
          if (priority && !usePriority) return false;
          const q = questions.find((x) => x.id === turn.deckIds[turn.cursor]);
          if (!q) return false;
          return go('question', {
            priority: usePriority,
            priorityUsed: turn.priorityUsed + (usePriority ? 1 : 0),
            optionOrder: orderOptions(q, config.deck.seed + get().turnSeq, config.deck.shuffleOptions),
            lastSkipCursor: null,
          });
        },

        answer: (selectedIds, now = Date.now()) => {
          const { turn, config, questions } = get();
          if (turn.phase !== 'question') return null;
          if (isExpired(turn.clock, now)) {
            endTurn('time');
            return null;
          }
          const q = questions.find((x) => x.id === turn.deckIds[turn.cursor]);
          if (!q || turn.answeredIds.includes(q.id)) return null;
          const result = scoreAnswer(q, selectedIds, config, turn.priority);
          const messages = result.correct ? config.labels.correct : config.labels.incorrect;
          const reactions = result.correct ? config.reactions.correct : config.reactions.incorrect;
          const feedback: Feedback = {
            ...result,
            questionId: q.id,
            selectedIds,
            correctIds: q.correctOptionIds,
            message: messages.length ? pick(messages, Math.random) : '',
            reaction: reactions.length ? pick(reactions, Math.random) : null,
            priority: turn.priority,
          };
          record(
            { action: result.correct ? 'correct' : 'incorrect', points: result.total, at: now, questionId: q.id, priority: turn.priority },
            now,
          );
          set((s) => ({
            usedQuestionIds: s.usedQuestionIds.includes(q.id) ? s.usedQuestionIds : [...s.usedQuestionIds, q.id],
          }));
          go('feedback', {
            feedback,
            answeredIds: [...turn.answeredIds, q.id],
            stats: {
              ...turn.stats,
              correct: turn.stats.correct + (result.correct ? 1 : 0),
              incorrect: turn.stats.incorrect + (result.correct ? 0 : 1),
              points: turn.stats.points + result.total,
            },
          });
          return feedback;
        },

        advance: (now = Date.now()) => {
          const { turn } = get();
          if (turn.phase !== 'feedback') return;
          if (isExpired(turn.clock, now)) return endTurn('time');
          const cursor = turn.cursor + 1;
          if (cursor >= turn.deckIds.length) {
            set({ turn: { ...turn, cursor } });
            return endTurn('deck');
          }
          go('preview', { cursor, feedback: null, priority: false, optionOrder: [] });
        },

        tick: (now = Date.now()) => {
          const { turn } = get();
          if (isActivePhase(turn.phase) && isExpired(turn.clock, now)) endTurn('time');
        },

        pause: (now = Date.now()) => {
          const { turn } = get();
          if (!isActivePhase(turn.phase)) return;
          // Pausing at (or after) the deadline must end the turn, not freeze a 0-second clock.
          if (isExpired(turn.clock, now)) return endTurn('time');
          go('paused', { resumePhase: turn.phase, clock: pauseClock(turn.clock, now) });
        },

        resume: (now = Date.now()) => {
          const { turn } = get();
          if (turn.phase !== 'paused' || !turn.resumePhase) return;
          // A checkpoint with no time left (e.g. saved by an older version) ends the turn.
          if ((turn.clock.remainingAtPause ?? 0) <= 0) return endTurn('time');
          go(turn.resumePhase, { resumePhase: null, clock: resumeClock(turn.clock, now) });
        },

        newTurn: () => {
          const { turn } = get();
          if (turn.phase !== 'summary') return;
          const seq = get().turnSeq + 1;
          set({ turnSeq: seq, turn: freshTurn(seq) });
        },

        reuseQuestionBank: () => {
          if (get().turn.phase !== 'intro') return;
          set({ usedQuestionIds: [] });
        },

        simulateLive: (now = Date.now()) => {
          const { config } = get();
          if (!config.leaderboard.simulateOtherTeams) return;
          const live = simulateLiveEvents(config, now, liveRng, get().turn.teamId ?? undefined);
          if (live.length) set((s) => ({ events: [...s.events, ...live] }));
        },

        recover: (now = Date.now()) => {
          const { turn } = get();
          if (turn.phase === 'countdown') {
            set({ turn: { ...turn, phase: 'intro' } });
          } else if (isActivePhase(turn.phase)) {
            if (isExpired(turn.clock, now)) endTurn('time');
            // Resume from a paused checkpoint after a refresh instead of silently burning time.
            else set({ turn: { ...turn, phase: 'paused', resumePhase: turn.phase, clock: pauseClock(turn.clock, now) } });
          }
        },
      };
    },
    {
      name: 'quet60:game:v1',
      version: 2,
      // v2 (host mode): drop demo history and any turn that has no team attached.
      migrate: (persisted, version) => {
        const s = (persisted ?? {}) as Partial<GameState>;
        if (version < 2) {
          return {
            ...s,
            events: (s.events ?? []).filter((e) => !e.demo),
            demoSeeded: false,
            turn: freshTurn((s.turnSeq ?? 0) + 1),
          } as GameState;
        }
        return s as GameState;
      },
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        events: s.events,
        usedQuestionIds: s.usedQuestionIds,
        turnSeq: s.turnSeq,
        demoSeeded: s.demoSeeded,
        focusTeamId: s.focusTeamId,
        turn: s.turn,
        questions: s.questions,
      }),
      onRehydrateStorage: () => (state) => state?.recover(),
    },
  ),
);

export function currentQuestion(s: Pick<GameState, 'questions' | 'turn'>): Question | null {
  const id = s.turn.deckIds[s.turn.cursor];
  return id ? (s.questions.find((q) => q.id === id) ?? null) : null;
}
