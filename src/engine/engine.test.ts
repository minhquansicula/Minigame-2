import { describe, expect, it } from 'vitest';
import { defaultConfig } from '../config/preset';
import { sampleQuestions } from '../data/questions';
import type { GameConfig, ScoreEvent } from '../types';
import { buildDeck, orderOptions } from './deck';
import { canTransition } from './machine';
import { attachPrevRanks, computeStandings, eventsBeforeLastTurn, gapToNext, rankTrend } from './ranking';
import { isAnswerCorrect, scoreAnswer } from './scoring';
import { dailySeries, streakDays, DAY_MS } from './stats';
import { addTime, isExpired, pauseClock, remainingMs, resumeClock, startClock } from './timer';

const q = sampleQuestions[0];

describe('timer', () => {
  it('derives remaining time from the deadline', () => {
    const c = startClock(1_000, 60_000);
    expect(remainingMs(c, 31_000)).toBe(30_000);
    expect(isExpired(c, 60_999)).toBe(false);
    expect(isExpired(c, 61_000)).toBe(true);
  });

  it('pauses and resumes without losing time', () => {
    const c = pauseClock(startClock(0, 60_000), 10_000);
    expect(remainingMs(c, 999_999)).toBe(50_000);
    expect(isExpired(c, 999_999)).toBe(false);
    const r = resumeClock(c, 100_000);
    expect(remainingMs(r, 120_000)).toBe(30_000);
  });

  it('adds and removes time', () => {
    const c = addTime(startClock(0, 60_000), 5_000, 0);
    expect(remainingMs(c, 0)).toBe(65_000);
    expect(remainingMs(addTime(c, -100_000, 10), 10)).toBe(0);
  });
});

describe('scoring', () => {
  it('checks correctness by option id, not position', () => {
    expect(isAnswerCorrect(q, q.correctOptionIds)).toBe(true);
    expect(isAnswerCorrect(q, [q.options[0].id])).toBe(false);
    const order = orderOptions(q, 7, true);
    expect(order.slice().sort()).toEqual(q.options.map((o) => o.id).sort());
  });

  it('uses flat points in classic mode and applies priority multiplier', () => {
    const r = scoreAnswer(q, q.correctOptionIds, defaultConfig, false);
    expect(r.total).toBe(10);
    const p = scoreAnswer(q, q.correctOptionIds, defaultConfig, true);
    expect(p.total).toBe(20);
    expect(p.lines).toHaveLength(2);
  });

  it('uses difficulty points and penalties when configured', () => {
    const cfg: GameConfig = {
      ...defaultConfig,
      scoring: { ...defaultConfig.scoring, useDifficultyPoints: true, incorrectPenalty: 5 },
    };
    const hard = sampleQuestions.find((x) => x.difficultyId === 'hard')!;
    expect(scoreAnswer(hard, hard.correctOptionIds, cfg, false).total).toBe(30);
    expect(scoreAnswer(hard, [], cfg, false).total).toBe(-5);
  });
});

describe('deck', () => {
  it('is deterministic for a seed and excludes used questions', () => {
    const a = buildDeck(sampleQuestions, { seed: 1 });
    const b = buildDeck(sampleQuestions, { seed: 1 });
    expect(a).toEqual(b);
    const c = buildDeck(sampleQuestions, { seed: 1, excludeIds: ['q-001', 'q-002'] });
    expect(c).not.toContain('q-001');
    expect(new Set(c).size).toBe(c.length);
  });
});

describe('state machine', () => {
  it('only allows valid transitions', () => {
    expect(canTransition('intro', 'countdown')).toBe(true);
    expect(canTransition('intro', 'question')).toBe(false);
    expect(canTransition('summary', 'feedback')).toBe(false);
    expect(canTransition('question', 'preview')).toBe(false);
  });
});

const ev = (teamId: string, points: number, at: number): ScoreEvent => ({
  id: `${teamId}-${at}`,
  teamId,
  action: 'correct',
  points,
  at,
  turnId: 't',
});

describe('ranking', () => {
  const teams = defaultConfig.teams.slice(0, 3);
  const [a, b, c] = teams;

  it('sorts by score and breaks ties by who reached the score first', () => {
    const s = computeStandings(teams, [ev(a.id, 20, 5), ev(b.id, 20, 3), ev(c.id, 10, 1)], { startingScore: 0 });
    expect(s.map((x) => x.teamId)).toEqual([b.id, a.id, c.id]);
    expect(s.map((x) => x.rank)).toEqual([1, 2, 3]);
  });

  it('shares a rank when there is nothing to break the tie', () => {
    const s = computeStandings(teams, [], { startingScore: 0 });
    expect(s.every((x) => x.rank === 1)).toBe(true);
  });

  it('measures rank change against the state before the last turn', () => {
    const t = (teamId: string, points: number, at: number, turnId: string): ScoreEvent => ({ ...ev(teamId, points, at), turnId });
    // Only one team has played: no baseline, so no arrows (everyone was tied at 0 before).
    expect(eventsBeforeLastTurn([t(a.id, 30, 1, 't1')])).toBeNull();
    // Second team plays and passes nobody: team a stays 1st, b moves from shared 1st to 2nd only because it scored less.
    const events = [t(a.id, 30, 1, 't1'), t(b.id, 10, 2, 't2')];
    const before = eventsBeforeLastTurn(events)!;
    const s = attachPrevRanks(computeStandings(teams, events, { startingScore: 0 }), computeStandings(teams, before, { startingScore: 0 }));
    expect(rankTrend(s.find((x) => x.teamId === a.id)!).trend).toBe('same');
    expect(rankTrend(s.find((x) => x.teamId === b.id)!).trend).toBe('same');
    // A third turn where c overtakes everyone.
    const events3 = [...events, t(c.id, 50, 3, 't3')];
    const s3 = attachPrevRanks(
      computeStandings(teams, events3, { startingScore: 0 }),
      computeStandings(teams, eventsBeforeLastTurn(events3)!, { startingScore: 0 }),
    );
    expect(rankTrend(s3.find((x) => x.teamId === c.id)!)).toEqual({ trend: 'up', delta: 2 });
    expect(rankTrend(s3.find((x) => x.teamId === a.id)!)).toEqual({ trend: 'down', delta: 1 });
  });

  it('reports rank movement and the gap to the next rank', () => {
    const before = computeStandings(teams, [ev(a.id, 30, 1), ev(b.id, 20, 2)], { startingScore: 0 });
    const after = attachPrevRanks(
      computeStandings(teams, [ev(a.id, 30, 1), ev(b.id, 20, 2), ev(b.id, 20, 3)], { startingScore: 0 }),
      before,
    );
    expect(rankTrend(after.find((x) => x.teamId === b.id)!)).toEqual({ trend: 'up', delta: 1 });
    const gap = gapToNext(after, a.id)!;
    expect(gap.needed).toBe(11);
  });
});

describe('stats', () => {
  const now = new Date(2025, 4, 20, 12).getTime();
  it('builds daily series and streaks', () => {
    const events = [ev('t1', 10, now), ev('t1', 5, now - DAY_MS), ev('t1', 5, now - 3 * DAY_MS)];
    const series = dailySeries(events, 't1', 7, now);
    expect(series).toHaveLength(7);
    expect(series[6].points).toBe(10);
    expect(streakDays(events, 't1', now)).toBe(2);
  });

});
