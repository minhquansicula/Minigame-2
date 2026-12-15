import { beforeEach, describe, expect, it } from 'vitest';
import { currentQuestion, useGame } from './game';

const initial = useGame.getState();

beforeEach(() => {
  useGame.setState({ ...initial, events: [], usedQuestionIds: [], turnSeq: 0 }, true);
});

function startTurn(now = 0) {
  const g = useGame.getState();
  expect(g.startCountdown()).toBe(true);
  useGame.getState().beginTurn(now);
}

describe('turn flow', () => {
  it('keeps one shared deadline across cards', () => {
    startTurn(0);
    const deadline = useGame.getState().turn.clock.deadline;
    useGame.getState().skip(1_000);
    useGame.getState().accept(false, 2_000);
    expect(useGame.getState().turn.clock.deadline).toBe(deadline);
  });

  it('scores a correct answer exactly once', () => {
    startTurn(0);
    useGame.getState().accept(false, 100);
    const q = currentQuestion(useGame.getState())!;
    const first = useGame.getState().answer(q.correctOptionIds, 200);
    const second = useGame.getState().answer(q.correctOptionIds, 210);
    expect(first?.total).toBe(10);
    expect(second).toBeNull();
    expect(useGame.getState().events.filter((e) => e.action === 'correct')).toHaveLength(1);
    expect(useGame.getState().turn.stats.points).toBe(10);
  });

  it('rejects answers and swipes after the deadline', () => {
    startTurn(0);
    useGame.getState().accept(false, 100);
    const q = currentQuestion(useGame.getState())!;
    expect(useGame.getState().answer(q.correctOptionIds, 60_000)).toBeNull();
    expect(useGame.getState().turn.phase).toBe('summary');
    expect(useGame.getState().skip(60_001)).toBe(false);
  });

  it('accepts an answer submitted just before the deadline', () => {
    startTurn(0);
    useGame.getState().accept(false, 100);
    const q = currentQuestion(useGame.getState())!;
    expect(useGame.getState().answer(q.correctOptionIds, 59_999)?.correct).toBe(true);
  });

  it('allows undo only for the card skipped last, within the limit', () => {
    startTurn(0);
    const firstId = currentQuestion(useGame.getState())!.id;
    useGame.getState().skip(10);
    expect(useGame.getState().undoSkip(20)).toBe(true);
    expect(currentQuestion(useGame.getState())!.id).toBe(firstId);
    expect(useGame.getState().undoSkip(30)).toBe(false);
  });

  it('limits priority accepts per turn', () => {
    startTurn(0);
    const max = useGame.getState().config.priority.maxPerTurn;
    for (let i = 0; i < max; i++) {
      expect(useGame.getState().accept(true, i * 10)).toBe(true);
      const q = currentQuestion(useGame.getState())!;
      useGame.getState().answer(q.correctOptionIds, i * 10 + 1);
      useGame.getState().advance(i * 10 + 2);
    }
    expect(useGame.getState().accept(true, 1_000)).toBe(false);
  });

  it('pauses and resumes the clock', () => {
    startTurn(0);
    useGame.getState().pause(10_000);
    useGame.getState().tick(120_000);
    expect(useGame.getState().turn.phase).toBe('paused');
    useGame.getState().resume(120_000);
    expect(useGame.getState().turn.clock.deadline).toBe(170_000);
  });

  it('recovers an active turn after refresh as a paused checkpoint', () => {
    startTurn(0);
    useGame.getState().recover(5_000);
    expect(useGame.getState().turn.phase).toBe('paused');
    expect(useGame.getState().turn.clock.remainingAtPause).toBe(55_000);
  });
});
